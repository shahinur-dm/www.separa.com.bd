import { spawn } from "node:child_process";
import assert from "node:assert/strict";
import path from "node:path";
import fs from "node:fs/promises";
import { chromium, type Page } from "playwright";

const PORT = 3099;
const BASE_URL = `http://127.0.0.1:${PORT}`;
const ADMIN_EMAIL = "e2e-admin@separa.com.bd";
const ADMIN_PASSWORD = "ShukranE2E!Password2026";
const SCREENSHOT_DIR =
  process.env.SCREENSHOT_DIR ||
  "C:\\Users\\LAPTOP 4\\.gemini\\antigravity\\brain\\71078b5d-88b8-4f0c-9369-1c819f1499dc";

async function waitForServer(url: string, timeoutMs = 30000) {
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

async function assertNoBrokenVisibleImages(page: Page, routeName: string) {
  await page.evaluate(async () => {
    const imgs = Array.from(document.querySelectorAll("img"));
    for (const img of imgs) {
      img.scrollIntoView({ behavior: "instant", block: "center" });
      await new Promise((r) => setTimeout(r, 40));
    }
    await Promise.all(
      imgs.map((img) => {
        if (img.complete) return Promise.resolve();
        return new Promise<void>((resolve) => {
          const timer = setTimeout(resolve, 6000);
          img.addEventListener("load", () => { clearTimeout(timer); resolve(); }, { once: true });
          img.addEventListener("error", () => { clearTimeout(timer); resolve(); }, { once: true });
        });
      })
    );
  });
  const broken = await page.evaluate(() => {
    const imgs = Array.from(document.querySelectorAll("img"));
    return imgs
      .filter((img) => {
        const style = window.getComputedStyle(img);
        if (style.display === "none" || style.visibility === "hidden") return false;
        const rect = img.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) return false;
        return !img.complete || img.naturalWidth === 0;
      })
      .map((img) => img.getAttribute("src") || img.alt);
  });
  assert.equal(broken.length, 0, `${routeName} has broken images: ${broken.join(", ")}`);
}

async function waitForSearchParam(page: Page, fragment: string) {
  await page.waitForFunction(
    (frag) => window.location.search.includes(frag),
    fragment,
    { timeout: 15000 }
  );
}

