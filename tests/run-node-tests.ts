import fs from "node:fs/promises";
import path from "node:path";
import assert from "node:assert/strict";
import {
  hashPassword,
  verifyPassword,
  encryptBuffer,
  decryptBuffer,
  signToken,
  verifySignedToken,
  sanitizeObject,
  stripHtml,
} from "../src/lib/security/crypto";
import { checkRateLimit } from "../src/lib/security/rate-limit";
import { detectImageMimeFromMagic, processAndStoreImage } from "../src/lib/storage/media";
import { detectPrivateDocMime, scanUploadedBuffer, storeEncryptedPrivateDoc, readEncryptedPrivateDoc } from "../src/lib/storage/private-docs";
import {
  localizeField,
  formatCurrency,
  buildWhatsAppUrl,
  generateReferenceNumber,
  slugify,
} from "../src/lib/utils";
import { DEFAULT_ROLES, hasPermission } from "../src/lib/auth/permissions";
import { connectDB, disconnectDB } from "../src/lib/db";
import { seedInitialDatabase } from "../src/lib/seed-data";
import {
  Navigation,
  Service,
  TeamMember,
  Accreditation,
  VerificationLink,
  UmrahPackage,
  BookingRequest,
  CustomPackageRequest,
  HajjRegistration,
  JobApplication,
  EmployerDemand,
  Inquiry,
  PrivateDocument,
  AdminUser,
  MediaAsset,
  PageConfig,
  HajjPackage,
} from "../src/models";
import { ensureConnectedAndSeeded, getBlogDetailData, getBlogListingData, getHomepageData, getPageConfig, getSearchCatalogData, getSiteShellData } from "../src/lib/public-data";
import { sanitizeBlogHtml, buildTocAndContentHtml, estimateReadingTimeMinutes } from "../src/lib/blog-utils";
import { seedInitialBlogs } from "../src/lib/blog-seed";
import { Blog, BlogCategory } from "../src/models";
import {
  generateFaviconBundle,
  FAVICON_PNG_SPECS,
  isIcoBuffer,
} from "../src/lib/storage/favicon";
import { buildFaviconMetadataFields } from "../src/lib/favicon-config";
import { FaviconBundle } from "../src/models/site";
import sharp from "sharp";

