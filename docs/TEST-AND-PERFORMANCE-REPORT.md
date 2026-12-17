# TEST & PERFORMANCE REPORT

**Date:** 2026-12-17  
**Environment:** Windows 11, Node.js, Next.js 15.5.31 Production Build (`next start`), MongoDB (`mongodb-memory-server` when `USE_IN_MEMORY_DB=true`), Headless Google Chrome (Playwright).

---

## 1. Automated Verification Summary

| Suite | Command | Outcome | Notes |
|---|---|---|---|
| TypeScript Strict Check | `node ./node_modules/typescript/bin/tsc --noEmit` | **PASSED (0 errors)** | Strict mode + `noUncheckedIndexedAccess` |
| ESLint Check | `node ./node_modules/eslint/bin/eslint.js src` | **PASSED (0 errors, 0 warnings)** | Resolved all 26 `@next/next/no-img-element` warnings via `next/image` |
| Unit & MongoDB Integration Suite | `npm test` (`tsx tests/run-node-tests.ts`) | **PASSED (14/14 checks)** | Preserved all 13 original checks + added `PageConfig` draft/publish & `getSearchCatalogData()` check |
| Production Build | `node ./node_modules/next/dist/bin/next build` | **PASSED (exit code 0)** | All public, admin (`PageContent` visual editor), API, `robots.txt`, and `sitemap.xml` routes compiled cleanly |
| Playwright E2E, Search & Visual Audit | `tsx tests/run-e2e-visual.ts` | **PASSED (all assertions)** | Verified against production `next start` server on `127.0.0.1:3099` |

---

## 2. Observed Update & Regression Workflows Verified
1. **Homepage Hero Photography & Search Stability:** Full-width photography rendered with `complete && naturalWidth > 0`, all 5 admin-managed slider dots verified, and user-entered search filter selections persisted when advancing across slides.
2. **Floating 6-Service Navigation Panel:** Verified direct navigation & `aria-current="page"` URL highlight across all 6 routes (`/hajj`, `/umrah`, `/visa`, `/air-tickets`, `/tours`, `/medical-support`).
3. **Geometrically Centered Search Bar (`centerDeltaPx: 0`):** Verified Left Banner CTA sits to the left, Primary Blue Search sits geometrically centered (`0px` delta), and Right Banner CTA sits cleanly to the right on desktop (`1440px`).
4. **Context-Aware MongoDB Search Filters Across All 6 Services:**
   - **Hajj:** Filtered by duration (`20` days -> VIP Short Duration)
   - **Umrah:** Filtered by hotel distance (`0-800` -> 14 Days Umrah Package)
   - **Visa & Overseas Jobs:** Filtered by country (`maldives`), SVG country flag cards verified
   - **Air Tickets:** Split hero right-side search filtered `expat` category -> verified `49,000` schedule
   - **Tour Packages:** Filtered `international` (Maldives) & switched to `Domestic Tours` (Cox's Bazar)
   - **Medical Support:** Filtered `slip-support` -> verified `GAMCA Slip Support`
5. **Admin Page Management (`/admin/page-content`):** Verified live editing of Umrah Hero Heading in `PageManagerEditor` -> `Publish Live` -> confirmed updated `<h1>` on `/en/umrah` -> restored clean heading.
6. **Zero Broken Images & Scroll Animations + Reduced Motion:** Scrolled all pages (`/` + all 6 service landing pages) checking `img.complete && naturalWidth > 0` with zero broken visible images; verified `reducedMotion: "reduce"` at `1366px`.
7. **Original Regression Suite Preserved:** Full Admin -> Public Umrah booking & price update flow (`BKG-*`), Custom 5-step Umrah (`CUM-*`), Hajj 3-step registration (`HREG-*`), Employer Demand (`EMP-*`), Visa Verification Hub, Management Board (12 roles), Photo Gallery, Contact Inquiry (`INQ-*`), `EN <-> বাংলা` route preservation, mobile (`375px` & `320px`) zero horizontal overflow + accordion, `/robots.txt`, `/sitemap.xml`, and unauthenticated `401` API check on `/api/admin/page-configs`.

---

## 3. Measured Performance Observations (Local Production Server)
Latest measured localhost production run (`tests/run-e2e-visual.ts` on `1440x900` Chromium):
- **Homepage `DOMContentLoaded`:** `1084ms`
- **Homepage `load` Event:** `1103ms`
- **First Contentful Paint (FCP):** `816ms`
- **Primary H1 Visible:** `1324ms` (well under 3000ms target)
- **Shared First Load JS:** `103 kB`
- **LCP / INP / Lighthouse Score:** Formal Google Lighthouse scores (`90+` Performance, `95+` Accessibility/SEO/Best Practices) and mobile 4G throttling measurements were not run via Lighthouse CLI in this local environment and remain to be measured on the target HTTPS Ubuntu VPS.

---

## 4. Remaining Dependencies & Notes
- **Database Persistence (`USE_IN_MEMORY_DB=true`):** No external `mongod` service is installed on this Windows host; `.env.local` retains `USE_IN_MEMORY_DB=true` for isolated localhost verification. Provision persistent MongoDB (`MONGODB_URI`) on the production Ubuntu VPS before live go-live.
- **Demo Assets & Content Confirmation:** 23 local WebP demonstration photos are documented in `docs/IMAGE-LICENSING.md` (`isDemo: true` records). Replace sample content and verify handwritten Management Board spellings & license numbers per `docs/OPEN-QUESTIONS.md`.