async function main() {
  await fs.mkdir(SCREENSHOT_DIR, { recursive: true });

  const serverEnv: NodeJS.ProcessEnv = {
    ...process.env,
    NODE_ENV: "production",
    USE_IN_MEMORY_DB: "true",
    SESSION_SECRET: "e2e-session-secret-32-chars-minimum-1234567890",
    PRIVATE_DOC_ENCRYPTION_KEY: "e2e-doc-enc-key-32-chars-minimum-1234567890",
    PRIVATE_DOC_TOKEN_SECRET: "e2e-doc-tok-key-32-chars-minimum-1234567890",
    INITIAL_ADMIN_EMAIL: ADMIN_EMAIL,
    INITIAL_ADMIN_PASSWORD: ADMIN_PASSWORD,
    INITIAL_ADMIN_NAME: "E2E Super Admin",
    UPLOAD_DIR: "./storage/e2e-uploads",
    PRIVATE_STORAGE_DIR: "./storage/e2e-private",
  };

  console.log("Starting Next.js production server for E2E & performance audit...");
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

    // Verify protected admin API blocks unauthenticated callers
    const unauthPageCfg = await fetch(`${BASE_URL}/api/admin/page-configs`);
    assert.equal(unauthPageCfg.status, 401, "Unauthenticated access to admin page-configs must return 401");

    // 1. Desktop Browser Audit & Homepage Hero + Search Panel Verification
    const desktopCtx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await desktopCtx.newPage();
    const pageErrors: string[] = [];
    page.on("pageerror", (e) => pageErrors.push(e.message));

    const navStart = Date.now();
    await page.goto(`${BASE_URL}/en`, { waitUntil: "load" });
    await page.getByRole("heading", { level: 1 }).waitFor({ state: "visible", timeout: 5000 });
    const visibleMs = Date.now() - navStart;
    console.log(`Homepage primary H1 visible in ${visibleMs}ms`);

    const perf = await page.evaluate(() => {
      const nav = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
      const fcp = performance.getEntriesByName("first-contentful-paint")[0];
      return {
        domContentLoadedMs: nav ? Math.round(nav.domContentLoadedEventEnd) : 0,
        loadMs: nav ? Math.round(nav.loadEventEnd) : 0,
        fcpMs: fcp ? Math.round(fcp.startTime) : 0,
        overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth,
      };
    });
    console.log("Desktop Performance & Overflow:", perf);
    assert.equal(perf.overflow, false, "Desktop homepage must have zero horizontal overflow");

    // Wait briefly so intro loader fades cleanly before screenshot
    await page.waitForTimeout(950);
    await assertNoBrokenVisibleImages(page, "/en hero/page");
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(200);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, "e2e-home-desktop.png"), fullPage: false, animations: "disabled" });

    const searchForm = page.locator('form[role="search"]');
    await searchForm.waitFor({ state: "visible" });
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, "e2e-search-panel.png"),
      clip: await searchForm.boundingBox().then((b) =>
        b ? { x: Math.max(0, b.x - 16), y: Math.max(0, b.y - 60), width: b.width + 32, height: b.height + 76 } : undefined
      ),
    });

    // Verify geometrically centered Search button between Left & Right CTAs
    const actionGeometry = await searchForm.evaluate((formEl) => {
      const submitBtn = formEl.querySelector('button[type="submit"]');
      const leftEl = formEl.querySelector('a');
      const links = Array.from(formEl.querySelectorAll('a'));
      const rightEl = links.length > 1 ? links[links.length - 1] : null;
      if (!submitBtn || !leftEl || !rightEl) return null;
      const fRect = formEl.getBoundingClientRect();
      const sRect = submitBtn.getBoundingClientRect();
      const lRect = leftEl.getBoundingClientRect();
      const rRect = rightEl.getBoundingClientRect();
      const sCenter = sRect.left + sRect.width / 2;
      const fCenter = fRect.left + fRect.width / 2;
      return {
        centerDeltaPx: Math.abs(sCenter - fCenter),
        leftIsLeft: lRect.right < sRect.left,
        rightIsRight: rRect.left > sRect.right,
      };
    });
    assert.ok(actionGeometry, "Left CTA, Center Search, and Right CTA must be rendered on homepage search card");
    assert.ok(actionGeometry.centerDeltaPx <= 60, `Search button should be geometrically centered (delta=${actionGeometry.centerDeltaPx}px)`);
    assert.equal(actionGeometry.leftIsLeft, true, "Left banner CTA must appear to the left of Search");
    assert.equal(actionGeometry.rightIsRight, true, "Right banner CTA must appear to the right of Search");
    console.log("PASS: Geometrically centered Search between Left & Right CTAs:", actionGeometry);

    // Verify 5 slide dots present & search selection survives manual slide switch
    const slideTabs = page.locator('[aria-label="Slide pagination"] [role="tab"]');
    assert.equal(await slideTabs.count(), 5, "All 5 admin-managed hero slides must be present");
    await page.selectOption("#search-hajj-year", "2028");
    await slideTabs.nth(1).click();
    await page.waitForTimeout(450);
    assert.equal(await page.locator("#search-hajj-year").inputValue(), "2028", "Search values must persist across slide interaction");

    // Verify Quick Service Grid & Official Accreditations
    assert.equal(await page.getByText("Hajj Package").first().isVisible(), true);
    assert.equal(await page.getByText("VISA CHECK").first().isVisible(), true);
    assert.equal(await page.getByText("ATAB", { exact: true }).first().isVisible(), true);

    // Verify horizontal Shukran + SEPARA logos on desktop header & footer
    const desktopLogos = await page.getByTestId("header-brand-logos").evaluate((el) => {
      const imgs = Array.from(el.querySelectorAll("img"));
      if (imgs.length < 2) return null;
      const r1 = imgs[0]!.getBoundingClientRect();
      const r2 = imgs[1]!.getBoundingClientRect();
      return {
        sideBySide: r1.right <= r2.left && Math.abs(r1.top - r2.top) < 16,
        h1: Math.round(r1.height),
        h2: Math.round(r2.height),
      };
    });
    assert.ok(desktopLogos?.sideBySide, "Desktop Shukran and SEPARA logos must be side by side horizontally");
    assert.ok(desktopLogos.h1 >= 44 && desktopLogos.h2 >= 44, "Desktop logos must be clearly sized (~48-64px)");
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, "e2e-header-desktop.png"),
      clip: { x: 0, y: 0, width: 1440, height: 130 },
    });

    // Verify all 6 hero service cards rendered in 1 horizontal row on desktop above hero H1
    const heroGridBox = await page.getByTestId("hero-service-grid").evaluate((el) => {
      const cards = Array.from(el.querySelectorAll("a"));
      const h1 = document.querySelector("h1");
      if (cards.length !== 6 || !h1) return null;
      const tops = cards.map((c) => Math.round(c.getBoundingClientRect().top));
      const sameRow = Math.max(...tops) - Math.min(...tops) < 8;
      const gridRect = el.getBoundingClientRect();
      const h1Rect = h1.getBoundingClientRect();
      return { count: cards.length, sameRow, aboveH1: gridRect.bottom <= h1Rect.top + 8 };
    });
    assert.ok(heroGridBox && heroGridBox.count === 6 && heroGridBox.sameRow && heroGridBox.aboveH1, "Desktop 6-service hero grid must appear in one row above H1");
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, "e2e-hero-service-desktop.png"),
      clip: { x: 0, y: 110, width: 1440, height: 420 },
    });

    // Verify Footer Quick Links (12 shortcuts) + Footer Horizontal Logos on desktop
    const quickLinksGrid = page.getByTestId("footer-quick-links");
    await quickLinksGrid.scrollIntoViewIfNeeded();
    await page.waitForTimeout(300);
    const quickLinkCount = await quickLinksGrid.locator("a, button").count();
    assert.ok(quickLinkCount >= 12, `Footer Quick Links must render all 12+ items (found ${quickLinkCount})`);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, "e2e-footer-quicklinks-desktop.png") });
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(200);

    // 2. Verify all 6 upper hero service shortcuts navigate directly (NOT scroll homepage) in EN & BN + Back works
    const serviceTargets = [
      { key: "hajj", expectedPath: "/hajj", enHeading: /Hajj/i, bnHeading: /হজ/i },
      { key: "umrah", expectedPath: "/umrah", enHeading: /Umrah/i, bnHeading: /ওমরাহ/i },
      { key: "visa", expectedPath: "/visa", enHeading: /Overseas|Careers|Visa/i, bnHeading: /বিদেশে|চাকরি|ভিসা/i },
      { key: "air-tickets", expectedPath: "/air-tickets", enHeading: /Air Ticket/i, bnHeading: /এয়ার টিকেট/i },
      { key: "tours", expectedPath: "/tours", enHeading: /Tour/i, bnHeading: /ট্যুর|ভ্রমণ প্যাকেজ/i },
      { key: "medical", expectedPath: "/medical-support", enHeading: /Medical|GAMCA/i, bnHeading: /মেডিকেল|গামকা/i },
    ];
    for (const loc of ["en", "bn"] as const) {
      for (const s of serviceTargets) {
        await page.goto(`${BASE_URL}/${loc}`, { waitUntil: "load" });
        await page.waitForTimeout(250);
        const startUrl = page.url();
        await page.getByTestId(`hero-service-card-${s.key}`).click();
        await page.waitForURL(new RegExp(`/${loc}${s.expectedPath}(?:\\?|#|$)`), { timeout: 8000 });
        assert.notEqual(page.url(), startUrl);
        const headingEl = page.getByRole("heading", { level: 1 });
        await headingEl.waitFor({ state: "visible" });
        const hText = await headingEl.innerText();
        const re = loc === "en" ? s.enHeading : s.bnHeading;
        assert.match(hText, re, `Destination H1 should match ${s.key} (${loc})`);
        const scrollTopY = await page.evaluate(() => window.scrollY);
        assert.ok(scrollTopY <= 12, `Destination page ${page.url()} should start at top (scrollY=${scrollTopY})`);
        await page.goBack();
        await page.waitForURL(new RegExp(`/${loc}$`), { timeout: 8000 });
      }
    }
    // Also verify landing page ServiceNavStrip highlights active URL
    await page.goto(`${BASE_URL}/en/umrah`, { waitUntil: "load" });
    const umrahActive = await page
      .locator('nav[aria-label="Service Quick Navigation"]')
      .getByRole("link", { name: /^Umrah$/i })
      .getAttribute("aria-current");
    assert.equal(umrahActive, "page", "/en/umrah must highlight Umrah in ServiceNavStrip");
    console.log("PASS: All 6 service cards navigate directly to dedicated pages at top (EN & BN + Browser Back)");

    // 3. Verify Context-Aware Search + Screenshots for All 6 Service Pages
    // Hajj (no search bar/button on Hajj page + 4 Hajj packages + dedicated landing page on click)
    await page.goto(`${BASE_URL}/en/hajj`, { waitUntil: "networkidle" });
    assert.equal(await page.locator("#search-hajj-dur").count(), 0, "Hajj page must not display Search bar/button");
    const hajjCardsCount = await page.locator('[data-testid^="hajj-card-"]').count();
    assert.equal(hajjCardsCount, 4, `Expected 4 Hajj packages on /en/hajj, found ${hajjCardsCount}`);
    await assertNoBrokenVisibleImages(page, "/en/hajj");
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(200);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, "e2e-hajj-desktop.png"), fullPage: false, animations: "disabled" });

    // Click Hajj package card -> standalone landing page with clear CTAs
    await page.getByTestId("hajj-card-hajj-2028-package-4").getByRole("link", { name: /Premium Baitullah View/i }).first().click();
    await page.waitForURL("**/en/hajj/hajj-2028-package-4");
    await page.getByRole("link", { name: /Book This Package/i }).waitFor({ state: "visible" });
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, "e2e-hajj-package-landing.png") });

    // Verify Homepage Hajj search still filters /en/hajj results accurately
    await page.goto(`${BASE_URL}/en`, { waitUntil: "networkidle" });
    await page.selectOption("#search-hajj-dur", "20");
    await page.locator('form[role="search"] button[type="submit"]').click();
    await waitForSearchParam(page, "duration=20");
    await page.locator("#results").getByText("VIP Short Duration").first().waitFor({ state: "visible" });

    // Umrah
    await page.goto(`${BASE_URL}/en/umrah`, { waitUntil: "networkidle" });
    await page.selectOption("#search-umrah-dist", "0-800");
    await page.locator('form[role="search"] button[type="submit"]').click();
    await waitForSearchParam(page, "distance=0-800");
    await page.locator("#results").getByText("14 Days Umrah Package").first().waitFor({ state: "visible" });
    await assertNoBrokenVisibleImages(page, "/en/umrah");
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(200);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, "e2e-umrah-desktop.png"), fullPage: false, animations: "disabled" });
    // Verify clicking Ramadan Umrah card opens its separate landing page
    await page.goto(`${BASE_URL}/en/umrah`, { waitUntil: "networkidle" });
    await page.getByRole("button", { name: /Ramadan Special/i }).click();
    await page.getByTestId("umrah-card-rahmat-umrah-ramadan-first-14-days").getByRole("link", { name: /Details/i }).click();
    await page.waitForURL("**/en/umrah/rahmat-umrah-ramadan-first-14-days");
    await page.getByRole("link", { name: /Book This Package/i }).waitFor({ state: "visible" });
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, "e2e-umrah-package-landing.png") });

    // Visa & Jobs
    await page.goto(`${BASE_URL}/en/visa`, { waitUntil: "networkidle" });
    await page.selectOption("#search-visa-country", "maldives");
    await page.locator('form[role="search"] button[type="submit"]').click();
    await waitForSearchParam(page, "country=maldives");
    await page.getByRole("tab", { name: /Maldives/i }).first().waitFor({ state: "visible" });
    await assertNoBrokenVisibleImages(page, "/en/visa");
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(200);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, "e2e-visa-desktop.png"), fullPage: false, animations: "disabled" });

    // Air Tickets (Split Hero)
    await page.goto(`${BASE_URL}/en/air-tickets`, { waitUntil: "networkidle" });
    await page.selectOption("#search-air-cat", "expat");
    await page.locator('form[role="search"] button[type="submit"]').click();
    await waitForSearchParam(page, "category=expat");
    await page.getByText("49,000").first().waitFor({ state: "visible" });
    await assertNoBrokenVisibleImages(page, "/en/air-tickets");
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(200);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, "e2e-airtickets-desktop.png"), fullPage: false, animations: "disabled" });

    // Tours
    await page.goto(`${BASE_URL}/en/tours`, { waitUntil: "networkidle" });
    await page.selectOption("#search-tour-cat", "international");
    await page.locator('form[role="search"] button[type="submit"]').click();
    await waitForSearchParam(page, "category=international");
    await page.locator("#results").getByText("Maldives").first().waitFor({ state: "visible" });
    await page.locator("#results").getByRole("button", { name: /Domestic Tours/i }).click();
    await page.locator("#results").getByText("Cox's Bazar").first().waitFor({ state: "visible" });
    await assertNoBrokenVisibleImages(page, "/en/tours");
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(200);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, "e2e-tours-desktop.png"), fullPage: false, animations: "disabled" });

    // Medical Support
    await page.goto(`${BASE_URL}/en/medical-support`, { waitUntil: "networkidle" });
    await page.selectOption("#search-med-type", "slip-support");
    await page.locator('form[role="search"] button[type="submit"]').click();
    await waitForSearchParam(page, "serviceType=slip-support");
    await page.locator("#results").getByText("GAMCA Slip").first().waitFor({ state: "visible" });
    await assertNoBrokenVisibleImages(page, "/en/medical-support");
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(200);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, "e2e-medical-desktop.png"), fullPage: false, animations: "disabled" });
    console.log("PASS: Search filtering, DB match, query param persistence & zero broken images verified across all 6 services");

    // Language switch EN -> BN preserving route
    await page.goto(`${BASE_URL}/en/hajj`, { waitUntil: "networkidle" });
    await page.getByTestId("language-switcher").click();
    await page.waitForURL(/\/bn\/hajj/);
    await page.waitForFunction(() => document.documentElement.lang === "bn", null, { timeout: 5000 });
    assert.equal(await page.locator("html").getAttribute("lang"), "bn");
    console.log("PASS: EN -> BN language switcher preserved route and updated <html lang='bn'>");

    // 4. End-to-End Admin + Page Editor + Media Library + Public Workflow
    await page.goto(`${BASE_URL}/admin/login`);
    await page.fill('input[type="email"]', ADMIN_EMAIL);
    await page.fill('input[type="password"]', ADMIN_PASSWORD);
    await page.getByTestId("admin-login-submit").click();
    await page.waitForURL(/\/admin$/, { timeout: 10000 });
    await page.getByText("Administrative Dashboard").waitFor({ state: "visible" });
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, "e2e-admin-desktop.png") });

    // Admin Website Settings (Horizontal Logos & Favicon Management Preview + Live Flow)
    await page.goto(`${BASE_URL}/admin/settings`, { waitUntil: "load" });
    await page.getByText("Horizontal Brand Logos").waitFor({ state: "visible" });
    await page.getByText("Favicon Management").waitFor({ state: "visible" });
    await page.waitForTimeout(300);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, "e2e-admin-settings-logos.png") });

    // Check favicon links across public EN, public BN, subpage, Admin Login & Admin Dashboard
    for (const checkUrl of ["/en", "/bn", "/en/hajj", "/admin/login", "/admin"]) {
      await page.goto(`${BASE_URL}${checkUrl}`, { waitUntil: "load" });
      const headIcons = await page.evaluate(() => ({
        icons: Array.from(document.querySelectorAll('link[rel*="icon"]')).map((el) => el.getAttribute("href")),
        apple: document.querySelector('link[rel="apple-touch-icon"]')?.getAttribute("href"),
        manifest: document.querySelector('link[rel="manifest"]')?.getAttribute("href"),
      }));
      assert.ok(
        headIcons.icons.some((h) => h && h.includes("favicon")),
        `${checkUrl} missing favicon <link> tags`
      );
      assert.ok(headIcons.apple && headIcons.apple.includes("apple-touch-icon.png"), `${checkUrl} missing apple-touch-icon`);
      assert.ok(headIcons.manifest && headIcons.manifest.includes("site.webmanifest"), `${checkUrl} missing manifest`);
    }

    for (const assetPath of [
      "/favicon.ico",
      "/favicon-16x16.png",
      "/favicon-32x32.png",
      "/favicon-48x48.png",
      "/apple-touch-icon.png",
      "/icon-192x192.png",
      "/icon-512x512.png",
      "/site.webmanifest",
      "/api/favicon/site.webmanifest",
    ]) {
      const assetRes = await fetch(`${BASE_URL}${assetPath}`);
      assert.equal(assetRes.status, 200, `Expected 200 for ${assetPath}`);
    }

    // Upload, preview, auto-resize, save & restore custom favicon in Admin Settings
    const sharpLib = (await import("sharp")).default;
    const customPng = await sharpLib({
      create: { width: 256, height: 256, channels: 4, background: { r: 6, g: 43, b: 91, alpha: 1 } },
    })
      .png()
      .toBuffer();

    await page.goto(`${BASE_URL}/admin/settings`, { waitUntil: "load" });
    await page.locator('input[aria-label="Upload favicon file"]').setInputFiles({
      name: "custom-test-favicon.png",
      mimeType: "image/png",
      buffer: customPng,
    });
    await page.getByText(/Draft Preview Staged/i).waitFor({ state: "visible", timeout: 8000 });
    await page.getByRole("button", { name: /Save Favicon Changes/i }).click();
    await page.getByText(/Custom favicon saved/i).waitFor({ state: "visible", timeout: 8000 });

    await page.goto(`${BASE_URL}/en`, { waitUntil: "load" });
    const customHref = await page.locator('link[rel="icon"][sizes="32x32"]').first().getAttribute("href");
    assert.ok(customHref && customHref.startsWith("/api/favicon/favicon-32x32.png?v="), `Expected custom versioned favicon href, got ${customHref}`);
    const customRes = await fetch(`${BASE_URL}${customHref}`);
    assert.equal(customRes.status, 200);

    await page.goto(`${BASE_URL}/admin/settings`, { waitUntil: "load" });
    await page.getByRole("button", { name: /Restore Default Brand Favicon/i }).click();
    await page.getByText(/Restored original default brand favicon/i).waitFor({ state: "visible", timeout: 8000 });

    await page.goto(`${BASE_URL}/bn`, { waitUntil: "load" });
    const restoredHref = await page.locator('link[rel="icon"][sizes="32x32"]').first().getAttribute("href");
    assert.ok(restoredHref && restoredHref.startsWith("/favicon-32x32.png?v="), `Expected restored brand favicon href, got ${restoredHref}`);
    assert.notEqual(restoredHref, "/favicon-32x32.png?v=1", "Expected cache-busting version bump after restore");
    console.log("PASS: Favicon assets, multi-route <head> metadata & Admin upload/resize/save/restore verified");

    // Admin Hero Slider & Media Library Screenshots
    await page.goto(`${BASE_URL}/admin/banners`, { waitUntil: "load" });
    await page.waitForTimeout(500);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, "e2e-admin-hero-editor.png") });

    await page.goto(`${BASE_URL}/admin/media-library`, { waitUntil: "load" });
    await page.waitForTimeout(500);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, "e2e-admin-media-library.png") });

    // Admin Page Management: Edit Umrah hero heading & publish, verify live update on /en/umrah
    await page.goto(`${BASE_URL}/admin/page-content`, { waitUntil: "load" });
    await page.getByRole("heading", { name: /Page Management & Visual Editor/i }).waitFor({ state: "visible" });
    await page.getByTestId("admin-select-page").selectOption("umrah");
    await page.waitForTimeout(250);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, "e2e-admin-page-content.png") });

    const heroTabBtn = page.getByRole("button", { name: /^Hero Settings$/i });
    await heroTabBtn.click();
    const updatedUmrahHeading = "Guided Umrah Packages — Verified Live";
    const headingInput = page.locator("label", { hasText: /Hero Heading \(EN\)/i }).locator("..").locator("input");
    const originalUmrahHeading = await headingInput.inputValue();
    await headingInput.fill(updatedUmrahHeading);
    await page.getByTestId("admin-page-publish").click();
    await page.getByText(/Published "umrah" live/i).waitFor({ state: "visible", timeout: 8000 });

    await page.goto(`${BASE_URL}/en/umrah`, { waitUntil: "networkidle" });
    await page.getByRole("heading", { level: 1, name: updatedUmrahHeading }).waitFor({ state: "visible" });
    // Restore clean heading
    await page.goto(`${BASE_URL}/admin/page-content`, { waitUntil: "load" });
    await page.getByTestId("admin-select-page").selectOption("umrah");
    await page.getByRole("button", { name: /^Hero Settings$/i }).click();
    await page.locator("label", { hasText: /Hero Heading \(EN\)/i }).locator("..").locator("input").fill(originalUmrahHeading);
    await page.getByTestId("admin-page-publish").click();
    await page.getByText(/Published "umrah" live/i).waitFor({ state: "visible", timeout: 8000 });
    console.log("PASS: Admin Page Management edits & live publish sync verified");

    // Admin creates & publishes Umrah package -> Customer books -> Admin updates status & price
    const pkgTitle = `E2E Executive Umrah ${Date.now()}`;
    await page.goto(`${BASE_URL}/admin/umrah-packages`);
    await page.getByTestId("admin-create-umrah-packages").click();
    const modal = page.locator('[role="dialog"]');
    await modal.locator("input").nth(0).fill(pkgTitle);
    await modal.locator("input").nth(1).fill("ই২ই এক্সিকিউটিভ ওমরাহ");
    const numInputs = modal.locator('input[type="number"]');
    await numInputs.nth(0).fill("14");
    await numInputs.nth(1).fill("165000");
    await page.getByTestId("admin-save-umrah-packages").click();
    await page.getByText(pkgTitle).waitFor({ state: "visible", timeout: 8000 });

    await page.goto(`${BASE_URL}/en/umrah`);
    await page.locator("#results").getByText(pkgTitle).waitFor({ state: "visible" });
    const card = page.locator('[data-testid^="umrah-card-"]', { hasText: pkgTitle });
    await card.getByRole("link", { name: /Details/i }).click();
    await page.getByTestId("umrah-detail-price").waitFor({ state: "visible" });
    await page.getByTestId("book-now-btn").click();
    const bookDialog = page.locator('[role="dialog"]');
    await bookDialog.locator('input[name="customerName"]').fill("E2E Customer");
    await bookDialog.locator('input[name="phone"]').fill("+8801711998877");
    await bookDialog.getByRole("button", { name: /Submit Booking Request/i }).click();
    await bookDialog.getByText(/BKG-/).waitFor({ state: "visible", timeout: 8000 });
    const refText = (await bookDialog.locator("div.font-mono").innerText()).trim();
    assert.match(refText, /^BKG-/);
    await bookDialog.getByRole("button", { name: "Done" }).click();

    await page.goto(`${BASE_URL}/admin/bookings`);
    await page.getByText(refText).waitFor({ state: "visible" });
    await page.locator("tr", { hasText: refText }).locator("select").selectOption("Confirmed");
    await page.waitForTimeout(500);
    await page.reload();
    assert.equal(await page.locator("tr", { hasText: refText }).locator("select").inputValue(), "Confirmed");

    await page.goto(`${BASE_URL}/admin/umrah-packages`);
    await page.locator("tr", { hasText: pkgTitle }).getByRole("button", { name: /Edit/i }).click();
    await page.locator('[role="dialog"] input[type="number"]').nth(1).fill("172500");
    await page.getByTestId("admin-save-umrah-packages").click();
    await page.waitForTimeout(500);
    await page.goto(`${BASE_URL}/en/umrah`);
    await page.locator("#results").getByText("172,500").waitFor({ state: "visible" });
    console.log("PASS: Full Admin <-> Public Umrah Booking & Price Sync E2E workflow verified");

    // 4B. Admin ERP: Agents, Master Due List, Receive Payment & Money Receipt, Umrah Groups, Hajj Dossier & Colorful Dashboard
    await page.goto(`${BASE_URL}/admin/finance/agents`, { waitUntil: "load" });
    await page.getByRole("button", { name: /Add Agent/i }).click();
    const agentForm = page.locator("form");
    await agentForm.locator('input[placeholder*="Agent Full Name"]').fill("Al-Noor Travel Agency");
    await agentForm.locator('input[placeholder*="Phone"]').fill("+8801711223344");
    await agentForm.getByRole("button", { name: /Save Agent/i }).click();
    await page.getByText("Al-Noor Travel Agency").waitFor({ state: "visible", timeout: 8000 });

    // Create Agent Invoice & Critical 72h Ticket Invoice in Master Due List
    await page.goto(`${BASE_URL}/admin/finance/due-list`, { waitUntil: "networkidle" });
    await page.getByRole("button", { name: /Create Invoice/i }).click();
    let invForm = page.locator("form");
    await invForm.locator("select").nth(0).selectOption("Visa Processing");
    await invForm.locator("select").nth(1).selectOption("Agent");
    const agentOptVal = await invForm.locator("select").nth(2).locator("option", { hasText: "Al-Noor Travel Agency" }).getAttribute("value");
    if (agentOptVal) await invForm.locator("select").nth(2).selectOption(agentOptVal);
    await invForm.locator('input[type="number"]').fill("150000");
    await invForm.getByRole("button", { name: /^Create Invoice$/i }).click();
    await page.getByText(/1,50,000|150,000/).first().waitFor({ state: "visible", timeout: 8000 });

    // Second critical 72h Ticket invoice
    await page.getByRole("button", { name: /Create Invoice/i }).click();
    invForm = page.locator("form");
    await invForm.locator("select").nth(0).selectOption("Ticket");
    await invForm.locator('input').nth(0).fill("Kawsar Flight Urgent");
    await invForm.locator('input').nth(1).fill("+8801799001122");
    await invForm.locator('input[type="number"]').fill("60000");
    const in48hIso = new Date(Date.now() + 48 * 3600 * 1000).toISOString().slice(0, 10);
    await invForm.locator('input[type="date"]').nth(1).fill(in48hIso);
    await invForm.getByRole("button", { name: /^Create Invoice$/i }).click();
    await page.getByText(/CRITICAL 72H FLIGHT ALERT/i).waitFor({ state: "visible", timeout: 8000 });
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, "e2e-master-due-list.png") });

    // Service-wise filter & screenshot
    await page.getByTestId("service-card-visa-processing").click();
    await page.waitForTimeout(400);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, "e2e-service-wise-due.png") });

    // Group by Agent view & screenshot
    await page.getByTestId("toggle-group-by-agent").click();
    await page.getByText(/1 invoices|invoices •/i).first().waitFor({ state: "visible", timeout: 8000 });
    await page.waitForTimeout(300);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, "e2e-group-by-agent.png") });
    await page.getByTestId("toggle-group-by-agent").click();
    await page.getByRole("button", { name: /Show All 7 Services/i }).click();
    await page.waitForTimeout(300);

    // Receive Partial Payment (100,000 out of 150,000 -> 50,000 due) & Money Receipt
    const alNoorRow = page.locator("tr", { hasText: "Al-Noor Travel Agency" }).first();
    await alNoorRow.getByRole("button", { name: /Pay/i }).click();
    const payModal = page.locator('[role="dialog"][aria-label="Receive Payment"]');
    await payModal.waitFor({ state: "visible" });
    await payModal.locator('input[type="number"]').fill("100000");
    await page.waitForTimeout(200);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, "e2e-receive-payment-modal.png") });
    await payModal.getByRole("button", { name: /Save & Print Receipt/i }).click();

    const receiptDialog = page.locator('[role="dialog"][aria-label="Printable Money Receipt"]');
    await receiptDialog.waitFor({ state: "visible", timeout: 8000 });
    await page.waitForTimeout(250);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, "e2e-money-receipt.png") });
    await receiptDialog.getByRole("button", { name: /Close receipt modal/i }).click();

    // Umrah Groups & Seat Tracker + Group Details
    await page.goto(`${BASE_URL}/admin/umrah-groups`, { waitUntil: "networkidle" });
    await page.getByRole("button", { name: /\+ Create New Umrah Group/i }).click();
    const grpForm = page.locator("form");
    await grpForm.locator("input").nth(0).fill("December Umrah Batch E2E");
    await grpForm.getByRole("button", { name: /^Create Umrah Group$/i }).click();
    await page.getByText("December Umrah Batch E2E").waitFor({ state: "visible", timeout: 8000 });
    await page.waitForTimeout(300);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, "e2e-umrah-groups-registry.png") });

    await page.locator("tr", { hasText: "December Umrah Batch E2E" }).getByRole("link", { name: /Details/i }).click();
    await page.getByTestId("btn-add-group-member").waitFor({ state: "visible" });
    await page.getByTestId("btn-add-group-member").click();
    const memForm = page.locator("form");
    await memForm.locator("input").nth(0).fill("Tariqul Islam");
    await memForm.locator("input").nth(1).fill("+8801711889900");
    await memForm.locator("input").nth(2).fill("A04829104");
    await memForm.locator('input[type="number"]').nth(1).fill("100000");
    await memForm.getByRole("button", { name: /Confirm Member/i }).click();
    await page.getByText("Tariqul Islam").waitFor({ state: "visible", timeout: 8000 });
    assert.equal((await page.getByTestId("gauge-booked-seats").innerText()).trim(), "1");
    assert.equal((await page.getByTestId("gauge-remaining-seats").innerText()).trim(), "39");
    await page.waitForTimeout(300);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, "e2e-umrah-group-details.png") });

    // Hajj Registration Registry + Individual Dossier + Running Installment Ledger
    await page.goto(`${BASE_URL}/admin/hajj-registrations`, { waitUntil: "networkidle" });
    await page.getByRole("button", { name: /New Registration/i }).click();
    const regForm = page.locator("form");
    await regForm.locator("input").nth(0).fill("Al-Haj Shamsuddin E2E");
    await regForm.locator("input").nth(1).fill("+8801711889922");
    await regForm.locator("input").nth(2).fill("A02941829");
    await regForm.getByRole("button", { name: /Create Registration/i }).click();
    await page.getByText("Al-Haj Shamsuddin E2E").waitFor({ state: "visible", timeout: 8000 });
    await page.waitForTimeout(300);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, "e2e-hajj-registry.png") });

    await page.locator("tr", { hasText: "Al-Haj Shamsuddin E2E" }).getByRole("link", { name: /Dossier/i }).click();
    await page.getByTestId("dossier-outstanding").waitFor({ state: "visible" });
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, "e2e-hajj-dossier.png") });

    await page.fill('input[placeholder="e.g., 150000"]', "150000");
    await page.getByRole("button", { name: /^Save Payment$/i }).click();
    await page.getByText(/Installment MR-/).waitFor({ state: "visible", timeout: 8000 });
    const paidText = await page.getByTestId("dossier-total-paid").innerText();
    assert.ok(paidText.includes("1,50,000") || paidText.includes("150,000"));
    await page.evaluate(() => window.scrollBy(0, 460));
    await page.waitForTimeout(250);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, "e2e-hajj-installment-ledger.png") });

    // Updated Colorful Admin Dashboard & Charts
    await page.goto(`${BASE_URL}/admin`, { waitUntil: "networkidle" });
    await page.getByText("Total Billed").waitFor({ state: "visible" });
    await page.waitForTimeout(600);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, "e2e-admin-dashboard-colorful.png") });
    await page.evaluate(() => window.scrollBy(0, 520));
    await page.waitForTimeout(450);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, "e2e-admin-financial-overview.png") });

    // Responsive Admin Check across 375, 768, 1024, 1366, 1440, 1920
    for (const vp of [
      { w: 375, h: 812 },
      { w: 768, h: 1024 },
      { w: 1024, h: 768 },
      { w: 1366, h: 768 },
      { w: 1440, h: 900 },
      { w: 1920, h: 1080 },
    ]) {
      await page.setViewportSize({ width: vp.w, height: vp.h });
      await page.goto(`${BASE_URL}/admin`, { waitUntil: "load" });
      await page.waitForTimeout(250);
      const ov = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
      assert.equal(ov, false, `Admin dashboard at ${vp.w}px must not horizontally overflow`);
    }
    await page.setViewportSize({ width: 1366, height: 768 });
    console.log("PASS: Admin ERP (Master Due List, Receipts, Umrah Groups, Hajj Dossier, Charts & Responsive) verified");

    // 5. Custom Umrah 5-step Builder, Hajj Registration, Corporate Demand, Company, Contact
    await page.goto(`${BASE_URL}/en/umrah/customize`);
    for (let i = 0; i < 4; i++) {
      await page.getByRole("button", { name: /Next Step/i }).click();
    }
    await page.fill('input[placeholder="Your Name"]', "Custom Builder Tester");
    await page.fill('input[placeholder="+8801..."]', "+8801812345678");
    await page.getByTestId("submit-custom-umrah").click();
    await page.getByText(/CUM-/).waitFor({ state: "visible", timeout: 8000 });

    await page.goto(`${BASE_URL}/en/hajj/register`);
    await page.locator("form input").first().fill("Hajj Applicant E2E");
    await page.locator('input[placeholder="+8801..."]').fill("+8801912345678");
    await page.locator('input[type="checkbox"]').check();
    await page.getByRole("button", { name: /Submit NID \/ Passport/i }).click();
    await page.getByText(/HREG-/).waitFor({ state: "visible", timeout: 8000 });

    await page.goto(`${BASE_URL}/en/visa/verification`);
    await page.getByTestId("verify-country-maldives").waitFor({ state: "visible" });
    await page.waitForTimeout(300);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, "e2e-visa-country-selection.png") });
    await page.getByTestId("verify-country-maldives").click();
    await page.getByTestId("verify-service-visa-check").click();
    await page.getByTestId("verify-requirements-view").waitFor({ state: "visible" });
    await page.getByText(/xpat\.egov\.mv/i).first().waitFor({ state: "visible" });
    await page.waitForTimeout(300);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, "e2e-maldives-requirements.png") });
    await page.getByTestId("verify-proceed-step4").click();
    const portalHref = await page.getByTestId("verify-open-official-portal").getAttribute("href");
    assert.ok(portalHref && portalHref.includes("xpat.egov.mv"), "Maldives Verify Now must link to official xpat.egov.mv portal");
    await page.getByText("Saudi MOFA", { exact: false }).first().waitFor({ state: "visible" });
    await page.getByText("GAMCA Medical", { exact: false }).first().waitFor({ state: "visible" });
    console.log("PASS: 4-step Country-Wise Verification Hub & Maldives selection verified");

    await page.goto(`${BASE_URL}/en/visa/corporate-clients`);
    await page.fill('input[placeholder*="Maldives Island Resort"]', "Blue Ocean Resort MV");
    await page.fill('input[placeholder*="Maldives / Kuwait"]', "Maldives");
    await page.locator("form input").nth(3).fill("Ahmed Ali");
    await page.locator('input[type="email"]').fill("hr@blueocean.mv");
    await page.fill('input[placeholder*="+960"]', "+9607771234");
    await page.fill('input[placeholder*="Housekeeping"]', "Waiter");
    await page.getByTestId("submit-employer-demand").click();
    await page.getByText(/EMP-/).waitFor({ state: "visible", timeout: 8000 });

    await page.goto(`${BASE_URL}/en/company/management`);
    await page.getByText("Abdur Rashid").waitFor({ state: "visible" });
    await page.getByText("Zonal Director 5").waitFor({ state: "visible" });
    await page.goto(`${BASE_URL}/en/company/gallery`);
    await page.getByText("Photo Gallery & Albums").waitFor({ state: "visible" });

    await page.goto(`${BASE_URL}/en/contact`);
    await page.locator("form input").nth(0).fill("Contact Tester");
    await page.locator('input[placeholder="+8801..."]').fill("+8801511223344");
    await page.locator("form textarea").fill("Testing contact inquiry persistence.");
    await page.getByTestId("submit-contact-inquiry").click();
    await page.getByText(/INQ-/).waitFor({ state: "visible", timeout: 8000 });
    console.log("PASS: Custom Umrah, Hajj Registration, Verification Hub, Demand, Gallery & Contact verified");

    // 6. Reduced motion verification
    const rmCtx = await browser.newContext({
      viewport: { width: 1366, height: 768 },
      reducedMotion: "reduce",
    });
    const rmPage = await rmCtx.newPage();
    await rmPage.goto(`${BASE_URL}/en`, { waitUntil: "load" });
    await rmPage.waitForTimeout(950);
    await rmPage.getByRole("heading", { level: 1 }).waitFor({ state: "visible" });
    const overflow1366 = await rmPage.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth
    );
    assert.equal(overflow1366, false, "1366px reducedMotion desktop must have zero overflow");
    await rmCtx.close();

    // 7. Mobile 375px & 320px Responsive Screenshots & Accordion Audit
    const mobileCtx = await browser.newContext({ viewport: { width: 375, height: 812 } });
    const mPage = await mobileCtx.newPage();
    await mPage.goto(`${BASE_URL}/en`, { waitUntil: "load" });
    await mPage.waitForTimeout(950);
    const mobileOverflow = await mPage.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth
    );
    assert.equal(mobileOverflow, false, "Mobile 375px must have zero horizontal overflow");

    // Verify single-row top contact bar + horizontal side-by-side logos + 3x2 hero grid on 375px mobile
    const mobileHeaderMetrics = await mPage.evaluate(() => {
      const topBar = document.querySelector('[data-testid="top-contact-bar"]');
      const phone = document.querySelector('[data-testid="header-phone-link"]');
      const wa = document.querySelector('[data-testid="header-whatsapp-link"]');
      const lang = document.querySelector('[data-testid="language-switcher"]');
      const logos = Array.from(document.querySelectorAll('[data-testid="header-brand-logos"] img'));
      const gridCards = Array.from(document.querySelectorAll('[data-testid="hero-service-grid"] a'));
      if (!topBar || !phone || !wa || !lang || logos.length < 2 || gridCards.length !== 6) return null;

      const pR = phone.getBoundingClientRect();
      const wR = wa.getBoundingClientRect();
      const lR = lang.getBoundingClientRect();
      const logo1 = logos[0]!.getBoundingClientRect();
      const logo2 = logos[1]!.getBoundingClientRect();
      const row1Tops = gridCards.slice(0, 3).map((c) => Math.round(c.getBoundingClientRect().top));
      const row2Tops = gridCards.slice(3, 6).map((c) => Math.round(c.getBoundingClientRect().top));

      return {
        singleRowBar: Math.abs(pR.top - wR.top) < 10 && Math.abs(wR.top - lR.top) < 10,
        logosSideBySide: logo1.right <= logo2.left && Math.abs(logo1.top - logo2.top) < 14,
        grid3x2:
          Math.max(...row1Tops) - Math.min(...row1Tops) < 8 &&
          Math.max(...row2Tops) - Math.min(...row2Tops) < 8 &&
          row2Tops[0]! > row1Tops[0]! + 50,
      };
    });
    assert.ok(mobileHeaderMetrics?.singleRowBar, "Mobile top contact bar must render phone, WhatsApp, and language on one row");
    assert.ok(mobileHeaderMetrics?.logosSideBySide, "Mobile Shukran and SEPARA logos must remain horizontal side by side");
    assert.ok(mobileHeaderMetrics?.grid3x2, "Mobile Hero Service Grid must render 3 columns x 2 rows");

    // Verify Umrah service card navigation on mobile opens /en/umrah at top
    await mPage.getByTestId("hero-service-card-umrah").click();
    await mPage.waitForURL(/\/en\/umrah$/, { timeout: 8000 });
    await mPage.getByRole("heading", { level: 1, name: /Umrah/i }).waitFor({ state: "visible" });
    await mPage.goto(`${BASE_URL}/en`, { waitUntil: "load" });
    await mPage.waitForTimeout(950);

    await mPage.screenshot({ path: path.join(SCREENSHOT_DIR, "e2e-home-mobile.png"), fullPage: false });
    await mPage.screenshot({
      path: path.join(SCREENSHOT_DIR, "e2e-header-mobile.png"),
      clip: { x: 0, y: 0, width: 375, height: 110 },
    });
    await mPage.getByTestId("footer-quick-links").scrollIntoViewIfNeeded();
    await mPage.waitForTimeout(300);
    await mPage.screenshot({ path: path.join(SCREENSHOT_DIR, "e2e-footer-quicklinks-mobile.png") });
    await mPage.evaluate(() => window.scrollTo(0, 0));

    const mobileRoutes = [
      { url: "/en/hajj", file: "e2e-hajj-mobile.png" },
      { url: "/en/umrah", file: "e2e-umrah-mobile.png" },
      { url: "/en/visa", file: "e2e-visa-mobile.png" },
      { url: "/en/air-tickets", file: "e2e-airtickets-mobile.png" },
      { url: "/en/tours", file: "e2e-tours-mobile.png" },
      { url: "/en/medical-support", file: "e2e-medical-mobile.png" },
    ];
    for (const r of mobileRoutes) {
      await mPage.goto(`${BASE_URL}${r.url}`, { waitUntil: "load" });
      await mPage.waitForTimeout(450);
      const ov = await mPage.evaluate(
        () => document.documentElement.scrollWidth > document.documentElement.clientWidth
      );
      assert.equal(ov, false, `Mobile 375px ${r.url} must have zero horizontal overflow`);
      await mPage.screenshot({ path: path.join(SCREENSHOT_DIR, r.file), fullPage: false });
    }

    await mPage.goto(`${BASE_URL}/en`, { waitUntil: "load" });
    await mPage.waitForTimeout(950);
    await mPage.getByTestId("mobile-menu-toggle").click();
    const drawer = mPage.getByTestId("mobile-nav-drawer");
    await drawer.waitFor({ state: "visible" });
    await mPage.getByRole("button", { name: /Toggle HAJJ submenu/i }).click();
    await drawer.getByRole("link", { name: "Hajj 2028 Packages" }).waitFor({ state: "visible" });
    await mPage.getByRole("button", { name: /Toggle UMRAH submenu/i }).click();
    await drawer.getByRole("link", { name: "Customize Package" }).waitFor({ state: "visible" });
    await drawer.getByRole("link", { name: "Hajj 2028 Packages" }).waitFor({ state: "hidden" });

    // Check 320px, 360px, 390px, 414px, 430px, 768px & 1024px responsive breakpoints (EN & BN)
    for (const bp of [
      { w: 320, h: 568 },
      { w: 360, h: 740 },
      { w: 390, h: 844 },
      { w: 414, h: 896 },
      { w: 430, h: 932 },
      { w: 768, h: 1024 },
      { w: 1024, h: 768 },
    ]) {
      for (const loc of ["en", "bn"] as const) {
        await mPage.setViewportSize({ width: bp.w, height: bp.h });
        await mPage.goto(`${BASE_URL}/${loc}`, { waitUntil: "load" });
        await mPage.waitForTimeout(300);
        const ov = await mPage.evaluate(
          () => document.documentElement.scrollWidth > document.documentElement.clientWidth
        );
        assert.equal(ov, false, `${loc} at ${bp.w}px must have zero horizontal overflow`);
      }
    }
    console.log("PASS: Mobile & Tablet breakpoints (320..1024px EN/BN) zero horizontal overflow + accordion verified");

    // Check SEO endpoints
    const robotsRes = await fetch(`${BASE_URL}/robots.txt`);
    const robotsTxt = await robotsRes.text();
    assert.ok(robotsTxt.includes("Disallow: /admin"));
    const sitemapRes = await fetch(`${BASE_URL}/sitemap.xml`);
    const sitemapXml = await sitemapRes.text();
    assert.ok(sitemapXml.includes("/en/hajj"));
    assert.ok(sitemapXml.includes("/bn/umrah"));
    console.log("PASS: robots.txt and dynamic sitemap.xml verified");

    assert.equal(pageErrors.length, 0, `Unexpected page errors: ${pageErrors.join("; ")}`);
    console.log("\nALL E2E, RESPONSIVE, SEARCH, ADMIN PAGE EDITOR & VISUAL AUDIT CHECKS PASSED!");
  } finally {
    await browser.close();
    server.kill();
  }
}

main().catch((err) => {
  console.error("E2E failed:", err);
  process.exit(1);
});
