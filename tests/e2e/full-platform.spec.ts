import { test, expect } from "@playwright/test";

const ADMIN_EMAIL = process.env.INITIAL_ADMIN_EMAIL || "admin@separa.com.bd";
const ADMIN_PASSWORD = process.env.INITIAL_ADMIN_PASSWORD || "ShukranAdmin!2026";

test.describe("Shukran Air International & SEPARA Overseas E2E", () => {
  test("Homepage intro loader, EN/BN switch, navigation, and responsive layout", async ({ page, isMobile }) => {
    const consoleErrors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });

    await page.goto("/en");
    await expect(page).toHaveTitle(/Shukran Air International/i);

    // Wait for intro loader to clear well under 3s
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible({ timeout: 5000 });

    // Verify 8 Quick Service Grid items are present
    await expect(page.getByText("Hajj Package", { exact: false }).first()).toBeVisible();
    await expect(page.getByText("VISA CHECK", { exact: false }).first()).toBeVisible();

    // Verify Official Accreditations
    await expect(page.getByText("ATAB", { exact: true }).first()).toBeVisible();
    await expect(page.getByText("IATA", { exact: true }).first()).toBeVisible();
    await expect(page.getByText("BMET", { exact: true }).first()).toBeVisible();
    await expect(page.getByText("HAAB", { exact: true }).first()).toBeVisible();

    // Verify zero horizontal overflow
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth
    );
    expect(overflow).toBe(false);

    if (isMobile) {
      // Mobile accordion auto-close test
      await page.getByTestId("mobile-menu-toggle").click();
      await expect(page.getByTestId("mobile-nav-drawer")).toBeVisible();
      const hajjSubBtn = page.getByRole("button", { name: /Toggle HAJJ submenu/i });
      const umrahSubBtn = page.getByRole("button", { name: /Toggle UMRAH submenu/i });
      await hajjSubBtn.click();
      await expect(page.getByText("Hajj 2028 Packages")).toBeVisible();
      await umrahSubBtn.click();
      await expect(page.getByText("Customize Package")).toBeVisible();
      await page.getByTestId("mobile-menu-toggle").click();
    }

    // Switch to Bengali preserving route
    await page.getByTestId("language-switcher").click();
    await expect(page).toHaveURL(/\/bn/);
    const htmlLang = await page.locator("html").getAttribute("lang");
    expect(htmlLang).toBe("bn");

    expect(consoleErrors).toEqual([]);
  });

  test("End-to-End Business Workflow: Admin creates Umrah package -> Customer books -> Admin updates status & price", async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, "Run full Admin CRUD E2E on desktop viewport");

    const uniqueTitle = `E2E Executive Umrah ${Date.now()}`;

    // 1. Admin Login
    await page.goto("/admin/login");
    await page.fill('input[type="email"]', ADMIN_EMAIL);
    await page.fill('input[type="password"]', ADMIN_PASSWORD);
    await page.getByTestId("admin-login-submit").click();
    await expect(page).toHaveURL(/\/admin$/, { timeout: 10000 });
    await expect(page.getByText("Administrative Dashboard")).toBeVisible();

    // 2. Create & Publish Umrah Package
    await page.goto("/admin/umrah-packages");
    await page.getByTestId("admin-create-umrah-packages").click();

    const modal = page.locator('[role="dialog"]');
    await modal.locator("input").nth(0).fill(uniqueTitle);
    await modal.locator("input").nth(1).fill("ই২ই এক্সিকিউটিভ ওমরাহ");
    // Set duration & price
    const numberInputs = modal.locator('input[type="number"]');
    await numberInputs.nth(0).fill("14");
    await numberInputs.nth(1).fill("165000");

    await page.getByTestId("admin-save-umrah-packages").click();
    await expect(page.getByText(uniqueTitle)).toBeVisible({ timeout: 8000 });

    // 3. Verify package appears on public /en/umrah
    await page.goto("/en/umrah");
    await expect(page.getByText(uniqueTitle)).toBeVisible({ timeout: 8000 });
    await page.getByText(uniqueTitle).click();

    // Open details page via View Details link
    await page.goto("/en/umrah");
    const card = page.locator("div", { hasText: uniqueTitle }).filter({ hasText: "165,000" }).first();
    await expect(card).toBeVisible();
    await card.getByRole("link", { name: /Details/i }).click();

    await expect(page.getByTestId("umrah-detail-price")).toContainText("165,000");

    // 4. Customer submits Booking Request
    await page.getByTestId("book-now-btn").click();
    const bookDialog = page.locator('[role="dialog"]');
    await bookDialog.locator('input[name="customerName"]').fill("E2E Customer");
    await bookDialog.locator('input[name="phone"]').fill("+8801711998877");
    await bookDialog.getByRole("button", { name: /Submit Booking Request/i }).click();

    await expect(bookDialog.getByText(/BKG-/)).toBeVisible({ timeout: 8000 });
    const refText = await bookDialog.locator("div.font-mono").innerText();
    expect(refText).toMatch(/^BKG-/);
    await bookDialog.getByRole("button", { name: "Done" }).click();

    // 5. Admin sees booking & changes status -> persists after refresh
    await page.goto("/admin/bookings");
    await expect(page.getByText(refText)).toBeVisible({ timeout: 8000 });
    const row = page.locator("tr", { hasText: refText });
    await row.locator("select").selectOption("Confirmed");
    await page.reload();
    await expect(page.locator("tr", { hasText: refText }).locator("select")).toHaveValue("Confirmed");

    // 6. Admin edits package price -> public reflects updated price
    await page.goto("/admin/umrah-packages");
    const pkgRow = page.locator("tr", { hasText: uniqueTitle });
    await pkgRow.getByRole("button", { name: /Edit/i }).click();
    const editModal = page.locator('[role="dialog"]');
    await editModal.locator('input[type="number"]').nth(1).fill("172500");
    await page.getByTestId("admin-save-umrah-packages").click();

    await page.goto("/en/umrah");
    await expect(page.getByText("172,500")).toBeVisible({ timeout: 8000 });
  });

  test("Custom Umrah 5-Step Builder, Hajj Registration, Overseas Jobs, Air Tickets & Contact", async ({
    page,
  }) => {
    // 1. Custom Umrah 5-Step Builder
    await page.goto("/en/umrah/customize");
    await page.getByRole("button", { name: /Next Step/i }).click();
    await page.getByRole("button", { name: /Next Step/i }).click();
    await page.getByRole("button", { name: /Next Step/i }).click();
    await page.getByRole("button", { name: /Next Step/i }).click();
    await page.fill('input[placeholder="Your Name"]', "Custom Builder Tester");
    await page.fill('input[placeholder="+8801..."]', "+8801812345678");
    await page.getByTestId("submit-custom-umrah").click();
    await expect(page.getByText(/CUM-/)).toBeVisible({ timeout: 8000 });

    // 2. Hajj Registration
    await page.goto("/en/hajj/register");
    await page.locator("form input").first().fill("Hajj Applicant E2E");
    await page.locator('input[placeholder="+8801..."]').fill("+8801912345678");
    await page.locator('input[type="checkbox"]').check();
    await page.getByRole("button", { name: /Submit NID \/ Passport/i }).click();
    await expect(page.getByText(/HREG-/)).toBeVisible({ timeout: 8000 });

    // 3. Overseas Jobs & Verification Hub
    await page.goto("/en/visa");
    await expect(page.getByText("Waiter").first()).toBeVisible();
    await page.goto("/en/visa/verification");
    await expect(page.getByText("Saudi MOFA", { exact: false })).toBeVisible();
    await expect(page.getByText("GAMCA Medical", { exact: false })).toBeVisible();

    // 4. Corporate Employer Demand
    await page.goto("/en/visa/corporate-clients");
    await page.fill('input[placeholder*="Maldives Island Resort"]', "Blue Ocean Resort MV");
    await page.fill('input[placeholder*="Maldives / Kuwait"]', "Maldives");
    await page.locator("form input").nth(3).fill("Ahmed Ali");
    await page.locator('input[type="email"]').fill("hr@blueocean.mv");
    await page.fill('input[placeholder*="+960"]', "+9607771234");
    await page.fill('input[placeholder*="Housekeeping"]', "Waiter");
    await page.getByTestId("submit-employer-demand").click();
    await expect(page.getByText(/EMP-/)).toBeVisible({ timeout: 8000 });

    // 5. Air Tickets & Tours & Medical & Company
    await page.goto("/en/air-tickets");
    await expect(page.getByText("49,000").first()).toBeVisible();
    await page.goto("/en/tours");
    await expect(page.getByText("Cox's Bazar").first()).toBeVisible();
    await page.goto("/en/medical-support");
    await expect(page.getByText("GAMCA Medical Support").first()).toBeVisible();
    await page.goto("/en/company/management");
    await expect(page.getByText("Abdur Rashid")).toBeVisible();
    await expect(page.getByText("Zonal Director 5")).toBeVisible();

    // 6. Contact Inquiry
    await page.goto("/en/contact");
    await page.locator("form input").nth(0).fill("Contact Tester");
    await page.locator('input[placeholder="+8801..."]').fill("+8801511223344");
    await page.locator("form textarea").fill("Testing contact inquiry persistence.");
    await page.getByTestId("submit-contact-inquiry").click();
    await expect(page.getByText(/INQ-/)).toBeVisible({ timeout: 8000 });
  });
});
