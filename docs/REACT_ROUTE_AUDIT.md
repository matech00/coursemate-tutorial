# CourseMate React Route and Navigation Audit

**Repository:** `matech00/coursemate-tutorial`  
**Audited branch:** `react-migration`  
**Reference branch:** `main`  
**Reference commit:** `f35500c68bdf18313a7a0a068385644149ebd9d9`  
**Audit date:** 27 December 2026

## Scope and result

The original `main` branch contains 35 HTML files outside `node_modules`: 34 application pages and the standalone `test-pdf.html` utility page. All 34 application page paths remain present on `react-migration` and have an explicit React component mapping in `src/App.jsx`. No original application HTML route was found missing from the migration branch.

The migration branch also contains:
- `react.html`: an additional React/Vite entry page; it is not one of the original production routes.
- `student/dashboard-legacy.html`: an additional legacy backup page; it is not one of the original `main` routes and still loads legacy scripts.
- `test-pdf.html`: retained from `main`; it is a standalone legacy/test utility and has no React root or React entry script.

The multi-page Vite configuration discovers HTML entry files recursively. Representative public, student, logbook, admin and seller shells were checked and confirmed to mount `/src/main.jsx`. The standalone PDF test and legacy dashboard backup intentionally do not mount React.

## Original application route map

| Original HTML route | React destination | Access model |
|---|---|---|
| `/index.html` and `/` | `LandingPage` | Public |
| `/login.html` | `AuthPages` | Public sign-in |
| `/register.html` | `AuthPages` | Public registration |
| `/forgot-password.html` | `AuthPages` | Public recovery |
| `/reset-password.html` | `AuthPages` | Password reset session |
| `/complete-profile.html` | `AuthPages` | Google onboarding / explicit logbook-buyer tutorial conversion |
| `/google-success.html` | `AuthPages` | OAuth callback |
| `/admin-redirect.html` | `AdminRedirect` | Authenticated role routing |
| `/payment.html` | `PaymentPage` | Authenticated tutorial payment flow |
| `/student/dashboard.html` | `StudentDashboard` | Paid tutorial student |
| `/student/profile.html` | `StudentProfile` | Paid tutorial student |
| `/student/settings.html` | `StudentSettings` | Paid tutorial student |
| `/student/payments.html` | `StudentPayments` | Paid tutorial student |
| `/student/attendance.html` | `StudentAttendance` | Paid tutorial student |
| `/student/qr.html` | `StudentQR` | Paid tutorial student |
| `/student/id-card.html` | `StudentIDCard` | Paid tutorial student |
| `/student/logbook/shop.html` | `StudentLogbookShop` | Public shop / guest browsing |
| `/student/logbook/cart.html` | `StudentLogbookCart` | Guest or signed-in buyer |
| `/student/logbook/checkout.html` | `StudentLogbookCheckout` | Guest or signed-in buyer |
| `/student/logbook/confirmation.html` | `StudentLogbookConfirmation` | Order confirmation context |
| `/student/logbook/my-orders.html` | `StudentLogbookMyOrders` | Order number + checkout email lookup |
| `/student/logbook/quick-buy.html` | `StudentLogbookQuickBuy` | Instant seller purchase flow |
| `/student/logbook/receipt.html` | `StudentLogbookReceipt` | Instant/logbook receipt context |
| `/admin/dashboard.html` | `AdminDashboard` | Admin or Super Admin guard |
| `/admin/students.html` | `AdminStudents` | Admin or Super Admin guard |
| `/admin/payments.html` | `AdminPayments` | Admin or Super Admin guard |
| `/admin/attendance.html` | `AdminAttendance` | Admin or Super Admin guard |
| `/admin/analytics.html` | `AdminAnalytics` | Admin or Super Admin guard |
| `/admin/announcements.html` | `AdminAnnouncements` | Admin or Super Admin guard |
| `/admin/settings.html` | `AdminSettings` | Admin or Super Admin guard |
| `/admin/super-settings.html` | `AdminSuperSettings` | Super Admin only |
| `/admin/flyer.html` | `AdminFlyer` | Admin or Super Admin guard |
| `/admin/print-orders.html` | `AdminPrintOrders` | Admin or Super Admin; destructive delete remains Super Admin-only |
| `/admin/seller-dashboard.html` | `AdminSellerDashboard` | Seller account check in component |

## Navigation checks and correction

### Fixed: Print Queue visibility from Payments

The original `main` version of `admin/payments.html` showed the Logbook Print Queue link to ordinary admins as well as Super Admins. The React `AdminPayments` component incorrectly placed both the Print Queue and Super Admin links inside a Super Admin-only condition.

Corrected on `react-migration`:
- Logbook Print Queue is now visible to both Admin and Super Admin.
- Super Admin settings remains visible only to Super Admin.
- The print queue's own authorization and Super Admin-only delete restriction are unchanged.

Commit: `ade6c2c0571fee57acd384068ace91b56a9141d9` — `Restore admin print queue navigation parity`.

### Shared navigation destinations

Source-level inspection confirmed:
- Student dashboard/profile/settings/payments/attendance/QR/ID-card navigation uses paths relative to the `/student/` directory and maps to existing original pages.
- Admin navigation uses paths relative to `/admin/` and maps to existing admin pages.
- Logbook shop/cart/checkout/order/receipt navigation uses paths relative to `/student/logbook/` and maps to existing logbook pages.
- Root-level links from logbook pages correctly use `../../index.html`, `../../login.html` and `../../register.html`.
- Print Queue links use the explicit `/admin/print-orders.html` path.

## Access-control findings

- `AdminAccessGuard` wraps the standard admin routes. Super Admin settings additionally requires `requiredRole="super_admin"`.
- The seller dashboard is not wrapped in the standard admin guard, but `AdminSellerDashboard` performs its own authenticated seller-account check. `AdminRedirect` and the Google callback now route Instant Sellers to that destination.
- Student pages perform their own session, student-record, tutorial-student and payment-status checks. These checks are implemented per page rather than through one shared router-level student guard.
- Logbook shop/cart/checkout and order lookup intentionally support guests; these are not tutorial-student-only pages. Order lookup requires the order number and checkout email.
- The instructor role has no dedicated original HTML page or React route in the audited route inventory. Do not route instructors to an invented destination. Instructor access remains an unresolved product requirement if the role is intended to have a separate dashboard.

## Remaining route-level observations

1. `src/App.jsx` currently returns `LandingPage` for any path that does not match a listed route. This includes unknown URLs and the additional `react.html` entry. That fallback can conceal a broken navigation destination by showing the homepage instead of a clear not-found result. It has not been changed in this parity pass.
2. `test-pdf.html` is a standalone legacy utility page, not a React route. It remains in the repository and is not part of the 34-page application route map.
3. `student/dashboard-legacy.html` is a separate legacy backup added on the migration branch. It is not an original production route and remains outside the React route map.
4. The route and link review is source-level. It does not prove that every page renders or that every link works in a real browser session.

## Verification status

- Original application route inventory compared with both Git trees.
- All 34 original application route paths explicitly mapped in `src/App.jsx`.
- Representative React HTML shells checked for the root mount and `/src/main.jsx` entry.
- Student, admin and logbook navigation destinations inspected in React source.
- Print Queue navigation parity correction committed to `react-migration`.
- No changes made to `main`, production deployment, Supabase schema/policies, accounts, orders, emails or payments.
- Browser end-to-end testing, mobile navigation testing and live role-session verification remain outstanding.
