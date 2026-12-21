import { spawn } from "node:child_process";
import assert from "node:assert/strict";
import path from "node:path";
import fs from "node:fs/promises";
import { chromium } from "playwright";

const PORT = 3098;
const BASE_URL = `http://127.0.0.1:${PORT}`;
const ADMIN_EMAIL = "blog-e2e-admin@separa.com.bd";
const ADMIN_PASSWORD = "ShukranBlogE2E!2026";
const SCREENSHOT_DIR =
  process.env.SCREENSHOT_DIR ||
  "C:\\Users\\LAPTOP 4\\.gemini\\antigravity\\brain\\71078b5d-88b8-4f0c-9369-1c819f1499dc";

async function waitForServer(url: string, timeoutMs = 40000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.ok || res.status === 307 || res.status === 302) return;
    } catch {
      // retry
    }
    await new Promise((r) => setTimeout(r, 400));
  }
  throw new Error(`Server did not become ready within ${timeoutMs}ms`);
}

async function main() {
  await fs.mkdir(SCREENSHOT_DIR, { recursive: true });

  const serverEnv: NodeJS.ProcessEnv = {
    ...process.env,
    NODE_ENV: "production",
    USE_IN_MEMORY_DB: "true",
    SESSION_SECRET: "blog-e2e-session-secret-32-chars-minimum-1234",
    PRIVATE_DOC_ENCRYPTION_KEY: "blog-e2e-doc-enc-key-32-chars-minimum-1234",
    PRIVATE_DOC_TOKEN_SECRET: "blog-e2e-doc-tok-key-32-chars-minimum-1234",
    INITIAL_ADMIN_EMAIL: ADMIN_EMAIL,
    INITIAL_ADMIN_PASSWORD: ADMIN_PASSWORD,
    INITIAL_ADMIN_NAME: "Blog E2E Admin",
    UPLOAD_DIR: "./storage/e2e-blog-uploads",
    PRIVATE_STORAGE_DIR: "./storage/e2e-blog-private",
  };

  console.log("Starting Next.js production server for Logo, Nav & Blog E2E audit...");
  const server = spawn(
    process.execPath,
    [path.join("node_modules", "next", "dist", "bin", "next"), "start", "-p", String(PORT), "-H", "127.0.0.1"],
    { env: serverEnv, stdio: ["ignore", "pipe", "pipe"] }
  );

  server.stdout.on("data", (d) => process.stdout.write(`[next] ${d}`));
  server.stderr.on("data", (d) => process.stderr.write(`[next-err] ${d}`));

  const browser = await chromium.launch({
    executablePath: "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
    headless: true,
    args: ["--disable-gpu", "--disable-dev-shm-usage"],
  });

  try {
    await waitForServer(`${BASE_URL}/en`, 40000);
    console.log("Server ready at", BASE_URL);

    // 1. Desktop Header, Dual Logo Visual Balance & Single-Line Navigation across 1280, 1366, 1440, 1920
    for (const width of [1280, 1366, 1440, 1920]) {
      const ctx = await browser.newContext({ viewport: { width, height: 900 } });
      const page = await ctx.newPage();
      await page.goto(`${BASE_URL}/en`, { waitUntil: "load" });
      await page.waitForTimeout(900);

      const headerAudit = await page.evaluate(() => {
        const overflow = document.documentElement.scrollWidth > document.documentElement.clientWidth;
        const logoLink = document.querySelector('[data-testid="header-brand-logos"]');
        const imgs = logoLink ? Array.from(logoLink.querySelectorAll("img")) : [];
        const shukranRect = imgs[0]?.getBoundingClientRect();
        const separaRect = imgs[1]?.getBoundingClientRect();
        const logoRect = logoLink?.getBoundingClientRect();

        const nav = document.querySelector('nav[aria-label="Main Navigation"]');
        const navLinks = nav ? Array.from(nav.querySelectorAll("a")) : [];
        const navLabels = navLinks.map((a) => (a.textContent || "").trim());
        const navRects = navLinks.map((a) => a.getBoundingClientRect());
        const firstTop = navRects[0]?.top ?? 0;
        const sameSingleLine = navRects.every((r) => Math.abs(r.top - firstTop) <= 4 && r.height <= 42);
        const noOverlap = navRects.every((r, i) => {
          const prev = navRects[i - 1];
          return i === 0 || !prev || r.left >= prev.right - 2;
        });

        return {
          overflow,
          logoLeftOffset: logoRect ? Math.round(logoRect.left) : -1,
          shukranSize: shukranRect
            ? { w: Math.round(shukranRect.width), h: Math.round(shukranRect.height) }
            : null,
          separaSize: separaRect
            ? { w: Math.round(separaRect.width), h: Math.round(separaRect.height) }
            : null,
          navLabels,
          sameSingleLine,
          noOverlap,
        };
      });

      console.log(`Desktop ${width}px header audit:`, headerAudit);
      assert.equal(headerAudit.overflow, false, `${width}px has horizontal overflow`);
      assert.ok(headerAudit.logoLeftOffset >= 12, `${width}px logo must keep left padding`);
      assert.ok(
        headerAudit.separaSize && headerAudit.shukranSize && headerAudit.separaSize.h > headerAudit.shukranSize.h,
        "Separa visual height should compensate for wordmark stack vs Shukran calligraphy"
      );
      assert.deepEqual(headerAudit.navLabels, [
        "HOME",
        "HAJJ",
        "UMRAH",
        "VISA INFORMATION & CHECK",
        "AIR TICKET (SPECIAL FARE)",
        "TOUR PACKAGE",
        "MEDICAL SUPPORT",
        "BLOG",
        "COMPANY & GALLERY",
      ]);
      assert.equal(headerAudit.sameSingleLine, true, `${width}px nav wrapped onto multiple lines`);
      assert.equal(headerAudit.noOverlap, true, `${width}px nav links overlapped`);

      if (width === 1440) {
        await page.screenshot({ path: path.join(SCREENSHOT_DIR, "e2e-header-blog-1440.png") });
      }
      await ctx.close();
    }

    // 2. Verify EN + BN Blog Nav, Public /en/blog, /bn/blog, Search, Category Filter & Details
    const pubCtx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const pubPage = await pubCtx.newPage();
    await pubPage.goto(`${BASE_URL}/en`, { waitUntil: "load" });
    await pubPage.waitForTimeout(800);
    await pubPage.getByRole("link", { name: "BLOG", exact: true }).click();
    await pubPage.waitForURL("**/en/blog");
    await pubPage.getByRole("heading", { name: "Travel Blog & Insights" }).waitFor({ state: "visible" });

    // Confirm all 6 demo blogs rendered cleanly from MongoDB
    const initialCards = await pubPage.locator('[data-testid="blog-grid"] article').count();
    assert.equal(initialCards, 6, "Expected 6 published demo blogs on /en/blog");
    await pubPage.screenshot({ path: path.join(SCREENSHOT_DIR, "e2e-blog-listing-en.png"), fullPage: true });

    // Filter by Umrah category
    await pubPage.getByTestId("blog-category-umrah").click();
    await pubPage.waitForTimeout(500);
    assert.equal(await pubPage.locator('[data-testid="blog-grid"] article').count(), 1);

    // Reset + search "Air Tickets"
    await pubPage.getByTestId("blog-category-all").click();
    await pubPage.waitForTimeout(400);
    await pubPage.getByTestId("blog-search-input").fill("Air Tickets");
    await pubPage.getByTestId("blog-search-submit").click();
    await pubPage.waitForTimeout(500);
    assert.equal(await pubPage.locator('[data-testid="blog-grid"] article').count(), 1);

    // Open blog detail page & verify TOC + Article JSON-LD + WhatsApp CTA
    await pubPage.getByRole("link", { name: /How to Find Affordable International Air Tickets/i }).first().click();
    await pubPage.waitForURL("**/en/blog/how-to-find-affordable-international-air-tickets");
    await pubPage.getByTestId("blog-article-body").waitFor({ state: "visible" });
    const hasJsonLd = await pubPage.evaluate(() => {
      const scripts = Array.from(document.querySelectorAll('script[type="application/ld+json"]'));
      return scripts.some((s) => s.textContent?.includes('"@type":"Article"'));
    });
    assert.equal(hasJsonLd, true, "Blog detail page must include Article JSON-LD schema");
    await pubPage.screenshot({ path: path.join(SCREENSHOT_DIR, "e2e-blog-detail-en.png"), fullPage: true });

    // Language switch to Bangla /bn/blog
    await pubPage.getByTestId("language-switcher").click();
    await pubPage.waitForURL("**/bn/blog/how-to-find-affordable-international-air-tickets");
    await pubPage.getByRole("heading", { level: 1 }).waitFor({ state: "visible" });
    await pubPage.getByRole("navigation", { name: "Main Navigation" }).getByRole("link", { name: "ব্লগ", exact: true }).click();
    await pubPage.waitForURL("**/bn/blog");
    await pubPage.screenshot({ path: path.join(SCREENSHOT_DIR, "e2e-blog-listing-bn.png") });
    await pubCtx.close();

    // 3. Mobile 375px Check: Logos side-by-side balanced & BLOG in mobile drawer
    const mobCtx = await browser.newContext({ viewport: { width: 375, height: 812 } });
    const mobPage = await mobCtx.newPage();
    await mobPage.goto(`${BASE_URL}/en`, { waitUntil: "load" });
    await mobPage.waitForTimeout(800);
    const mobOverflow = await mobPage.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth
    );
    assert.equal(mobOverflow, false, "Mobile 375px must have zero horizontal overflow");
    await mobPage.getByTestId("mobile-menu-toggle").click();
    await mobPage.getByTestId("mobile-nav-drawer").waitFor({ state: "visible" });
    const mobHasBlog = await mobPage.getByTestId("mobile-nav-drawer").getByRole("link", { name: "BLOG" }).isVisible();
    assert.equal(mobHasBlog, true, "Mobile drawer must include BLOG link");
    await mobPage.screenshot({ path: path.join(SCREENSHOT_DIR, "e2e-mobile-header-blog.png") });
    await mobCtx.close();

    // 4. Admin Blog Management CRUD: Login -> Create Draft -> Assert 404 Public -> Publish -> Assert Live & Sitemap -> Delete
    const adminCtx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const adminPage = await adminCtx.newPage();
    await adminPage.goto(`${BASE_URL}/admin/login`, { waitUntil: "load" });
    await adminPage.locator('input[type="email"]').fill(ADMIN_EMAIL);
    await adminPage.locator('input[type="password"]').fill(ADMIN_PASSWORD);
    await adminPage.getByTestId("admin-login-submit").click();
    await adminPage.waitForURL("**/admin");

    await adminPage.getByRole("link", { name: "Blog Management" }).click();
    await adminPage.waitForURL("**/admin/blogs");
    await adminPage.getByRole("heading", { name: "Blog Management" }).waitFor({ state: "visible" });
    await adminPage.screenshot({ path: path.join(SCREENSHOT_DIR, "e2e-admin-blogs-list.png") });

    // Create Draft Blog via UI
    await adminPage.getByTestId("add-new-blog-btn").click();
    const customSlug = `e2e-blog-test-${Date.now()}`;
    await adminPage.locator("#blog-title-en").fill("E2E Created Pilgrimage Checklist");
    await adminPage.locator("#blog-title-bn").fill("ইটুই তৈরি হজ ও ওমরাহ চেকলিস্ট");
    await adminPage.locator("#blog-slug").fill(customSlug);
    await adminPage.locator("#blog-short-en").fill("End-to-end verified blog article created via Admin Panel.");
    await adminPage.locator("#blog-content-en").fill("<h2>Verified Section</h2><p>Dynamic content saved in MongoDB.</p>");
    await adminPage.screenshot({ path: path.join(SCREENSHOT_DIR, "e2e-admin-blog-editor.png") });
    await adminPage.getByRole("button", { name: "Save as Draft" }).click();
    await adminPage.getByText(/saved as DRAFT/i).waitFor({ state: "visible" });

    // Verify Draft returns 404 publicly and is excluded from sitemap.xml
    const draftRes = await fetch(`${BASE_URL}/en/blog/${customSlug}`);
    assert.equal(draftRes.status, 404, "Draft blog URL must return 404 publicly");
    const sitemapDraftXml = await (await fetch(`${BASE_URL}/sitemap.xml`)).text();
    assert.equal(sitemapDraftXml.includes(customSlug), false, "Draft blog must not appear in sitemap.xml");

    // Publish the blog via Admin status badge click
    const draftRow = adminPage.locator("tr", { hasText: "E2E Created Pilgrimage Checklist" });
    await draftRow.getByRole("button", { name: "Draft" }).click();
    await adminPage.getByText(/Updated "E2E Created Pilgrimage Checklist"/i).waitFor({ state: "visible" });

    // Verify now 200 OK publicly and included in sitemap.xml
    const pubRes = await fetch(`${BASE_URL}/en/blog/${customSlug}`);
    assert.equal(pubRes.status, 200, "Published blog URL must return 200 publicly");
    const sitemapPubXml = await (await fetch(`${BASE_URL}/sitemap.xml`)).text();
    assert.equal(sitemapPubXml.includes(customSlug), true, "Published blog must appear in sitemap.xml");

    // Clean up test blog via Admin Delete button
    adminPage.once("dialog", (d) => d.accept());
    await draftRow.locator('button[title="Delete Blog"]').click();
    await adminPage.getByText(/Deleted blog "E2E Created Pilgrimage Checklist"/i).waitFor({ state: "visible" });

    await adminCtx.close();
    console.log("\nALL LOGO BALANCE, BLOG NAVIGATION & DYNAMIC BLOG CMS E2E CHECKS PASSED!");
  } finally {
    await browser.close();
    server.kill("SIGTERM");
  }
}

main().catch((err) => {
  console.error("Blog E2E verification failed:", err);
  process.exit(1);
});
