# CourseMate React Migration Baseline

**Repository:** `matech00/coursemate-tutorial`  
**Reference branch:** `main`  
**Migration branch:** `react-migration`  
**Reference commit:** `f35500c68bdf18313a7a0a068385644149ebd9d9`  
**Production URL:** https://coursemate-tutorial.vercel.app/

## Migration objective

Move the frontend to React + Vite without redesigning the product. Existing page appearance, branding, navigation, responsive behaviour, routes and working workflows are the acceptance baseline. Changes to UX or visual design are out of scope unless separately approved.

## Repository inventory

The recursive Git tree returned 1,638 tracked paths, including committed dependency files. There are 35 HTML pages.

### Public and authentication pages
- `index.html`
- `register.html`
- `login.html`
- `complete-profile.html`
- `payment.html`
- `google-success.html`
- `admin-redirect.html`
- `forgot-password.html`
- `reset-password.html`

### Student pages
- `student/dashboard.html`
- `student/profile.html`
- `student/payments.html`
- `student/attendance.html`
- `student/qr.html`
- `student/id-card.html`
- `student/settings.html`

### Logbook pages
- `student/logbook/shop.html`
- `student/logbook/cart.html`
- `student/logbook/checkout.html`
- `student/logbook/confirmation.html`
- `student/logbook/my-orders.html`
- `student/logbook/quick-buy.html`
- `student/logbook/receipt.html`

### Admin and seller pages
- `admin/dashboard.html`
- `admin/students.html`
- `admin/payments.html`
- `admin/attendance.html`
- `admin/analytics.html`
- `admin/announcements.html`
- `admin/settings.html`
- `admin/super-settings.html`
- `admin/flyer.html`
- `admin/print-orders.html`
- `admin/seller-dashboard.html`

### Other tracked application areas
- `api/` — 13 serverless API files
- `js/` — 11 JavaScript files
- `css/style.css` — shared design styles
- `supabase/` — 10 tracked paths
- `assets/` — 4 tracked paths
- `coursemate-backend/` — legacy backend folder
- `package.json`, `package-lock.json`, `.gitignore`

## Existing visual baseline

The shared stylesheet defines Inter typography and CourseMate's green palette:
- Primary: `#008751`
- Primary dark: `#006d3f`
- Primary light: `#E8F5E9`

The existing pages also use Tailwind CDN utilities and Font Awesome. The landing page includes page-specific embedded styles and animations. Preserve these visual details during the first migration; do not redesign or replace the styling system as part of the initial conversion.

## Navigation baseline

- Public pages link among home, registration and login.
- Student pages share navigation for Dashboard, Profile, Settings, Payments, Attendance, QR Code and ID Card.
- Student dashboard exposes a Buy Logbook link.
- Logbook pages provide Shop, Cart, My Orders, checkout, confirmation and receipt flows.
- Admin pages share Dashboard, Students, Payments, Attendance, Progress, Announcements, Settings, Print Flyer, Print Queue and Super Admin navigation.
- A separate seller dashboard exists.
- No dedicated instructor HTML page was found in the 35-page inventory. Confirm whether instructor functionality exists through another route or is still planned before designing its React destination.

## Script and integration observations

- Supabase JS is loaded by most authenticated pages.
- Paystack is loaded on tutorial payment and logbook checkout/quick-buy pages.
- QR generation uses QRCodeJS; admin attendance loads html5-qrcode.
- ID card and flyer pages use html2canvas; the flyer also uses jsPDF.
- Logbook print queue uses pdf-lib.
- Authentication and shared helpers are primarily in `js/auth.js` and `js/app.js`.
- `js/attendance.js` and `js/payment.js` contain placeholder implementations. Do not assume these files represent the full live behaviour; inspect the page-level inline scripts and API calls before replacing them.
- `js/logbook.js` is empty in the inspected commit; logbook behaviour appears to be implemented in page-level scripts and APIs.

## Findings requiring resolution before production cutover

1. `js/auth.js` computes `isTutorialStudent` but does not persist it in the `students` insert shown in the inspected code. This can produce incorrect tutorial/logbook routing.
2. Admin helper code hardcodes full and monthly payment values as ₦30,000 and ₦10,000. These must be reconciled with the canonical configured fees before porting revenue calculations.
3. `.gitignore` ignores lockfiles and `vercel.json`, while `package-lock.json` is tracked. Reconcile ignore rules without discarding the reproducible lockfile or Vercel configuration.
4. A tracked path `coursemate-backend/.env` exists. Its contents have not been opened or exposed. Verify whether it contains credentials; rotate any exposed secrets and remove sensitive material from repository history as appropriate.
5. Committed dependency files inflate the repository. Remove tracked `node_modules` content from version control in a dedicated, reviewed cleanup.
6. Reconcile role checks across authentication metadata, admin records and seller records. Verify every protected API independently of frontend route guards.
7. Reconcile logbook order ownership and guest checkout/claiming rules before migrating checkout and order history.
8. Confirm the previously reported profile-session error is resolved in production before declaring the profile workflow migrated.

## Proposed React architecture

Use React + Vite for the frontend, initially preserving the current backend:
- `src/app/` — app shell, router and providers
- `src/components/` — shared navigation, layout, forms and UI primitives
- `src/features/auth/`
- `src/features/tutorial/`
- `src/features/logbook/`
- `src/features/attendance/`
- `src/features/payments/`
- `src/features/admin/`
- `src/features/seller/`
- `src/services/` — Supabase and API clients
- `src/styles/` — migrated existing CSS and design tokens
- `api/` — retain Vercel API routes
- `supabase/` — retain migrations and functions

## Acceptance gates

1. Every original page has a mapped React route.
2. Screenshots at representative desktop and mobile widths match the reference design.
3. All original navigation destinations remain valid.
4. Auth, profile, payment, logbook, attendance, QR, admin, seller and notification workflows pass tests.
5. Existing database records and payment history remain unchanged.
6. Preview deployment passes acceptance before production alias changes.
7. Production URL remains https://coursemate-tutorial.vercel.app/.

## Safety

This document records a read-only baseline. No production database, payment configuration, live deployment or existing `main` branch was changed as part of this baseline capture.