async function runTests() {
  let passed = 0;
  const test = async (name: string, fn: () => Promise<void> | void) => {
    try {
      await fn();
      passed += 1;
      console.log(`  PASS: ${name}`);
    } catch (err) {
      console.error(`  FAIL: ${name}`, err);
      process.exitCode = 1;
    }
  };

  console.log("=== UNIT TESTS ===");

  await test("Password hashing & verification (scrypt)", async () => {
    const hash = await hashPassword("StrongPass!2026");
    assert.ok(hash.startsWith("scrypt:"));
    assert.equal(await verifyPassword("StrongPass!2026", hash), true);
    assert.equal(await verifyPassword("WrongPass", hash), false);
  });

  await test("AES-256-GCM encryption & decryption for private documents", () => {
    const plain = Buffer.from("Sensitive NID & Passport Payload 123456");
    const { encrypted, iv, authTag } = encryptBuffer(plain);
    assert.equal(encrypted.equals(plain), false);
    const decrypted = decryptBuffer(encrypted, iv, authTag);
    assert.equal(decrypted.toString("utf8"), plain.toString("utf8"));
  });

  await test("Short-lived token signing & tamper rejection", () => {
    const secret = "test-secret-1234567890123456789012";
    const token = signToken({ docId: "abc", adminId: "u1" }, 120, secret);
    const valid = verifySignedToken<{ docId: string; adminId: string }>(token, secret);
    assert.equal(valid?.docId, "abc");
    assert.equal(verifySignedToken(`${token.slice(0, -2)}xx`, secret), null);
  });

  await test("NoSQL operator & prototype sanitization + HTML strip", () => {
    const dirty = { name: "Test", $gt: "", nested: { $ne: null, safe: 1, "a.b": 2 } };
    const clean = sanitizeObject(dirty) as Record<string, unknown>;
    assert.equal("$gt" in clean, false);
    assert.equal((clean.nested as Record<string, unknown>).safe, 1);
    assert.equal("$ne" in (clean.nested as Record<string, unknown>), false);
    assert.equal("a.b" in (clean.nested as Record<string, unknown>), false);
    assert.equal(stripHtml("<script>x</script><b>Hello</b>"), "xHello");
  });

  await test("Rate limiting enforcement", () => {
    const key = `test-rl-${Date.now()}`;
    assert.equal(checkRateLimit(key, 2, 10000).allowed, true);
    assert.equal(checkRateLimit(key, 2, 10000).allowed, true);
    assert.equal(checkRateLimit(key, 2, 10000).allowed, false);
  });

  await test("Magic byte detection & executable rejection", async () => {
    const png = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0]);
    const pdf = Buffer.from("%PDF-1.7 sample");
    const exe = Buffer.from([0x4d, 0x5a, 0x90, 0x00]);
    assert.equal(detectImageMimeFromMagic(png), "image/png");
    assert.equal(detectImageMimeFromMagic(exe), null);
    assert.equal(detectPrivateDocMime(pdf), "application/pdf");
    assert.equal((await scanUploadedBuffer(exe, "application/pdf")).clean, false);
    assert.equal((await scanUploadedBuffer(pdf, "application/pdf")).clean, true);
  });

  await test("Sharp image optimization preserves aspect ratio & creates WebP/AVIF/Thumb", async () => {
    process.env.UPLOAD_DIR = "./storage/test-uploads";
    const samplePng = await sharp({
      create: { width: 800, height: 400, channels: 3, background: { r: 0, g: 87, b: 217 } },
    })
      .png()
      .toBuffer();
    const res = await processAndStoreImage(samplePng, "sample.png", "image/png");
    assert.ok(res.url.endsWith(".webp"));
    assert.ok(res.avifUrl.endsWith(".avif"));
    assert.ok(res.thumbnailUrl.endsWith("-thumb.webp"));
    assert.equal(res.width, 800);
    assert.equal(res.height, 400);
  });

  await test("Localization, Currency, WhatsApp URL & RBAC Permissions", () => {
    assert.equal(localizeField({ en: "Hajj 2028", bn: "" }, "bn"), "Hajj 2028");
    assert.equal(localizeField({ en: "Hajj 2028", bn: "হজ ২০২৮" }, "bn"), "হজ ২০২৮");
    assert.ok(formatCurrency(150000, "BDT", "en").includes("150,000"));
    assert.equal(
      buildWhatsAppUrl("+880 1805-051199", "Hello DAC-JED"),
      "https://wa.me/8801805051199?text=Hello%20DAC-JED"
    );
    assert.match(generateReferenceNumber("bkg"), /^BKG-\d{8}-[A-F0-9]{6}$/);
    assert.equal(slugify("Hajj 2028 — Package 1!"), "hajj-2028-package-1");

    const superAdmin = DEFAULT_ROLES.find((r) => r.slug === "super-admin")!;
    const support = DEFAULT_ROLES.find((r) => r.slug === "support-staff")!;
    assert.equal(hasPermission(superAdmin.permissions, "access_private_docs"), true);
    assert.equal(hasPermission(support.permissions, "delete"), false);
  });

  console.log("\n=== MONGODB INTEGRATION TESTS ===");
  process.env.USE_IN_MEMORY_DB = "true";
  process.env.PRIVATE_STORAGE_DIR = "./storage/test-private";
  await connectDB();

  await test("Idempotent database seed, hero services & footer quick links counts", async () => {
    await seedInitialDatabase();
    const secondRun = await seedInitialDatabase();
    assert.equal(secondRun.seeded, false);
    await ensureConnectedAndSeeded();
    assert.equal(await Service.countDocuments({ placement: { $ne: "hero-shortcut" } }), 8);
    assert.equal(await Service.countDocuments({ placement: "hero-shortcut" }), 6);
    assert.equal(await Navigation.countDocuments({ location: "footer-quick-link" }), 12);
    assert.equal(await TeamMember.countDocuments(), 12);
    assert.equal(await Accreditation.countDocuments(), 5);
    assert.ok((await VerificationLink.countDocuments()) >= 9);
    assert.ok((await HajjPackage.countDocuments()) >= 4, "Expected at least 4 Hajj packages seeded");
    assert.ok((await UmrahPackage.countDocuments()) >= 7, "Expected 3 base + 4 Ramadan/custom Umrah packages seeded");
    assert.ok((await MediaAsset.countDocuments()) >= 2);
    const shell = await getSiteShellData();
    assert.ok(shell.settings?.shukranLogoUrl);
    assert.ok(shell.settings?.separaLogoUrl);
    assert.equal(shell.footerQuickLinks.length, 12);
    const home = await getHomepageData();
    assert.equal(home.heroServices.length, 6);
  });

  await test("Umrah package + Booking + Admin status update persistence", async () => {
    const pkg = await UmrahPackage.create({
      title: { en: "Integration Umrah", bn: "ইন্টিগ্রেশন ওমরাহ" },
      slug: `test-umrah-${Date.now()}`,
      category: "14-day",
      durationDays: 14,
      price: 155000,
      isPublished: true,
    });
    const booking = await BookingRequest.create({
      referenceNumber: generateReferenceNumber("BKG"),
      bookingType: "umrah",
      itemId: String(pkg._id),
      itemSlug: pkg.slug,
      itemTitle: pkg.title.en,
      customerName: "Tariq Ahmed",
      phone: "+8801711000000",
      travelersCount: 2,
      status: "New",
    });
    assert.match(booking.referenceNumber, /^BKG-/);

    const updated = await BookingRequest.findByIdAndUpdate(
      booking._id,
      { $set: { status: "Confirmed", adminNotes: "Verified by desk" } },
      { new: true }
    );
    assert.equal(updated?.status, "Confirmed");
    assert.equal(updated?.adminNotes, "Verified by desk");
  });

  await test("CustomPackageRequest, EmployerDemand, JobApplication & Inquiry persistence", async () => {
    const custom = await CustomPackageRequest.create({
      referenceNumber: generateReferenceNumber("CUM"),
      packageType: "umrah",
      fullName: "Nadia Rahman",
      phone: "+8801811223344",
      durationDays: 14,
      adults: 2,
      children: 1,
      makkahDistanceMeters: 500,
      madinahDistanceMeters: 400,
    });
    assert.equal(custom.makkahDistanceMeters, 500);

    const demand = await EmployerDemand.create({
      referenceNumber: generateReferenceNumber("EMP"),
      companyName: "Resort Partner MV",
      country: "Maldives",
      contactPerson: "Hassan",
      email: "hr@resort.mv",
      phoneOrWhatsapp: "+9607778889",
      jobCategory: "Housekeeping",
      workerPreset: "20",
      requiredWorkers: 20,
    });
    assert.equal(demand.requiredWorkers, 20);

    const jobApp = await JobApplication.create({
      referenceNumber: generateReferenceNumber("JOB"),
      jobTitle: "Waiter",
      countrySlug: "kuwait",
      applicantName: "Sajib Mia",
      mobile: "+8801611002233",
    });
    assert.equal(jobApp.status, "New");

    const inquiry = await Inquiry.create({
      referenceNumber: generateReferenceNumber("INQ"),
      name: "Kamal Hossain",
      phone: "+8801911000011",
      message: "Need Hajj 2028 info",
    });
    assert.equal(inquiry.status, "New");
  });

  await test("Encrypted PrivateDocument storage & authorized decryption", async () => {
    const fakePdf = Buffer.from("%PDF-1.4\nPrivate Passport Scan Content");
    const stored = await storeEncryptedPrivateDoc({
      buffer: fakePdf,
      originalName: "passport-scan.pdf",
      claimedMime: "application/pdf",
    });
    const privDoc = await PrivateDocument.create({
      ...stored,
      originalName: "passport-scan.pdf",
      documentType: "passport",
      ownerRefType: "HajjRegistration",
      consentGiven: true,
      consentAt: new Date(),
      retentionUntil: new Date(Date.now() + 86400000),
    });
    const reg = await HajjRegistration.create({
      referenceNumber: generateReferenceNumber("HREG"),
      stepStage: "pre-registration",
      fullName: "Mahmudul Hasan",
      phone: "+8801700112233",
      consentGiven: true,
      consentAt: new Date(),
      privateDocumentIds: [privDoc._id],
    });
    assert.equal(reg.privateDocumentIds.length, 1);
    const decrypted = await readEncryptedPrivateDoc(privDoc.storageKey, privDoc.iv, privDoc.authTag);
    assert.ok(decrypted.toString("utf8").includes("Private Passport Scan Content"));
  });

  await test("AdminUser credential hashing & verification", async () => {
    const admin = await AdminUser.create({
      name: "Test Admin",
      email: `testadmin-${Date.now()}@example.com`,
      passwordHash: await hashPassword("AdminPass123!"),
      roleSlug: "super-admin",
      roleName: "Super Admin",
    });
    assert.equal(await verifyPassword("AdminPass123!", admin.passwordHash), true);
  });

  await test("PageConfig draft/publish & real MongoDB search catalog data", async () => {
    const catalog = await getSearchCatalogData();
    assert.ok(catalog.hajjPkgs.length >= 2);
    assert.ok(catalog.umrahPkgs.length >= 1);
    assert.ok(catalog.countries.length >= 4);
    assert.ok(catalog.jobs.length >= 4);
    assert.ok(catalog.tickets.length >= 2);
    assert.ok(catalog.tours.length >= 4);
    assert.ok(catalog.medicals.length >= 4);

    const cfg = await PageConfig.findOne({ pageKey: "hajj" }).lean();
    assert.ok(cfg);
    assert.equal(cfg.searchConfig.serviceKey, "hajj");
    const pubCfg = await getPageConfig("hajj");
    assert.ok(pubCfg);
    assert.equal(pubCfg.pageKey, "hajj");
  });

  await test("Favicon suite generation, multi-size ICO packing & metadata cache-busting", async () => {
    const publicDir = path.resolve(process.cwd(), "public");
    for (const spec of FAVICON_PNG_SPECS) {
      const buf = await fs.readFile(path.join(publicDir, spec.name));
      const meta = await sharp(buf).metadata();
      assert.equal(meta.width, spec.size, `${spec.name} width must be ${spec.size}`);
      assert.equal(meta.height, spec.size, `${spec.name} height must be ${spec.size}`);
    }
    const icoBuf = await fs.readFile(path.join(publicDir, "favicon.ico"));
    assert.equal(isIcoBuffer(icoBuf), true);
    assert.equal(icoBuf.readUInt16LE(4), 3, "favicon.ico must pack 16, 32, and 48px icons");

    const manifestRaw = await fs.readFile(path.join(publicDir, "site.webmanifest"), "utf8");
    const manifestJson = JSON.parse(manifestRaw);
    assert.ok(Array.isArray(manifestJson.icons) && manifestJson.icons.length === 2);

    // Test auto-resizing from a custom PNG uploaded buffer & MongoDB FaviconBundle
    const sampleImg = await sharp({
      create: { width: 256, height: 256, channels: 4, background: { r: 0, g: 87, b: 217, alpha: 1 } },
    })
      .png()
      .toBuffer();
    const customBundle = await generateFaviconBundle(sampleImg);
    assert.equal(isIcoBuffer(customBundle["favicon.ico"]), true);
    const m180 = await sharp(customBundle["apple-touch-icon.png"]).metadata();
    assert.equal(m180.width, 180);
    assert.equal(m180.height, 180);

    const savedFav = await FaviconBundle.findOneAndUpdate(
      { key: "published" },
      { $set: { key: "published", version: "999", sourceName: "unit.png", mimeType: "image/png", assets: customBundle } },
      { upsert: true, new: true }
    );
    assert.equal(savedFav.version, "999");

    const customMeta = buildFaviconMetadataFields({ customFaviconEnabled: true, faviconVersion: "999" });
    assert.equal(customMeta.manifest, "/api/favicon/site.webmanifest?v=999");
    await FaviconBundle.deleteOne({ key: "published" });
  });

  await test("Header BLOG nav order, Blog HTML sanitizer, TOC extraction & idempotent blog seeding", async () => {
    const headerNav = await Navigation.find({ location: "header", isActive: true })
      .sort({ displayOrder: 1 })
      .lean();
    assert.equal(headerNav.length, 9);
    assert.deepEqual(
      headerNav.map((n) => n.href),
      ["/", "/hajj", "/umrah", "/visa", "/air-tickets", "/tours", "/medical-support", "/blog", "/company"]
    );
    const blogNav = headerNav[7];
    assert.ok(blogNav, "BLOG nav item must exist at position 8");
    assert.equal(blogNav.label.en, "BLOG");
    assert.equal(blogNav.label.bn, "ব্লগ");
    assert.equal(blogNav.children.length, 0);

    // Idempotent blog seeding
    assert.equal(await BlogCategory.countDocuments(), 7);
    assert.equal(await Blog.countDocuments(), 6);
    await seedInitialBlogs();
    assert.equal(await BlogCategory.countDocuments(), 7);
    assert.equal(await Blog.countDocuments(), 6);

    // Sanitizer blocks scripts, inline handlers, javascript: URIs, and preserves tables/headings
    const dirty = `<h2>Guide</h2><script>alert(1)</script><p onclick="evil()">Read <a href="https://example.com">link</a> and <a href="javascript:alert(2)">bad</a></p><table><tr><th>Col</th></tr><tr><td>Val</td></tr></table>`;
    const clean = sanitizeBlogHtml(dirty);
    assert.equal(clean.includes("<script"), false);
    assert.equal(clean.includes("onclick"), false);
    assert.equal(clean.includes("javascript:"), false);
    assert.equal(clean.includes("<table>"), true);

    const { html: withIds, toc } = buildTocAndContentHtml(clean);
    assert.equal(toc.length, 1);
    assert.equal(withIds.includes('id="guide"'), true);
    assert.ok(estimateReadingTimeMinutes("word ".repeat(360)) >= 2);

    // Draft blogs must never appear publicly
    const draftSlug = `draft-secret-test-${Date.now()}`;
    const draftDoc = await Blog.create({
      title: { en: "Secret Draft Article", bn: "খসড়া" },
      slug: draftSlug,
      categorySlug: "hajj",
      categoryName: { en: "Hajj", bn: "হজ" },
      shortDescription: { en: "Hidden draft", bn: "খসড়া" },
      contentHtml: { en: "<p>Internal</p>", bn: "" },
      status: "draft",
    });
    const publicDetail = await getBlogDetailData(draftSlug);
    assert.equal(publicDetail, null);
    const listCheck = await getBlogListingData({ q: "Secret Draft Article" });
    assert.equal(listCheck.blogs.length, 0);
    await Blog.findByIdAndDelete(draftDoc._id);
  });

  await disconnectDB();
  console.log(`\nALL ${passed} UNIT & INTEGRATION TESTS COMPLETED.`);
}

runTests().catch((err) => {
  console.error(err);
  process.exit(1);
});
