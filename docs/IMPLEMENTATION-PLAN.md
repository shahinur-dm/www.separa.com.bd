# IMPLEMENTATION PLAN

## Architecture Overview
- **Framework:** Next.js 16 (App Router) with TypeScript strict mode (`tsconfig.json` strict: true).
- **Routing Strategy:**
  - Public localized routes under `src/app/[locale]/...` (`en` default, `bn` secondary) with Next.js middleware handling locale negotiation and `x-pathname` propagation.
  - Admin routes under `src/app/admin/...` completely excluded from public search indexing (`robots.txt` + `X-Robots-Tag: noindex, nofollow`).
  - API routes under `src/app/api/public/...`, `src/app/api/auth/...`, and `src/app/api/admin/...`.
  - Media serving route `/api/media/[...key]` (plus `public/uploads` local persistent adapter, with pluggable S3-compatible interface).
  - Encrypted Private Document download route `/api/admin/private-docs/[id]` requiring authenticated session, `ACCESS_PRIVATE_DOCS` permission, signed short-lived token, and `ActivityLog` audit entry.

## Database Layer (`src/models/*`)
All 37 Mongoose schemas with indexes, timestamps, bilingual `{ en, bn }` structures, status/published fields, and validation:
- Auth & RBAC: `AdminUser`, `Role`, `Permission`, `Session`, `ActivityLog`
- Site Config & Content: `WebsiteSettings`, `Navigation`, `HomepageSection`, `Banner`, `Service`, `PageContent`, `SEOSettings`
- Hajj & Umrah: `HajjPackage`, `HajjRegistration`, `UmrahPackage`, `CustomPackageRequest`
- Overseas & Verification: `Country`, `VisaInformation`, `OverseasJob`, `JobApplication`, `VerificationLink`, `HelpDesk`, `CorporateClient`, `EmployerDemand`
- Air & Tours & Medical: `Airline`, `AirTicket`, `TourPackage`, `MedicalService`
- Submissions & Media & Company: `BookingRequest`, `Inquiry`, `TeamMember`, `GalleryAlbum`, `MediaAsset`, `Video`, `Review`, `SuccessStory`, `Accreditation`, `PrivateDocument`

## Phase Breakdown
1. **Phase 1 — Documentation & Traceability** (`/docs/*`)
2. **Phase 2 — Core Infrastructure**: Next.js initialization, Tailwind v4/v3 + design tokens, Mongoose connection pooling + optional `mongodb-memory-server` test/dev runner, session cookies + RBAC middleware, Sharp media pipeline, AES-256-GCM private document encryption.
3. **Phase 3 — Branded Intro, Header, Footer, Homepage**: White-bg logo loader, sticky EN/BN header + mobile accordion, 3-col footer, floating WhatsApp, Hero slider, 8-block Quick Service Grid, Featured Packages tabs, Company Activities & Video Gallery, Accreditations Bar.
4. **Phase 4 — Hajj & Umrah**: Hajj 2028 packages, 3-step registration + private NID/Passport upload, custom quote, history/reviews; Umrah packages, 5-step Custom Umrah Builder (0–800m slider), reviews.
5. **Phase 5 — Visa, Recruitment, Verification, Help Desk, Corporate**: Country tabs, responsive job table/cards, job application + private CV, Verification Hub, Help Desk FAQs, Success History, Corporate Clients + Employer Demand (10/20/50+/custom).
6. **Phase 6 — Air Tickets, Tours, Medical, Company, Contact**: Expat/Umrah fares + filters + WhatsApp share/copy; Domestic/International tours + itinerary; Medical support; Company + 12-position Management Board + Photo Gallery Lightbox + Video Gallery; Contact + deferred Map.
7. **Phase 7 — Complete 38-Module Admin Panel**: Unified responsive blue-and-white admin shell with all 38 dedicated routes/modules, drag-and-drop ordering, multi-image uploader, status workflows, CSV export, RBAC enforcement, audit logs.
8. **Phase 8 — SEO, Security, i18n, Performance**: Dynamic sitemap/robots, JSON-LD, hreflang, security headers, rate limiting, full EN/BN dictionaries.
9. **Phase 9 — Testing & Deployment Handover**: Unit tests, API integration tests, Playwright E2E tests, desktop/mobile visual verification, production build, PM2/Nginx/VPS deployment guide.
