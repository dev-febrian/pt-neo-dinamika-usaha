# PT. Neo Dinamika Usaha — Enterprise Corporate Web, Careers Portal & Admin Dashboard

Full-stack Next.js (App Router), Node.js, and PostgreSQL (Prisma ORM) platform for **PT. Neo Dinamika Usaha** — Independent Marine Surveyor, Cargo Inspection, Technical Consulting & Laboratory Analysis.

## Key Capabilities

- **Executive Maritime Homepage (`/`)**
  - Refined **Maritime Aurora Gradient** & selective **Executive Glassmorphism** calibrated for B2B authority.
  - **Multi-Layer Parallax Hero** powered by GSAP `ScrollTrigger` + custom royalty-free SVG technical vectors (`CargoVesselHeroVector`, `ServiceVector`, `PrecisionCompassVector`, `IndonesiaPortsMapVector`).
  - **Horizontal Scroll Services Showcase** (GSAP pinned horizontal glide on desktop with live progress indicator, smooth horizontal scroll-snap on mobile).
  - **Pinned Verification Protocol Section** tracking stages 01–04 with an animated compass vector.
  - **Survey Inquiry Form** persisted to PostgreSQL and managed inside Admin Dashboard.
- **Careers Portal (`/careers`)**
  - Dynamic job listings, search & department filtering, job details, and online job application with **PDF CV upload**.
- **Protected Admin Dashboard (`/admin`)**
  - **Job Postings CRUD** (Create, Publish/Draft/Close, Delete).
  - **Applicants Pipeline** (Status updates `NEW -> REVIEWING -> INTERVIEW -> OFFERED -> REJECTED` + authenticated private CV download).
  - **Survey Inquiries Management** (`NEW -> CONTACTED -> QUOTED -> COMPLETED -> ARCHIVED`).
  - **Website & Brand Settings** (Dynamic hero copy, motto, contacts, announcement bar, careers toggle, maintenance mode).
  - **Security Audit Trail** (`SUPER_ADMIN`).

## Security Architecture

- **Password Security**: Node.js built-in `crypto.scryptSync` with 16-byte random salt + constant-time `crypto.timingSafeEqual`.
- **Session Management**: Cryptographically random tokens, HMAC-SHA256 signed `HttpOnly`, `SameSite=Lax`, `Secure` (production) cookies, SHA-256 hashed in PostgreSQL `Session` table with revocation support.
- **Brute-Force & Abuse Defense**: Sliding-window rate limiting on login, applications, and survey inquiries + 5-attempt account lockout (15 min).
- **CSRF & Origin Protection**: Strict `Origin` and `Sec-Fetch-Site` validation on all mutating endpoints.
- **Input & File Upload Hardening**: Strict Zod schemas on every API endpoint; PDF uploads verified via `%PDF-` magic bytes, capped at 5 MB, renamed to UUIDs, and stored outside `public/` in `storage/uploads/`, served only via RBAC-protected streaming endpoint.
- **HTTP Security Headers**: `Content-Security-Policy`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, `COOP`, `CORP`, and production `HSTS`.

## Local Setup (PostgreSQL)

1. Copy environment variables:
   ```bash
   cp .env.example .env
   ```
   Generate a secure `SESSION_SECRET`:
   ```bash
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```
2. Start PostgreSQL (via local PostgreSQL service or Docker):
   ```bash
   docker compose up -d
   ```
3. Push schema and seed initial admin + sample vacancies:
   ```bash
   npx prisma generate
   npx prisma db push
   npm run db:seed
   ```
4. Start the development server:
   ```bash
   npm run dev
   ```

> **Development Preview Fallback**: If PostgreSQL is not yet running locally during initial UI review (`NODE_ENV !== "production"` and `ALLOW_DEV_PREVIEW_FALLBACK="true"`), the app gracefully serves an in-memory seeded preview store while keeping all authentication, CSRF, Zod, and header security controls active. In production, fallback is disabled and PostgreSQL is strictly required.
