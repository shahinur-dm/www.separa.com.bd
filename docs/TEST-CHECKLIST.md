# TEST CHECKLIST — SHUKRAN AIR INTERNATIONAL & SEPARA OVERSEAS

## 1. Automated Test Suites
- [ ] TypeScript strict check (`npx tsc --noEmit`)
- [ ] ESLint check (`npm run lint`)
- [ ] Unit tests: validation schemas, encryption/private docs, password hashing, RBAC permission checks, WhatsApp link builder, SEO helpers
- [ ] API Integration tests (against real MongoDB):
  - Auth login, logout, session validation, rate limiting, RBAC denial (403)
  - Public form submissions & reference number generation (Hajj Registration + PrivateDoc, Custom Package Request, Booking Request, Job Application + PrivateDoc, Employer Demand, Contact Inquiry)
  - Admin CRUD & publish/unpublish lifecycle across packages, jobs, tickets, banners, services, management board, galleries, settings
  - Private document access authorization & download token verification
- [ ] Playwright End-to-End Tests (Desktop & Mobile):
  - Branded white logo intro loader (appears cleanly, reveals content <3s, respects reduced motion, doesn't block navigation)
  - Language switching (`EN <-> বাংলা`) preserving current route and updating HTML `lang`, nav, and DB fields
  - Master navigation dropdowns & mobile accordion auto-close behavior
  - Homepage quick service grid & featured package tabs
  - End-to-end Admin creates/publishes Umrah package -> appears on `/en/umrah` -> customer submits booking -> receives ref -> Admin updates status & price -> persists & reflects publicly
  - Custom Umrah 5-step builder submission
  - Hajj 3-step registration with NID/Passport consent & private upload
  - Overseas job search/filter + job application
  - Employer demand submission (10/20/50+/custom)
  - Air ticket filter, share/copy link, WhatsApp link payload
  - Tour package detail & booking
  - Photo gallery lightbox & video click-to-load
  - Contact form submission
  - Admin media multi-upload & Sharp WebP/thumbnail generation
- [ ] Production Build (`npm run build`) & Lighthouse / Core Web Vitals measurement

## 2. Responsive Breakpoints Checked
- [ ] 320px, 360px, 375px, 390px, 414px (Mobile)
- [ ] 768px (Tablet)
- [ ] 1024px, 1280px, 1440px, 1920px (Desktop)
- [ ] Zero horizontal overflow verified across all pages
