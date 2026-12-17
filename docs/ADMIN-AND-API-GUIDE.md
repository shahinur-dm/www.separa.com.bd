# API & ADMIN GUIDE — SHUKRAN AIR INTERNATIONAL & SEPARA OVERSEAS

## Public Endpoints
- `GET /api/public/settings` — Website settings & navigation
- `POST /api/public/bookings` — Submit Hajj, Umrah, Tour, or Air Ticket booking request
- `POST /api/public/custom-requests` — Submit custom Hajj or 5-step custom Umrah quote request
- `POST /api/public/hajj-registrations` — Multipart intake for Hajj registration + AES-256-GCM encrypted NID/Passport
- `POST /api/public/job-applications` — Multipart intake for overseas job application + optional encrypted CV
- `POST /api/public/employer-demands` — Submit B2B corporate employer worker demand (10/20/50+/custom)
- `POST /api/public/inquiries` — Submit general contact inquiry
- `POST /api/public/whatsapp-click` — Aggregate WhatsApp CTA counter (stores no message contents)
- `GET /api/media/[...path]` — Serves optimized public WebP/AVIF/thumbnail assets

## Authentication & RBAC Endpoints
- `POST /api/auth/login` — Rate-limited credential login with account lockout & HTTP-only cookie
- `POST /api/auth/logout` — Revokes active session & clears cookie
- `GET /api/auth/me` — Current authenticated admin session

## Admin Endpoints (Protected by Session + Permission)
- `GET /api/admin/dashboard` — Live MongoDB counts & recent submissions (`view`)
- `GET/POST /api/admin/users`, `PATCH/DELETE /api/admin/users/[id]` — Admin & role management (`manage_users`)
- `GET/PUT /api/admin/settings` — Website & Contact/Social settings (`manage_settings`)
- `GET/POST /api/admin/media`, `PATCH/DELETE /api/admin/media/[id]` — Sharp multi-image upload, replace, reorder & reference-safe deletion
- `GET /api/admin/private-docs/[id]` — Short-lived token generation (`?mode=token`) and decrypted download (`access_private_docs`)
- `GET /api/admin/export/[resource]` — CSV export (`export`)
- `GET/POST /api/admin/resource/[resource]` & `GET/PATCH/DELETE /api/admin/resource/[resource]/[id]` — Resource CRUD for all 38 admin modules

## Admin User Guide
1. Sign in at `/admin/login`.
2. Use the left sidebar (with live module search across all 38 modules) to manage packages, banners, services, overseas jobs, air ticket fares, tours, medical support, team members, galleries, translations, SEO, and settings.
3. Upload images once in **Media Library** (`/admin/media-library`) with drag-and-drop or mobile selection; reuse them across packages and banners via the **Library** picker button.
4. Track incoming customer requests under **Booking Requests**, **Custom Package Requests**, **Hajj Registration Management**, **Job Application Management**, **Employer Demand Management**, and **General Inquiries**, updating statuses (`New -> Contacted -> Processing -> Confirmed -> Completed`) and exporting CSV reports.
