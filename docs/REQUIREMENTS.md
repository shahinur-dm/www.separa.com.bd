# REQUIREMENTS SPECIFICATION — SHUKRAN AIR INTERNATIONAL & SEPARA OVERSEAS

**Document Version:** 1.0  
**Date:** 2026-12-17  
**Brands:** Shukran Air International (শুকরান এয়ার ইন্টারন্যাশনাল) & SEPARA Overseas (সিপারা ওভারসিজ — `RL-2445` on client logo)  
**Target Market:** Bangladesh (Head Office: 55B Noakhali Tower, Lift 12, Purana Paltan, Dhaka-1000) & Overseas Clients  

---

## 1. Source Materials Reviewed

1. **Master User Specification** (Sections 01–36)
2. **Dawat IT & Consultancy Proposal (`DIT-WEB-2026-12`)**: Dynamic image-rich travel agency website in Next.js, unlimited multi-image drag-and-drop/mobile upload with auto-optimization, albums, video embeds (YouTube/Facebook), admin CMS, SEO, SSL, responsive design.
3. **Printed Client Blueprints (Pages 1–8 / Steps 01–09)** & **Handwritten Layout Wireframes (Pages 1, 2, 5, 6, 7, 8)**:
   - Page 1: Master Navigation (`HOME`, `HAJJ`, `UMRAH`, `VISA INFORMATION & CHECK`, `AIR TICKET (SPECIAL FARE)`, `TOUR PACKAGE`, `MEDICAL SUPPORT`, `COMPANY & GALLERY`), Quick Service Grid (8 blocks), Company Activities & Video Gallery, Official Accreditations (ATAB, IATA, BMET, HAAB, Ministry of Religious Affairs), Floating WhatsApp + Mobile Hamburger.
   - Page 2 & Handwritten Hajj-2028: Hajj 2028 packages (Package 1, 2, 3+, Customize Package), 3-step registration process (Pre-Registration / প্রাক-নিবন্ধন, Final Registration / চূড়ান্ত নিবন্ধন, Post-Registration Training & Visa Processing) with NID/Passport submission, Why Choose Us, Hajj History & Reviews.
   - Page 3 & Handwritten Umrah: 14-day/monthly/family/individual Umrah packages (Saudi Airlines, Makkah 700–800m, Madinah 700–800m, Breakfast/Lunch/Dinner, Training, City Tour, Da'ee & Guide, Shukran Umrah Gift Pack, sample BDT 150,000), 5-step Custom Umrah Builder (0–800m slider), Why Choose Us, Service Experience & Reviews.
   - Page 4: Overseas Jobs & Visa Information (Kuwait, Maldives, Saudi Arabia, Italy, Others; Waiter/Labourer/Mason/Driver table), Online Visa & Document Verification Hub (Saudi Arabia, Malaysia, Maldives, Singapore, Kuwait; GAMCA, Police Clearance, BMET Certificate, Tasheer), Passenger Help Desk, Success History & Reviews, Global Corporate Clients (Maldives resorts & employers) + B2B Employer Demand Submission Form (10, 20, 50+ workers).
   - Page 5 & Handwritten Air Ticket: Expat Special Fare & Umrah Special Fare tabs, Saudi Airlines (SV) DAC–JED/MED/RUH/DMM schedules (sample 49,000 BDT expat, 109,000 BDT Umrah), WhatsApp Book, Share/Copy Link, Why Book With Us, Safe Transaction Guarantee.
   - Page 6 & Handwritten Tour Package: Domestic (Cox's Bazar, Kuakata) & International (Malaysia, Maldives, Singapore), Air/AC Bus options, hotel/itinerary/inclusions, Why Tour With Us, Satisfied Reviews.
   - Handwritten Page 7: Medical Support for Expats (GAMCA Medical Support, Test Medical Support, GAMCA Slip Support, GAMCA Fit Card Support, Wafid verification links, Zero Harassment & Full Transparency, Reviews & Videos, WhatsApp Medical Booking).
   - Handwritten Page 8: Management Board (12 required positions: Chairman, Managing Director, Deputy Managing Director, Chief Shariah Consultant, Senior Shariah Consultant, Zonal Directors 1–5, Head of Reservation, Reservation Assistant).
4. **Uploaded Dual Brand Logo (`media_1797513672835_97bd0bf3.png`)**: Exact aspect ratio preserved for white-background intro loader and navigation header.
5. **Design Reference Patterns**: `aftourismbd.com`, `assunnahtravels.com`, `umrah.eomsbd.com`, `itsholidaysltd.com`, `manpower.bd`, `epasportbd.com`, `wafid.com`.

---

## 2. Core Functional & Technical Requirements

### 2.1 Mandatory Stack & Architecture
- **Frontend:** Next.js App Router (TypeScript strict mode), Tailwind CSS, Shadcn-style accessible UI primitives, Lucide React, Framer Motion (lightweight, reduced-motion compliant).
- **Backend:** Node.js, Next.js Route Handlers (RESTful APIs), Zod server-side validation, React Hook Form + Zod client validation.
- **Database:** MongoDB with Mongoose ODM, normalized schemas, proper indexes, connection pooling, pagination, soft delete where appropriate.
- **Auth & RBAC:** Session-based auth with HTTP-only secure cookies, scrypt/bcrypt strong password hashing, 6 configurable roles (Super Admin, Admin, Content Manager, Booking Manager, Recruitment Manager, Support Staff), backend permission enforcement on every protected endpoint, login rate limiting, activity logging.
- **Media & Private Storage:** Sharp image optimization (WebP/AVIF, thumbnails, aspect ratio preservation), unlimited multi-image uploads with drag-and-drop & progress tracking, separate encrypted private document storage (`PrivateDocument`) for NID/Passport/CV uploads with short-lived authorized download tokens and zero public exposure.
- **i18n:** Default English (`/en`) and Secondary Bengali (`/bn`) with `EN / বাংলা` switcher preserving current route, bilingual database entities (`{ en, bn }` with English fallback), Plus Jakarta Sans + Hind Siliguri fonts, locale-aware metadata and `hreflang`.
- **Visual System:** Blue & White brand identity (`#0057D9`, `#062B5B`, `#2563EB`, `#FFFFFF`, `#EFF6FF`, `#0F172A`, `#64748B`, `#E2E8F0`).
- **Intro Loader:** Pure white background, centered original logo preserving aspect ratio, subtle fade-in, blue indicator, 300–800ms target, non-blocking fallback, `prefers-reduced-motion` support, shown on initial entry only (not internal navigation).

### 2.2 Public Modules (9 Master Navigation Areas + Contact)
1. **Home (`/en`, `/bn`)**: Rotating Hero Slider, 8-block Quick Service Grid matching client wireframe, Selectable Featured Packages (Hajj, Umrah, Domestic, International), Company Activities & Video Gallery, Official Accreditations Bar, Global 3-Column Footer + Floating WhatsApp.
2. **Hajj 2028 (`/hajj`, `/hajj/[slug]`, `/hajj/register`, `/hajj/customize`, `/hajj/history`)**: Dynamic year & unlimited packages, Custom Hajj inquiry, 3-step Registration Process + secure NID/Passport upload with reference number, Why Choose Us, Hajj History & Reviews.
3. **Umrah (`/umrah`, `/umrah/[slug]`, `/umrah/customize`, `/umrah/reviews`)**: Scheduled/14-day/monthly/family/individual packages, 5-step Custom Umrah Package Builder (0–800m distance slider), Why Choose Us, Service Experience & Reviews.
4. **Visa Information & Check (`/visa`, `/visa/jobs/[slug]`, `/visa/verification`, `/visa/help-desk`, `/visa/success-history`, `/visa/corporate-clients`)**: Country tabs (Kuwait, Maldives, Saudi Arabia, Italy, Others + dynamic), responsive Job Table + mobile cards + Job Application form (with optional private CV), Visa & Document Verification Hub (Saudi Arabia, Malaysia, Maldives, Singapore, Kuwait + GAMCA, Police Clearance, BMET, Tasheer), Passenger Help Desk FAQ, Success History & Global Corporate Clients + B2B Employer Demand Submission (10/20/50+/custom).
5. **Air Ticket Special Fare (`/air-tickets`)**: Expat Special Fare & Umrah Special Fare tabs, dynamic schedule table, filters (airline, route, date, category), structured WhatsApp booking message, Share/Copy link, Why Book With Us, Safe Transaction Guarantee.
6. **Tour Package (`/tours`, `/tours/[slug]`)**: Domestic & International tabs (Cox's Bazar, Kuakata, Malaysia, Maldives, Singapore + dynamic), day-by-day itinerary, transport/hotel/inclusions, Book Now + WhatsApp Booking + Share, Why Tour With Us, Reviews.
7. **Medical Support (`/medical-support`)**: GAMCA Medical Support, Test Medical, Slip Support, Fit Card Support, Wafid official links, Zero Harassment & Full Transparency, Reviews & Video Testimonials, WhatsApp Medical Booking.
8. **Company & Gallery (`/company`, `/company/management`, `/company/gallery`, `/company/videos`, `/company/reviews`)**: About Us, Profile, Activities, 12-position Management Board, Government Licenses & Memberships, Photo Gallery Albums (lightbox + mobile swipe), Video Gallery (YouTube/Facebook privacy click-to-load), Testimonials & Success Stories.
9. **Contact (`/contact`)**: Contact inquiry form (MongoDB + reference ID), Head Office details, Hotline/WhatsApp `+880 1805-051199`, Google Map (deferred load), Office Route Video, Social links.

### 2.3 Complete 38-Module Admin Panel (`/admin/*`)
1. Dashboard (real DB stats)
2. Admin Users & Permissions
3. Homepage Management
4. Banner & Slider Management
5. Service Management
6. Hajj Package Management
7. Hajj Registration Management
8. Umrah Package Management
9. Custom Package Requests
10. Country Management
11. Visa Information Management
12. Overseas Job Management
13. Job Application Management
14. Visa Verification Links
15. Document Verification Links
16. Passenger Help Desk
17. Corporate Client Management
18. Employer Demand Management
19. Airline Management
20. Air Ticket & Fare Management
21. Tour Package Management
22. Medical Support Management
23. Booking Requests
24. General Inquiries
25. Management Board
26. Photo Gallery & Albums
27. Video Gallery
28. Reviews & Testimonials
29. Success Stories
30. License & Accreditation
31. Media Library
32. Page Content Management
33. English & Bengali Content Management
34. Menu & Footer Management
35. SEO Management
36. Contact & Social Settings
37. Website Settings
38. Activity Logs

### 2.4 Non-Functional & Boundary Rules
- Never invent government approvals, verified reviews, licenses, or live GDS/PNR/government API integrations.
- Clearly mark demonstration seed data (`isDemo: true` or explicit demo disclaimer).
- Support Ubuntu VPS deployment via Node.js, MongoDB, PM2, and Nginx.
