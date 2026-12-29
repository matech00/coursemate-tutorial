# CourseMate React Functionality Audit — 2026-12-29

Branch: `react-migration`  
Production branch: `main` (not modified)  
Scope: source-level functionality review; no real payments, orders, emails, invitations, or destructive maintenance actions executed.

## Changes completed in this pass

1. Replaced the Tailwind CDN runtime with a local Tailwind/PostCSS build:
   - Added `tailwindcss`, `postcss`, and `autoprefixer` build dependencies.
   - Added `tailwind.config.js`, `postcss.config.js`, and `src/tailwind.css`.
   - Imported the compiled stylesheet from `src/main.jsx`.
   - Removed CDN references/configuration from the React HTML entry pages checked.
2. Improved `api/create-logbook-order.js`:
   - Normalizes logbook codes before catalogue validation and matching.
   - Separates database lookup failures (503) from genuinely unavailable logbooks (400).
   - Returns missing logbook codes to make catalogue mismatches diagnosable.
3. Improved `src/StudentLogbookQuickBuy.jsx`:
   - Checks that Paystack has loaded before creating an instant order, avoiding an unpaid pending order when the payment script is unavailable.
4. Fixed the seller dashboard brand link from `#` to the CourseMate home page.

## Build status

- GitHub Actions React migration build check for commit `9810fb6e9268ba6d8d29838cfcb49299ec211be9`: successful.
- Vercel preview deployment for that commit was still building at the time of this audit update.
- No claim of full browser/runtime verification is made.

## Findings requiring further work

### High priority — Admin payment status consistency

`src/AdminPayments.jsx` updates only `students.payment_status`. It does not create or update a `payments` record and does not run the existing payment activation routine. The activation routine also sets the student ID, QR code, plan, paid timestamp, and monthly expiry. Consequently, manually changing a student to paid/monthly-active can leave payment history and student access data inconsistent.

Do not silently replace this with an assumed manual-payment policy. Confirm whether this admin action is meant to record a verified payment, record an offline/manual payment, or only correct a status.

### High priority — Attendance close and notification recovery

`src/AdminAttendance.jsx` calls `/api/send-notifications` while ending a session, then inserts the session-finalization row and marks the session closed even when the notification request fails. This can prevent a clean retry. The email API can also report partial delivery, so a safe fix needs per-recipient retry/idempotency rather than blindly resending the whole batch.

### High priority — Print queue email/status consistency

`src/AdminPrintOrders.jsx` sends the pickup email before updating the order to `ready`. If the email succeeds but the status update fails, a later retry can send a duplicate email. A reliable fix needs an idempotent notification record or a distinct retry-notification action.

### Role coverage gap to resolve against the intended product model

The current public schema has a `sellers` table, and the React login/Google redirect flow routes accounts in that table to `/admin/seller-dashboard.html` for instant sales. There is no separate instructor table/route/dashboard in the current React route map. The current schema and routing also do not clearly represent a separate general `seller` category alongside `instant sellers`.

Keep the intended roles distinct: tutorial students, logbook buyers, admin, super admin, instructor, instant sellers, and sellers. Do not merge role categories without product confirmation.

### Logbook purchase verification

The source-level corrections address case/whitespace mismatches and make catalogue/database failures distinguishable. Actual order creation and payment verification have not been run because that would create real order/payment side effects. The latest preview must be checked after its deployment completes; no real payment should be used for this audit.

## Remaining audit areas

- Authentication and registration recovery paths, including Google onboarding and logbook-buyer-to-student conversion.
- Student dashboard/profile/attendance/settings/QR/ID card and payment history.
- Normal logbook checkout, instant purchase, order lookup/history, receipt, seller handover.
- Admin students, announcements, analytics, print queue, seller management, settings and super-admin maintenance.
- Route and navigation consistency across every HTML entry point and React component.
- Safe browser/runtime checks and regression verification on preview.

## Safety boundary

No database schema changes were made. No real payment, order, invitation, outbound email, attendance notification, or destructive maintenance action was executed. The production `main` branch and production URL remain untouched.
