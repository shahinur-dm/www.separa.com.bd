# Shukran Air International & SEPARA Overseas

Full-stack dynamic travel, Hajj, Umrah, overseas recruitment, visa verification, special air fare, tour package, and medical support platform with a 38-module administrative panel.

## Technology Stack
- **Frontend:** Next.js 15 (App Router), React 19, TypeScript (strict), Tailwind CSS v4, Lucide React, Framer Motion
- **Backend:** Next.js Route Handlers (REST APIs), Zod validation, React Hook Form
- **Database:** MongoDB + Mongoose ODM (38 normalized collections with indexes)
- **Auth & Security:** HTTP-only secure session cookies, `crypto.scrypt` password hashing, 6 RBAC roles, AES-256-GCM encrypted private document storage (`NID`/`Passport`/`CV`), rate limiting, CSP & security headers
- **Media:** Sharp image optimization (WebP + AVIF + thumbnails + aspect-ratio preservation)
- **i18n:** `next-intl` (`/en` default and `/bn` Bengali)

## Local Setup
1. Copy `.env.example` to `.env.local` and configure `MONGODB_URI`, `SESSION_SECRET`, `PRIVATE_DOC_ENCRYPTION_KEY`, and `PRIVATE_DOC_TOKEN_SECRET`.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Seed demonstration data (development only):
   ```bash
   npm run seed
   ```
4. Create initial Super Admin:
   ```bash
   npm run create-admin -- admin@yourcompany.com "YourStrongPassword123!" "Super Admin"
   ```
5. Start development server:
   ```bash
   npm run dev
   ```

## Production Build & Ubuntu VPS Deployment (Node.js + MongoDB + PM2 + Nginx)
1. Provision Ubuntu 22.04/24.04 with Node.js 20+, MongoDB 7+, Nginx, Certbot, and PM2 (`npm i -g pm2`).
2. Clone repository to `/var/www/shukran-separa` and create `.env` with production secrets (32+ byte random hex keys via `openssl rand -hex 32`).
3. Build production bundle:
   ```bash
   npm ci
   npm run build
   ```
4. Create initial admin user using `npm run create-admin`. Do **not** run destructive seed scripts against production.
5. Start app with PM2:
   ```bash
   pm2 start ecosystem.config.cjs
   pm2 save
   pm2 startup
   ```
6. Configure Nginx using `deploy/nginx.conf.example` and enable SSL via Certbot:
   ```bash
   sudo certbot --nginx -d separa.com.bd -d www.separa.com.bd
   ```

## Backup & Restoration
- **MongoDB Backup:**
  ```bash
  mongodump --uri="$MONGODB_URI" --out="/backups/mongo-$(date +%F)"
  ```
- **MongoDB Restore:**
  ```bash
  mongorestore --uri="$MONGODB_URI" /backups/mongo-YYYY-MM-DD
  ```
- **Media & Encrypted Private Docs Backup:**
  Archive `./storage/uploads` and `./storage/private` together with `PRIVATE_DOC_ENCRYPTION_KEY` stored securely offline/vault.
