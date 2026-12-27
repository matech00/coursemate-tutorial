# CourseMate Authentication and Role-Access Audit

**Repository:** `matech00/coursemate-tutorial`  
**Branch:** `react-migration`  
**Audit date:** 28 December 2026  
**Scope:** React route guards, sign-in and registration routing, student eligibility, Google onboarding, seller/admin routing, and privileged API authorization.

## Role and access model confirmed in source

| Account type | Intended destination / access |
|---|---|
| Anonymous visitor | Public landing page, public logbook catalogue, guest cart/checkout and order lookup |
| New email/password tutorial registrant | Registration creates a tutorial student record, then payment |
| New email/password logbook buyer | Registration creates a logbook-only student record, then logbook shop |
| Google-authenticated new student | Google callback / Complete Profile, then payment |
| Existing logbook-only buyer choosing tutorial enrollment | Explicit tutorial enrollment path, then payment |
| Tutorial student with pending/expired payment | Payment page |
| Active tutorial student | Student dashboard and paid student pages |
| Admin | Standard admin pages and print queue; no Super Admin settings |
| Super Admin | Standard admin pages plus Super Admin settings and Super Admin-only destructive actions |
| Instant Seller | Seller dashboard and seller-owned sales/handover workflow |
| Instructor | No dedicated route or permission workflow found in the original route inventory; do not invent a destination |

## Confirmed authorization layers

- Standard admin routes are wrapped in `AdminAccessGuard`, which validates the current Supabase user and checks the matching `admins.role` record. Standard pages permit `admin` and `super_admin`; Super Admin Settings requires exactly `super_admin`.
- The seller dashboard performs its own current-session and seller-row lookup. Seller handover is also enforced server-side: the API derives the seller code from the authenticated user's seller record and updates only a matching order assigned to that code.
- Student dashboard, profile, settings, payments, attendance, QR and ID-card pages perform their own authenticated-user, student-record, tutorial-student and paid-status checks. These checks are page-level rather than one shared student route guard.
- Logbook shop/cart/checkout and order lookup intentionally support guest use. They are not tutorial-student-only routes.
- Privileged API handlers inspected validate a Supabase bearer token and independently check the relevant server-side role/ownership before service-role writes:
  - Seller creation and admin invitations: Super Admin.
  - Announcements and attendance notification delivery: Admin or Super Admin.
  - Seller handover: seller ownership and order referrer match.
  - Complete Profile: Google onboarding or explicitly converting an existing logbook-only buyer.
  - Course payment verification: authenticated account, student ownership, configured fee, Paystack status/reference/currency/amount/email, and service-role-only atomic activation RPC.
  - Logbook payment verification: pending order, matching order metadata/reference and Paystack transaction checks.
- Client-side route guards and localStorage labels are not treated as the security boundary. API bearer-token validation, server-side role checks and database RLS/function privileges are the authorization boundary.

## Issues found and corrected in this pass

### 1. Logbook-only account could open the course payment page

Before correction, `PaymentPage` required a signed-in user and a `students` row, but did not require `is_tutorial_student === true`. A logbook-only buyer could therefore reach the course-payment UI by opening `/payment.html` directly.

Correction:
- PaymentPage now reads `is_tutorial_student` and redirects logbook-only buyers to the logbook shop.
- `api/verify-payment.js` independently rejects a student record unless `is_tutorial_student === true`, before Paystack verification and before the activation RPC.
- This is enforced at both the user interface and server API. No payment was initiated.

### 2. Generic account redirect did not distinguish logbook-only and tutorial students

Before correction, `AdminRedirect` queried only whether a student row existed and sent every student record to the tutorial dashboard. The dashboard then performed another redirect for logbook-only or unpaid accounts.

Correction:
- The redirect now reads `is_tutorial_student` and `payment_status`.
- Logbook-only buyers go directly to the logbook shop.
- Tutorial students with pending/expired payment go to the payment page.
- Active tutorial students go to the student dashboard.
- Accounts without a student record go to normal registration recovery.

### 3. Complete Profile API allowed a Google account to implicitly convert an existing logbook-only record

Before correction, the API accepted any Google-provider account even if its existing student row was logbook-only. A direct API request could therefore bypass the explicit tutorial-enrollment intent enforced by the page.

Correction:
- New Google onboarding is allowed only when no student row exists.
- Google profile completion for an existing tutorial student remains allowed.
- Existing logbook-only buyers may convert only when the request explicitly identifies `enrollment_source: "tutorial"`.
- Other combinations are rejected with HTTP 403.
- The API still derives the student row from the validated JWT user ID. No student record was changed during this audit.

## Additional findings and limitations

1. `AdminRedirect` uses the current Supabase session and role rows. It does not rely on localStorage to authorize a destination.
2. `AdminAccessGuard` refreshes a missing session and fails closed on role lookup errors.
3. `AdminSuperSettings` independently checks the current user and exact `super_admin` role before loading management data.
4. `AdminSellerDashboard` independently looks up the authenticated user's seller row. The seller-handover API repeats ownership enforcement server-side.
5. `PaymentPage` and the payment API now both require a tutorial-student record. The payment API verifies the fee from the server-side settings table and activates through the service-role-only RPC.
6. The registration and Google callback workflows have source-level role routing checks. They still require browser testing with controlled accounts for Admin, Super Admin, Instant Seller, tutorial student, logbook-only buyer and new Google user.
7. Database RLS policies and direct-client write privileges remain a separate release gate. This audit did not change policies, schema, function grants or Auth settings. Existing policy-by-policy security review remains in `REACT_MIGRATION_AUDIT.md`.
8. No instructor dashboard or instructor authorization model was found. This remains a product decision.
9. Client-side localStorage flags such as `isSeller`, `isTutorialStudent` and `adminRole` are compatibility/UI state only and must never be used as proof of access.

## Verification status

- [x] Reviewed React route map and admin guard.
- [x] Reviewed login, registration recovery, Google callback and Complete Profile source.
- [x] Reviewed student dashboard/profile/settings/payments/attendance/QR/ID eligibility checks.
- [x] Reviewed seller dashboard and server-side seller handover ownership check.
- [x] Reviewed privileged API role checks for seller creation, admin invitations, announcements, attendance notifications and profile completion.
- [x] Reviewed course-payment verification identity, fee and Paystack validation.
- [x] Corrected course payment eligibility in both the page and API.
- [x] Corrected generic role redirect for logbook-only and unpaid tutorial students.
- [x] Tightened Complete Profile API to require explicit logbook-to-tutorial enrollment intent.
- [ ] GitHub Actions build and Vercel Preview for the final audit commit.
- [ ] Browser E2E tests with safe test accounts for each role.
- [ ] Controlled payment-provider test-mode verification.
- [ ] Confirm database RLS/direct-client write policies before production release.

## Change safety

All source changes in this audit are on `react-migration`. No changes were made to `main`, the production URL, live Supabase schema/RLS/Auth settings, user accounts, payment records, orders, emails or notifications. No Paystack transaction was initiated. Browser execution and live role-session tests were not performed.
