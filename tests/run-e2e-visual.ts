import { spawn } from "node:child_process";
import assert from "node:assert/strict";
import path from "node:path";
import fs from "node:fs/promises";
import { chromium } from "playwright";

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
  });

  try {
    await waitForServer(`${BASE_URL}/en`, 40000);
    console.log("Server ready at", BASE_URL);

    // 1. Desktop Browser Audit & Performance Timing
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
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, "e2e-home-desktop.png"), fullPage: false });

    // Verify Quick Service Grid & Official Accreditations
    assert.equal(await page.getByText("Hajj Package").first().isVisible(), true);
    assert.equal(await page.getByText("VISA CHECK").first().isVisible(), true);
    assert.equal(await page.getByText("ATAB", { exact: true }).first().isVisible(), true);

    // Language switch EN -> BN preserving route
    await page.getByTestId("language-switcher").click();
    await page.waitForURL(/\/bn/);
    await page.waitForFunction(() => document.documentElement.lang === "bn", null, { timeout: 5000 });
    assert.equal(await page.locator("html").getAttribute("lang"), "bn");
    console.log("PASS: EN -> BN language switcher preserved route and updated <html lang='bn'>");

    // 2. End-to-End Admin + Public Workflow
    await page.goto(`${BASE_URL}/admin/login`);
    await page.fill('input[type="email"]', ADMIN_EMAIL);
    await page.fill('input[type="password"]', ADMIN_PASSWORD);
    await page.getByTestId("admin-login-submit").click();
    await page.waitForURL(/\/admin$/, { timeout: 10000 });
    await page.getByText("Administrative Dashboard").waitFor({ state: "visible" });
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, "e2e-admin-desktop.png") });
    console.log("PASS: Admin login and real DB dashboard rendered");

    // Admin creates & publishes Umrah package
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

    // Customer views package on /en/umrah and submits Booking Request
    await page.goto(`${BASE_URL}/en/umrah`);
    await page.getByText(pkgTitle).waitFor({ state: "visible" });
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

    // Admin sees booking, updates status, refreshes, and verifies persistence
    await page.goto(`${BASE_URL}/admin/bookings`);
    await page.getByText(refText).waitFor({ state: "visible" });
    await page.locator("tr", { hasText: refText }).locator("select").selectOption("Confirmed");
    await page.waitForTimeout(500);
    await page.reload();
    assert.equal(await page.locator("tr", { hasText: refText }).locator("select").inputValue(), "Confirmed");

    // Admin updates package price & public reflects updated price
    await page.goto(`${BASE_URL}/admin/umrah-packages`);
    await page.locator("tr", { hasText: pkgTitle }).getByRole("button", { name: /Edit/i }).click();
    await page.locator('[role="dialog"] input[type="number"]').nth(1).fill("172500");
    await page.getByTestId("admin-save-umrah-packages").click();
    await page.waitForTimeout(500);
    await page.goto(`${BASE_URL}/en/umrah`);
    await page.getByText("172,500").waitFor({ state: "visible" });
    console.log("PASS: Full Admin <-> Public Umrah Booking & Price Sync E2E workflow verified");

    // 3. Custom Umrah 5-step Builder, Hajj Registration, Visa/Jobs/Verification, Corporate, Air, Tour, Medical, Management, Contact
    await page.goto(`${BASE_URL}/en/umrah/customize`);
    for (let i = 0; i < 4; i++) {
      await page.getByRole("button", { name: /Next Step/i }).click();
    }
    await page.fill('input[placeholder="Your Name"]', "Custom Builder Tester");
    await page.fill('input[placeholder="+8801..."]', "+8801812345678");
    await page.getByTestId("submit-custom-umrah").click();
    await page.getByText(/CUM-/).waitFor({ state: "visible", timeout: 8000 });
    console.log("PASS: 5-step Custom Umrah Builder submitted");

    await page.goto(`${BASE_URL}/en/hajj/register`);
    await page.locator("form input").first().fill("Hajj Applicant E2E");
    await page.locator('input[placeholder="+8801..."]').fill("+8801912345678");
    await page.locator('input[type="checkbox"]').check();
    await page.getByRole("button", { name: /Submit NID \/ Passport/i }).click();
    await page.getByText(/HREG-/).waitFor({ state: "visible", timeout: 8000 });
    console.log("PASS: Hajj 3-step registration submitted");

    await page.goto(`${BASE_URL}/en/visa`);
    await page.getByText("Waiter").first().waitFor({ state: "visible" });
    await page.goto(`${BASE_URL}/en/visa/verification`);
    await page.getByText("Saudi MOFA", { exact: false }).first().waitFor({ state: "visible" });
    await page.getByText("GAMCA Medical", { exact: false }).first().waitFor({ state: "visible" });

    await page.goto(`${BASE_URL}/en/visa/corporate-clients`);
    await page.fill('input[placeholder*="Maldives Island Resort"]', "Blue Ocean Resort MV");
    await page.fill('input[placeholder*="Maldives / Kuwait"]', "Maldives");
    await page.locator("form input").nth(3).fill("Ahmed Ali");
    await page.locator('input[type="email"]').fill("hr@blueocean.mv");
    await page.fill('input[placeholder*="+960"]', "+9607771234");
    await page.fill('input[placeholder*="Housekeeping"]', "Waiter");
    await page.getByTestId("submit-employer-demand").click();
    await page.getByText(/EMP-/).waitFor({ state: "visible", timeout: 8000 });
    console.log("PASS: Visa, Verification Hub, and Corporate Employer Demand verified");

    await page.goto(`${BASE_URL}/en/air-tickets`);
    await page.getByText("49,000").first().waitFor({ state: "visible" });
    await page.goto(`${BASE_URL}/en/tours`);
    await page.getByText("Cox's Bazar").first().waitFor({ state: "visible" });
    await page.goto(`${BASE_URL}/en/medical-support`);
    await page.getByText("GAMCA Medical Support").first().waitFor({ state: "visible" });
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
    console.log("PASS: Air Tickets, Tours, Medical, Management Board, Gallery & Contact verified");

    // 4. Mobile 375px & 320px Responsive + Accordion Audit
    const mobileCtx = await browser.newContext({ viewport: { width: 375, height: 812 } });
    const mPage = await mobileCtx.newPage();
    await mPage.goto(`${BASE_URL}/en`, { waitUntil: "load" });
    await mPage.waitForTimeout(950);
    const mobileOverflow = await mPage.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth
    );
    assert.equal(mobileOverflow, false, "Mobile 375px must have zero horizontal overflow");
    await mPage.screenshot({ path: path.join(SCREENSHOT_DIR, "e2e-home-mobile.png"), fullPage: false });

    await mPage.getByTestId("mobile-menu-toggle").click();
    const drawer = mPage.getByTestId("mobile-nav-drawer");
    await drawer.waitFor({ state: "visible" });
    await mPage.getByRole("button", { name: /Toggle HAJJ submenu/i }).click();
    await drawer.getByRole("link", { name: "Hajj 2028 Packages" }).waitFor({ state: "visible" });
    await mPage.getByRole("button", { name: /Toggle UMRAH submenu/i }).click();
    await drawer.getByRole("link", { name: "Customize Package" }).waitFor({ state: "visible" });
    await drawer.getByRole("link", { name: "Hajj 2028 Packages" }).waitFor({ state: "hidden" });

    // Check 320px narrow breakpoint
    await mPage.setViewportSize({ width: 320, height: 568 });
    await mPage.getByTestId("mobile-menu-toggle").click();
    const overflow320 = await mPage.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth
    );
    assert.equal(overflow320, false, "Mobile 320px must have zero horizontal overflow");
    console.log("PASS: Mobile 375px & 320px zero horizontal overflow + accordion verified");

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
    console.log("\nALL E2E, RESPONSIVE, AND VISUAL AUDIT CHECKS PASSED!");
  } finally {
    await browser.close();
    server.kill();
  }
}

main().catch((err) => {
  console.error("E2E failed:", err);
  process.exit(1);
});
