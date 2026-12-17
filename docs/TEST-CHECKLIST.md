# TEST CHECKLIST — SHUKRAN AIR INTERNATIONAL & SEPARA OVERSEAS

## 1. Automated Test Suites
- [x] TypeScript strict check (`node ./node_modules/typescript/bin/tsc --noEmit` -> 0 errors)
- [x] ESLint check (`node ./node_modules/eslint/bin/eslint.js src` -> 0 errors, 0 warnings)
- [x] Unit & MongoDB integration tests (`tsx tests/run-node-tests.ts` -> 14/14 checks passed, including `PageConfig` & `getSearchCatalogData()`)
- [x] Playwright End-to-End Tests (`tsx tests/run-e2e-visual.ts` -> all assertions passed):
  - Branded white logo intro loader (appears cleanly, H1 visible in 1324ms on desktop, respects reduced motion)
  - Homepage Hero Photography + Floating 6-Service Navigation Tabs + Search persistence across slide changes
  - Geometrically centered Search between Left CTA and Right CTA (`centerDeltaPx: 0`)
  - Dynamic context-aware search & DB filtering across all 6 services (Hajj, Umrah, Visa & Jobs, Air Tickets, Tours, Medical Support)
  - Language switching (`EN <-> বাংলা`) preserving current route and updating HTML `lang`
  - Master navigation & mobile accordion auto-close behavior
  - End-to-end Admin creates/publishes Umrah package -> appears on `/en/umrah` -> customer submits booking -> receives ref -> Admin updates status & price -> persists & reflects publicly
  - Admin Page Management (`/admin/page-content`) edits & publishes live to public page
  - Custom Umrah 5-step builder submission, Hajj 3-step registration, Employer Demand, Visa Verification Hub, Company Management Board & Gallery, Contact inquiry
  - Unauthenticated Admin API rejection (`401`) & SEO `/robots.txt` + `/sitemap.xml`
- [x] Production Build (`next build` -> exit code 0)
- [ ] External Lighthouse CI audit over HTTPS (pending Ubuntu VPS deployment)

## 2. Responsive Breakpoints Checked
- [x] 320px, 375px (Mobile zero horizontal overflow verified in Playwright)
- [x] 1366px, 1440px (Desktop zero horizontal overflow verified in Playwright)
- [ ] 360px, 390px, 414px, 768px, 1024px, 1280px, 1920px (covered by fluid responsive CSS grid; explicit Playwright snapshots not run for intermediate widths)
