# CourseMate React Migration — Audit & Controlled Work Plan

**Branch:** `react-migration`  
**Latest reviewed branch head:** `08a22d9bbd682e061b6b43aa35044f408c6996d0`  
**Production branch:** `main` (must remain untouched)  
**Production URL:** https://coursemate-tutorial.vercel.app/

## Current migration snapshot — 27 December 2026

This snapshot supersedes older status notes below wherever they conflict. Older entries remain as historical implementation records.

- The React route map and page implementations cover the main public/authentication, tutorial-student, logbook, admin, super-admin, and Instant Seller areas. The remaining work is feature parity, workflow validation, and regression correction—not a fresh start.
- The homepage parity deep check confirms the rendered section order and primary image assets match the legacy homepage. The FAQ's initial state was corrected so all answers start collapsed, matching the original.
- The latest reviewed React branch head has a successful GitHub Actions build. This verifies compilation/build only; it does not certify browser workflows.
- The latest Vercel deployment for `react-migration` is READY at https://coursemate-tutorial-5r29o41fo-matechs-projects-fd059a04.vercel.app (commit `08a22d9`). This is a preview deployment, not production.
- Current branch comparison: `react-migration` is 367 commits ahead of `main`, with 0 commits behind. No migration changes have been merged to `main`.
- A targeted historical review of the removed `coursemate-backend/.env` path found only `SUPABASE_URL` and `SUPABASE_ANON_KEY` variable names in its sole recorded commit; it did not contain a service-role key by variable name. This is not a complete repository-history secret scan. Continue checking other historical files and credential exposure without printing values.
- Full browser-based regression testing remains outstanding: authentication, role redirects, payments in test mode, logbook purchase/receipt, attendance/QR, admin workflows, responsive layouts, and accessibility. The homepage is not yet visually/browser certified.
- Security review items remain open where noted below, including guest API abuse protection, RLS policy review, and identifying external callers of legacy attendance Edge Functions before any retirement or configuration change.

Keep `main` and the production URL untouched until the owner explicitly approves cutover.

## Migration rules

- Keep all migration work on `react-migration`.
- Preserve the current production application, its URLs, navigation, design, user journeys, and backend contracts until the React replacement is complete and approved.
- Do not merge, deploy to production, or change the production URL without the owner's explicit approval.
- Do not change database schemas or existing records without explicit approval.
- Do not initiate real payments, send real emails, or perform destructive actions during tests.
- Migrate in small, reviewable batches. Build and verify each batch before starting the next.
- A successful Vite build is not proof that a workflow works end-to-end.

## Baseline verification

- [x] Confirmed both `main` and `react-migration` branches exist.
- [x] Confirmed the React branch head is `8d2d3d4b4ffe9b0e1fc03557e0fe60dbff744bc4`.
- [x] Confirmed latest GitHub Actions build for that commit completed successfully (run `51971844552`).
- [x] Confirmed React/Vite dependencies and multi-page build configuration.
- [ ] Run full end-to-end workflow tests (not yet completed).
- [ ] Verify every page against the existing production behaviour.
- [ ] Verify responsive layouts and visual consistency across all screens.

## Initial application inventory

### Public and authentication
- Landing page: `/`
- Login: `/login.html`
- Registration: `/register.html`
- Forgot password: `/forgot-password.html`
- Reset password: `/reset-password.html`
- Google OAuth return: `/google-success.html`
- Complete profile: `/complete-profile.html`
- Payment/enrolment: `/payment.html`
- Admin redirect: `/admin-redirect.html`

### Tutorial student
- Dashboard: `/student/dashboard.html`
- Profile: `/student/profile.html`
- Attendance: `/student/attendance.html`
- Settings: `/student/settings.html`
- Payments: `/student/payments.html`
- QR code: `/student/qr.html`
- ID card: `/student/id-card.html`

### Logbook buyer
- Shop: `/student/logbook/shop.html`
- Cart: `/student/logbook/cart.html`
- Checkout: `/student/logbook/checkout.html`
- Confirmation: `/student/logbook/confirmation.html`
- My orders: `/student/logbook/my-orders.html`
- Quick Buy: `/student/logbook/quick-buy.html`
- Receipt: `/student/logbook/receipt.html`

### Admin and Instant Seller
- Admin dashboard: `/admin/dashboard.html`
- Students: `/admin/students.html`
- Payments: `/admin/payments.html`
- Attendance: `/admin/attendance.html`
- Analytics/progress: `/admin/analytics.html`
- Announcements: `/admin/announcements.html`
- Flyer: `/admin/flyer.html`
- Print orders (super-admin): `/admin/print-orders.html`
- Admin settings: `/admin/settings.html`
- Super-admin settings: `/admin/super-settings.html`
- Instant Seller dashboard: `/admin/seller-dashboard.html`

Other HTML files include legacy/test/alternate entry files such as `react.html`, `student/dashboard-legacy.html`, and `test-pdf.html`; these need an explicit keep/retire decision after checking references and behaviour.

## Important audit findings

1. The current route map registers the main public, student, logbook, admin, and seller pages in `src/App.jsx`.
2. The current app is mounted inside `BrowserRouter`, but `src/App.jsx` currently selects pages using `window.location.pathname` rather than React Router route definitions. Existing `.html` URLs must remain valid during any routing refactor.
3. The source audit found 21 route components using `dangerouslySetInnerHTML`; many also use direct `innerHTML` writes and document-level DOM queries/handlers. Several admin screens are compressed into very long source lines. These components compile, but they are not yet fully idiomatic, state-driven React implementations. Their event wiring, cleanup, loading/error states, and behaviour need careful functional verification and gradual refactoring.
4. The payment page, student dashboard/profile/settings, multiple logbook screens, and most admin screens need special attention because of their legacy-markup/imperative-DOM patterns.
5. Sampled multi-page HTML entry files correctly mount the React root, but `payment.html`, `admin/dashboard.html`, and `admin/super-settings.html` also still load legacy JavaScript/Supabase scripts. These must be checked for duplicate auth/session handlers and side effects before removal; retain required third-party scripts (for example, the Paystack checkout library) when the React page still depends on them.
6. The Vite config currently discovers every HTML file as a build entry, including alternate/test/legacy files. Confirm the intended production entry set and verify each emitted page rather than assuming every HTML entry is a supported user route.
7. The legacy scripts are not yet safe to remove globally: the admin dashboard, students, payments, attendance, analytics, announcements, print orders, seller dashboard, super-admin settings, and admin settings components reference legacy globals such as `window.supabaseClient`, `window.supabase`, `window.auth`, and/or `window.toast`. The flyer component is the exception in this sample. Most of these pages also perform many direct DOM queries and inject legacy HTML. Multiple admin HTML entries load `js/auth.js` and/or `js/app.js`. Replace these dependencies with explicit shared React-side services in small admin batches before retiring old scripts.
8. The role model must continue to distinguish tutorial students, logbook buyers, admins, super admins, and Instant Sellers. An Instructor permission/workflow was not identified in the reviewed React route map; do not invent or add a database role without approval.
9. The repository tree contains a tracked `coursemate-backend/.env` path and a large tracked `coursemate-backend/node_modules/` tree. The environment file was deliberately not opened. Confirm whether it contains live credentials; if it does, rotate affected credentials and plan a safe history-aware cleanup. A `.gitignore` entry does not remove a file already tracked by Git. Do not print or copy secret values into this document.
10. Existing backend/API files remain part of the application contract. Avoid schema changes and test payment/email flows only with safe mocks or non-delivering test modes.

## Controlled migration batches

### Batch 0 — Baseline and inventory
- [x] Record branch, commit, routes, API surface, and latest CI status.
- [ ] Compare every production HTML page and legacy script against its React counterpart.
- [ ] Build a feature-by-feature acceptance checklist from the legacy implementation.
- [ ] Record role permissions and redirects for each route.
- [ ] Identify files/routes that are obsolete versus still used.

### Batch 1 — Application foundation
- [x] Introduce a shared Supabase client and connect authentication, admin route guard, student dashboard, profile, attendance, settings, payments, QR, ID card, and logbook shop to it.
- [x] Confirm CI build passes for the authentication/admin-guard/student-attendance/student-settings/student-dashboard/student-profile integration commits.
- [x] Correct a malformed anon-key fallback in the shared client by matching the existing public key in the legacy auth configuration and validating its JWT payload; never expose or log key values.
- [ ] Consolidate the remaining page-specific Supabase clients only after checking their configuration and runtime needs.
- [ ] Confirm every required URL serves the correct React entry and no legacy page unexpectedly bypasses the React app.
- [x] Establish shared Supabase client/configuration without exposing secrets.
- [ ] Establish shared loading, error, notification, and access-control patterns.
- [x] Record admin legacy-global dependencies and identify the first admin migration group; do not remove old scripts until the group is verified.
- [ ] Confirm route fallback and refresh behaviour for all existing `.html` URLs.

### Batch 2 — Authentication and account lifecycle
- [ ] Normal email/password registration and login.
- [ ] Google OAuth and Google-only profile completion.
- [ ] Forgot/reset password.
- [ ] Session refresh, sign-out, and redirect preservation.
- [ ] Distinguish tutorial student, logbook-only buyer, admin, super admin, and Instant Seller.

### Batch 3 — Tutorial student experience
- [x] Dashboard and metrics (source-level guard present).
- [x] Profile and profile completion (source-level guard present).
- [x] Attendance (source-level guard present).
- [x] Payment history (tutorial-student eligibility check added).
- [x] QR code and ID card (tutorial and paid/active access checks added).
- [x] Settings and notifications (source-level guard present).
- [x] Apply tutorial-student eligibility checks to dashboard, profile, attendance, settings, QR, and ID-card routes; payment history remains available to tutorial students while unpaid users are redirected to enrolment only from gated features.
- [ ] Verify role redirects and payment access with safe test accounts; do not use live customer records.

### Batch 4 — Logbook buyer experience
- [ ] Shop/catalogue and product selection.
- [ ] Cart persistence and totals.
- [ ] Checkout and order creation.
- [ ] Payment verification and idempotent confirmation.
- [ ] My Orders, Quick Buy, receipt, and order lookup.
- [ ] Keep guest buyers supported; a buyer may later enrol as a tutorial student.

### Batch 5 — Admin and Instant Seller experience
- [ ] Admin dashboard and shared navigation.
- [ ] Student management.
- [ ] Payment management.
- [ ] Attendance management.
- [x] Analytics/progress — rewritten as a state-driven React screen; student attendance rows are fetched in one range query and grouped client-side.
- [ ] Announcements and notifications.
- [ ] Flyer generation.
- [ ] Print orders (super-admin only).
- [ ] Admin settings and super-admin settings.
- [ ] Instant Seller dashboard and seller handover.
- [ ] Confirm server-side authorization/RLS remains the security boundary.

### Batch 6 — Quality and release readiness
- [ ] Functional regression tests for all routes and role combinations.
- [ ] Payment tests using safe test-mode/mocks only.
- [ ] Email tests that do not deliver to real recipients.
- [ ] Mobile/tablet/desktop visual consistency review.
- [ ] Accessibility, form validation, empty/error/loading states.
- [ ] Build and lint/type checks where available; add automated tests for critical flows.
- [ ] Security review of API authorization, public endpoints, and tracked files.
- [ ] Owner review and explicit approval before any merge or production deployment.

## Working method

For each batch: inspect the legacy behaviour, implement a limited related set of changes, run the build, inspect the diff, test the affected flows safely, fix discovered issues, and only then mark the batch complete. Keep a short record of commits, checks, known gaps, and next tasks here.


## Admin batch — shared client integration (in progress)

- [x] Admin Dashboard now imports the shared `src/lib/supabase.js` client instead of creating/falling back to a separate Supabase client; the shared instance is deliberately bridged into its injected classic-script runtime before execution.
- [x] Admin Student Management now imports the same shared client; its injected runtime receives that instance through a temporary `window.courseMateSupabase` bridge and no longer creates or writes a duplicate client.
- [x] Both screens now resolve the signed-in user through the bridged shared client’s `auth.getUser()` rather than the legacy `window.auth.getCurrentUser()` helper.
- [x] Logout and admin-role/notification/data queries in these two screens use the shared Supabase session/client. The bridge is set before each injected runtime executes and removed on component cleanup.
- [ ] Replace their injected runtime scripts, inline HTML event handlers, and direct DOM mutations with React state and event handlers.
- [ ] Verify admin dashboard metrics, super-admin-only revenue visibility, notification actions, student search/filter/detail modal, CSV export, and mobile navigation with safe test accounts.
- [ ] Remove legacy auth scripts from these HTML entries only after every dependent screen has been migrated and verified.

**Batch note:** This is a client/auth dependency reduction, not a completed React rewrite. Existing markup and imperative page behaviour are intentionally preserved in this step. No database, production branch, or deployment changes.


**Build correction note:** The first admin-client commits exposed a build error in the dashboard's escaped legacy script string. The runtime was corrected so its script text remains properly escaped and both injected runtimes consistently use the temporary shared-client bridge (rather than referring to the React module's lexical import). The subsequent CI runs are the verification gate; do not treat this admin batch as build-verified until they complete successfully.


### Admin runtime follow-up — shared-client reference correction

- [x] Corrected the Student Management role lookup to use the runtime's declared `supabaseClient` reference. The prior injected-script code referenced the React module import name `supabase` directly, which is not available as a global lexical binding inside the dynamically appended classic script; that could make the role lookup fail and hide the Super Admin navigation link.
- [ ] Verify the role-based navigation and remaining Student Management workflows in a browser with safe admin/test accounts.
- [ ] Continue replacing the legacy injected runtime with React state and event handlers; this fix does not complete that rewrite.

**Commit:** `d716a3212205f92ccbb16203601e96cb0eafb102` on `react-migration`.


### Admin Student Management — React state migration (in progress)

- [x] Replaced the Student Management page's injected classic-script runtime and `dangerouslySetInnerHTML` page markup with a React-rendered screen.
- [x] Moved student loading, text search, payment-status filtering, result counts, notification display/read state, student detail modal, recent attendance, responsive sidebar state, theme toggle, and CSV export into React state and event handlers.
- [x] Kept the existing Supabase tables, selected student/attendance fields, route links, CSS class names, and payment-status labels; no schema or backend changes.
- [x] CSV export now quotes/escapes cell values so commas, quotes, and line breaks in student data do not corrupt exported columns.
- [ ] Build/CI verification for commit `bd0757230a8da684f181726aec134132ebe01345`.
- [ ] Browser verification with safe admin/test accounts for authorization, student list, filters, detail modal, attendance, notifications, CSV output, and mobile layout.
- [ ] Review visual parity and keyboard/accessibility behaviour before marking the screen complete.

**Status:** The imperative runtime has been removed from this screen, but functional/browser verification is still outstanding. Do not mark the Student Management migration complete until those checks pass.


### Admin progress analytics — React migration

- [x] Replaced the injected HTML/classic-script runtime and direct DOM mutation with React-rendered components and state.
- [x] Preserved the existing CourseMate green theme, dark-mode preference, responsive sidebar, admin navigation, notifications, progress metrics, 30-day attendance calculation, performance donut cards, payment-status labels, and top-12 display.
- [x] Reused the shared Supabase client; retained existing tables and fields with no database changes.
- [x] Reduced the previous per-student attendance request loop to one date-range attendance query plus the daily count query.
- [ ] Verify visual and data behaviour in a browser using a safe admin account.
- [x] CI build passed for commit `5698754978f1bf59607ea29e929ea35f4e9d0aad`.

**Commit:** `5698754978f1bf59607ea29e929ea35f4e9d0aad` on `react-migration`. No changes to `main` or production deployment.


### Admin Dashboard — React state migration

- [x] Replaced injected markup, dynamically appended classic script, global Supabase bridge, and direct DOM updates with React-rendered components and state.
- [x] Preserved admin authentication/role lookup, navigation, mobile sidebar, theme preference, notifications and mark-as-read action, dashboard refresh, summary metrics, recent attendance activity, and session status.
- [x] Preserved the existing super-admin-only tutorial/logbook revenue visibility and normal-admin best-student summary.
- [x] Preserved the top-five attendance ranking for both admin roles; ranking now uses a single 30-day attendance query rather than one query per student.
- [x] Kept existing Supabase tables, payment-status revenue assumptions, route links, and schema unchanged.
- [ ] Confirm CI and browser-level parity on the final dashboard commit.
- [ ] Verify role visibility, dashboard metrics, revenue totals, notification actions and mobile layout with safe test accounts.

**Dashboard commits:** `41509a4d016bdcd3762958ba394196a86a7950d0` and role-visibility correction `877debf7bcab3181b04b8baad8003bd2ae3a463e`, on `react-migration`.


### Admin Dashboard — build correction and next batch inspection

- [x] Fixed the malformed dashboard query-array closing bracket that caused the CI build failure on commit `877debf7bcab3181b04b8baad8003bd2ae3a463e`.
- [ ] Re-run and confirm CI for correction commit `d892a0fd6b2405b0e29c64a0a295ff19bc809d79`; it was still running when this note was added.
- [ ] Migrate Admin Payments from injected markup/classic-script runtime to React state and event handlers.
- [ ] Migrate Admin Attendance from injected markup/classic-script runtime to React state and event handlers.
- [ ] Migrate Admin Announcements from injected markup/classic-script runtime to React state and event handlers.
- [ ] Preserve existing Supabase tables/fields, admin permissions, API contract for announcements, CSV export, session controls, filters, notification actions, and page routes. Do not send real announcement emails or alter live records during tests.
- [ ] Verify all three screens with safe test accounts and build CI before marking this batch complete.

**Current scope note:** Payments, Attendance and Announcements were inspected and confirmed to still contain injected HTML, dynamically appended classic scripts, and direct DOM mutations. They are not yet React-migrated. This inspection makes no changes to their behaviour or backend.


### Admin Payments, Attendance and Announcements — React implementation (verification pending)

- [x] Payments: replaced injected HTML and the dynamically appended script with React-rendered records, payment-status filtering, summary counts, update modal, Supabase status update, and CSV export.
- [x] Attendance: replaced injected HTML and imperative runtime with React state for today's records, session controls, test mode, student lookup/manual check-in, payment/grace-period status calculation, confirmation modal, and optional HTML5 QR scanner integration.
- [x] Announcements: replaced injected HTML and event listeners with React form state, announcement history, expiry labels, reload, and the existing authenticated `/api/send-announcement` request contract.
- [x] All three screens use the shared `src/lib/supabase.js` client and the existing tables/columns; no schema changes.
- [ ] CI/build verification for the Payments and Attendance commits is still queued; the Announcements commit was pushed immediately after them and its workflow run is not yet listed in the latest Actions response.
- [ ] Browser verification remains outstanding for filters, payment update, CSV contents, attendance session lifecycle, QR camera permission/scan, notification delivery, and announcement API response handling.
- [ ] Attendance session-close finalization and its notification/email-log side effects must be compared against the legacy implementation before the page is marked complete. Do not test by sending real notifications.
- [ ] Confirm shared admin navigation/role visibility, responsive layout, and theme parity in browser.
- [ ] Recheck that announcement sending is only triggered by an explicit admin form submission; no real emails have been sent during migration.

**Commits:** Payments `4d2f92e9c1b127db1d66df8a9d748f4523796bcc`; Attendance `517559f746842be3dedd16bc97dc172bfa513d1f`; Announcements `9dc624350390fb5dbbb9dfc9d0540d9901883a40`, all on `react-migration`.


**Attendance finalization follow-up:** Restored the legacy end-session sequence in React: calculate the summary using active paid/monthly students, call the existing authenticated `/api/send-notifications` endpoint on an explicit admin end-session action, insert the `email_logs` admin lock record, and refresh attendance. No notification endpoint was called during development. Follow-up commit: `f382d18f7b9d9a34cb0bcf393de0dde2fe7e4d93`; its CI run is pending. Browser-level verification and a safe non-delivery test remain outstanding.


### Admin Settings and Flyer — React state migration (CI verification pending)

- [x] Admin Settings now renders through React rather than injected page markup and a dynamically appended classic-script runtime.
- [x] Reused the shared Supabase client for current-user lookup, admin role, departments, programs, fee display, class schedule, profile updates, password updates, and notifications.
- [x] Preserved the existing tables and fields: `admins`, `departments`, `programs`, `settings`, and `notifications`. Department/program creation remains add-only; fee structure remains view-only for regular admins; schedule remains editable.
- [x] Preserved super-admin navigation visibility, notification read action, theme preference, responsive sidebar, reload, and sign-out.
- [x] Flyer now renders as React JSX and retains the existing QR destination, brand content, phone/email footer, PDF filename, html2canvas capture settings, and jsPDF export.
- [ ] GitHub build checks for Admin Settings and Flyer are running; verify their exact commits before marking build complete.
- [ ] Browser verification remains outstanding for admin role/navigation, department/program creation, schedule persistence, profile/password update, notification read state, responsive layout, flyer rendering, QR scan target, and PDF export.
- [ ] Verify the PDF libraries load on the existing flyer entry and handle image/CORS failures gracefully.

**Commits:** Admin Settings `52377bd4d1846aca69258d3529bf5473a42b1b7f`; Flyer `c119689d46eea9875cbba943cf42bb5d27df46d7`, on `react-migration`. No production merge, production deployment, database schema change, real payment, or email action was performed.


### Admin Print Orders — React state migration (browser verification pending)

- [x] Replaced injected page markup and the dynamically appended imperative runtime with React-rendered queue, tabs, search, confirmation dialogs, pickup verification, seller performance summaries, and refresh state.
- [x] Preserved existing logbook_orders status queries and transitions for normal orders (accepted, processing, ready, picked_up) and instant sales (paid_instant, collected), plus seller lookup from sellers.
- [x] Preserved the matric-number check before confirming pickup and the explicit typed DELETE confirmation for Super Admin order deletion. Route-level Super Admin guard remains in src/App.jsx.
- [x] Extracted the existing PHY191, CIT104, IFT191/CIT191, BIO191/BIO107, and MTH101 PDF layouts into src/lib/logbookPdf.js; loaded the existing PDF-Lib browser dependency in the React app entry.
- [x] Retained the explicit Print & Notify action, order metadata update, and authenticated /api/send-email pickup notification request. No order was printed, changed, deleted, or emailed during migration.
- [ ] Verify PDF generation and browser popup/print behaviour for every course template, logo loading, multiple-course orders, and reprint.
- [ ] Browser-test each order tab, search, seller performance totals, status transitions, matric verification, typed deletion guard, and responsive layout with safe test data.
- [ ] Confirm pickup email delivery only in an explicitly approved controlled test; no real email was sent during migration.

Commits: PDF template extraction 9c9a87530e483186db07976af879b28401a87918; React Print Orders 4e6e5807c0e68dad02e99502b00cfb996496d374; PDF-Lib entry dependency 64a1d2c55b53995e36ca58ff3e56c011d5328222, all on react-migration.


### Super Admin Settings — React state migration (browser verification pending)

- [x] Replaced the injected markup and imperative page runtime with React-rendered management sections and state-driven forms.
- [x] Preserved existing departments, programs, settings, admins, sellers, notifications, attendance, feedback, and logbook_orders table contracts.
- [x] Preserved department/program management, fee and class-schedule upserts, admin invitation through /api/invite-admin, seller create/update through /api/create-seller and sellers table, seller removal, admin profile/password updates, notifications, theme, reload, and sign-out.
- [x] Preserved all six maintenance operations behind a dedicated confirmation dialog; no maintenance operation was executed during migration.
- [ ] Browser-test admin invitation and seller creation only in an approved test setup; no invitations or seller accounts were created during migration.
- [ ] Verify department/program CRUD, settings persistence, admin/seller editing, notification display, profile update, mobile sidebar, and each maintenance confirmation without executing destructive operations.

Commit: Super Admin Settings React migration 6f49ef4ae04a3835a60099d7854d353d63be1a23, followed by the program selector correction, on react-migration.


### Instant Seller Dashboard — React state migration (browser verification pending)

- [x] Replaced injected markup, dynamically appended imperative script, and inline global handlers with React-rendered sales table, statistics, confirmation modal, and state-driven refresh/toasts.
- [x] Preserved seller authentication through Supabase, seller identity lookup from sellers by authenticated user_id, and order filtering by referrer_code for paid_instant and collected statuses.
- [x] Preserved sales count, total amount, handed-over count, pending count, buyer/order/course details, and the existing authenticated POST to /api/seller-handover.
- [x] Preserved sign-out and legacy seller/student/admin local-session cleanup.
- [ ] Browser-test seller authentication, empty and populated sales views, totals, responsive table, and handover against safe test data. No handover request was sent during migration.

Commit: b2bb7dae96736268e9890c247c5432c24a29cf9e on react-migration.


### Student Dashboard — React state migration (browser verification pending)

- [x] Replaced legacy HTML-string injection, DOM mutation, global window handlers, and manually-created notification nodes with React JSX and state.
- [x] Preserved tutorial-student and payment access redirects, existing student and attendance queries, payment banner/status, student ID display, attendance percentage/counts/streak, theme preference, responsive sidebar, notifications, mark-as-read, and logout cleanup.
- [x] Kept the existing `students`, `attendance`, and `notifications` table contracts and the current dashboard route.
- [ ] Browser-test tutorial-student/payment redirects, notification interactions, attendance calculations (including date-boundary streaks), mobile layout, and theme persistence.

Commit: 0955dd330438d3653ff7c3d029538ae241f68c17, followed by the legacy verification-badge parity correction, on react-migration.


### Student Profile and Student Settings — React state migration (build/browser verification pending)

- [x] Student Profile now renders through JSX and React state; removed injected HTML, direct DOM mutation, and global window handlers.
- [x] Preserved authenticated student lookup, tutorial-student/payment access redirects, student identity/contact/program details, payment-status badge, avatar display, attendance percentage/count, theme preference, responsive sidebar, and logout.
- [x] Student Settings now renders through JSX and React state; removed injected HTML and imperative event listeners.
- [x] Preserved department/program lookups and dependent program selection, edit/cancel/save behaviour, existing student fields and update contract, payment-status labels, avatar compression (400px maximum, JPEG), 2MB upload limit, storage bucket/path and avatar_url update, modal feedback, theme, mobile navigation, and logout.
- [x] Kept existing Supabase tables and storage bucket; no database schema changes.
- [ ] Confirm CI build for Student Profile commit `b3ead645b11710359bca9d0b9fe618aa610e8cb7` and Student Settings commit `f2823e00e4e1595c95879881b7f7467c2186edde`.
- [ ] Browser-test redirects, profile data and attendance summary, department/program editing, save/cancel, avatar upload and fallback, modal feedback, theme persistence, and mobile navigation with safe test accounts. Do not upload test photos to real student accounts.
- [ ] Review responsive and keyboard/accessibility parity before marking both screens complete.

Commits: Student Profile `b3ead645b11710359bca9d0b9fe618aa610e8cb7`; Student Settings `f2823e00e4e1595c95879881b7f7467c2186edde`, both on `react-migration`. No production deployment, merge, payment, email, or schema change was performed.


### Student Payments — React state migration (CI/browser verification pending)

- [x] Replaced imperative DOM/class manipulation and global `window.toggleSidebar`, `window.toggleTheme`, and `window.handleLogout` handlers with React state and component callbacks.
- [x] Preserved authenticated tutorial-student lookup, logbook-buyer routing, dynamic `full_fee`/`monthly_fee` settings, payment-history query and descending date order, current plan/status and expiry countdown, both payment plan cards, and responsive navigation/theme.
- [x] Preserved the existing Paystack Inline integration and authenticated `/api/verify-payment` server verification request. Payment activation remains server-authoritative; no client-side payment status mutation was added.
- [x] Kept the existing `students`, `settings`, and `payments` data contracts and existing verification API; no schema or API changes.
- [x] Replaced blocking alert-only verification feedback with an accessible in-page status message; successful verification routes to the existing student dashboard.
- [ ] Verify CI for commit `465fa34876425facf28991e39d972494438729b3`.
- [ ] Browser-test fee loading, payment history, expiry countdown, Paystack modal open/close and server verification using a safe test-mode account/key. Do not initiate a live transaction during migration.
- [ ] Confirm Paystack script availability and responsive payment-history table behaviour in the deployed preview before release.

Commit: `465fa34876425facf28991e39d972494438729b3` on `react-migration`. No live payment, production deployment, merge, or database change was performed.


### Student Attendance and Student QR — React state refactor (CI/browser verification pending)

- [x] Student Attendance now uses React state for responsive navigation and theme; removed global window handlers and imperative sidebar/icon DOM changes.
- [x] Preserved authenticated tutorial-student/payment access checks, attendance query scoped to the student's record, descending session/check-in ordering, summary counts, date formatting, status labels, empty/loading/error states.
- [x] Student QR now uses React state for navigation and theme; removed global window handlers and direct sidebar/theme manipulation.
- [x] Preserved tutorial-student/payment access checks and QR payload as the existing student ID, with the same 160px dimensions and green/white colors. The QR library is isolated to a ref with cleanup.
- [x] No attendance records or student data are modified by either screen.
- [x] Initial CI runs exposed a stylesheet template-literal escaping error in the Attendance file; fixed in follow-up commit `f827ce1acbe2d2c6871b0aa5b99b1d05e644ec30`. The earlier Attendance and QR runs failed on that shared source error. Awaiting fresh CI for the corrected branch head.
- [ ] Browser-test access redirects, attendance counts/sorting/date display, QR generation and cleanup, missing student ID, theme persistence and mobile sidebar. Verify the QRCode library is loaded by the page shell before considering the QR screen complete.

Commits: Attendance `f5fd171aa4341a879cba52688332759f25f4f9df`; QR `5560d7aa141d779309c4e140ffd62face353c2b2`, both on `react-migration`. No production deployment, merge, payment, or database write was performed.


### Student ID Card — React lifecycle refinement (CI/browser verification pending)

- [x] Moved QR-library mounting to a React ref and added deterministic cleanup; removed direct document ID lookup and `innerHTML` manipulation for the QR placeholder.
- [x] Preserved the existing 120px student-ID QR payload, card front/back layout, student access redirects, ID status labels, download via html2canvas, and native file sharing where supported.
- [x] Corrected theme lifecycle so navigating away from the ID card does not unconditionally remove the user's persisted dark theme class.
- [x] Included in the successful fresh branch build `51982137883` after the shared Attendance stylesheet correction.
- [ ] Browser-test QR generation, image download, native share/fallback, avatar CORS rendering, and mobile card layout.

Commit: `2a7a0e9224d7d2fe58031b03b6aede4d54783437` on `react-migration`. No external share or download was triggered during migration.


### Logbook Shop and Cart — React state migration

- [x] Replaced the Shop page's injected HTML, document queries, dynamically-created toast nodes, delegated click handlers, and resize listener with React-rendered JSX and state.
- [x] Preserved the existing `logbooks` catalogue query/order, product descriptions/prices, cart localStorage key (`logbookCart`), duplicate prevention, add/remove behaviour, instant-buy selection in sessionStorage, and existing page URLs.
- [x] Replaced Cart's `innerHTML` rendering and document-level click delegation with JSX/state; preserved cart persistence, item removal, totals, empty state, checkout navigation, and role-sensitive navigation links.
- [x] Kept existing page styles and visual class names; no database/schema/API changes and no orders or payments were initiated.
- [x] GitHub Actions build passed for the combined Shop/Cart branch state in run `51982673325`.
- [ ] Browser verification of catalogue loading, add/remove persistence, instant-buy handoff, cart totals, role navigation, and responsive layout.
- [x] Checkout, Quick Buy, Confirmation, Receipt, and My Orders have since been migrated or reviewed; their browser-level workflow verification remains pending.

**Status:** Shop and Cart are now state-driven React screens. This is not end-to-end purchase-flow verification.


### Logbook Checkout — React state migration (verification pending)

- [x] Replaced document lookups, imperative item/toast DOM construction, injected HTML markup, and form event listeners with React-rendered JSX and controlled form state.
- [x] Preserved required/optional buyer fields, NOU matric-number validation, cart item display and totals, `logbookCart`, normal-order payload fields, existing order-creation and Paystack setup contracts, payment verification endpoint, pending-payment retry storage, and confirmation redirect.
- [x] Kept payment initiation behind explicit form submission; no order was created and no payment was initiated during this migration.
- [x] GitHub Actions build passed for the Checkout migration in run `51982913360`. Browser testing remains outstanding, including Paystack test-mode callback/close/retry paths and form validation.


### Logbook Quick Buy — React state migration (verification pending)

- [x] Replaced injected HTML and imperative DOM queries/listeners with JSX, controlled buyer/seller fields, and React state.
- [x] Preserved selected-book session storage, GET seller lookup contract, instant-order payload, Paystack metadata/reference format, existing `/api/send-email` confirmation contract, receipt storage shape, and pending-payment retry path.
- [x] Kept order creation/payment confirmation behind explicit form submission or retry; no order, payment, or email was triggered during migration.
- [x] GitHub Actions build passed for the Quick Buy stylesheet correction in run `51983024158`. Browser verification remains outstanding for seller loading, selection, Paystack callback/close, retry, and receipt handoff.


### Logbook Confirmation and My Orders — React state migration (verification pending)

- [x] Confirmation: replaced injected HTML, direct DOM queries/mutations, global click handlers, and interval-driven DOM updates with React state and JSX.
- [x] Preserved order lookup payload/endpoint, 30-second status refresh, accepted/processing/ready/picked_up tracker, multi-item rendering, order details, My Orders summary, role-aware navigation, and feedback modal.
- [x] Feedback email remains available only after an explicit user submission; no feedback email was sent during migration.
- [x] My Orders: replaced injected markup and delegated document listeners with controlled order-number/email inputs, React loading/error/success states, and JSX result card.
- [x] Preserved authenticated-by-order-number-and-email lookup endpoint and existing response fields; prefilled email from existing `studentEmail` localStorage key.
- [x] Receipt was already a state-driven React screen: it validates stored instant-purchase receipt context against `/api/lookup-logbook-order`, checks paid/collected status and amount, and only renders verified server order details. No receipt changes were required.
- [x] GitHub Actions build passed for the Confirmation/My Orders migration in run `51983158857`. Browser verification remains outstanding for order polling, status progression, feedback form (safe non-delivery test), order lookup errors, and receipt verification/print.


### Admin Flyer DOM reference cleanup

- [x] Replaced the global `document.getElementById("flyerContent")` lookup with a React `useRef` attached to the flyer container.
- [x] Preserved html2canvas/jsPDF generation, image readiness wait, PDF filename, loading overlay, print styles and flyer destination URL.
- [ ] PDF download and print rendering still require browser verification; no PDF was generated during migration.


### Remaining migration exception identified during screen inventory

- [x] `src/PaymentPage.jsx` legacy markup/runtime exception has been resolved: the page now renders through React JSX/state and uses the shared Supabase client.
- [x] Payment-page conversion completed while retaining the existing Paystack public-key configuration, `/api/verify-payment` contract, and explicit user-initiated payment flow. Browser verification remains pending; no live payment was initiated.
- [ ] Vercel reported a build-rate-limit failure on the migration branch preview. This is separate from GitHub Actions build validation and does not change the production branch or production URL.

### Payment Page — React state migration (browser verification pending)

- [x] Replaced injected legacy HTML, `dangerouslySetInnerHTML`, dynamically appended runtime script, direct DOM updates, and global inline handlers with React JSX, state, and lifecycle cleanup.
- [x] Reused the shared Supabase client for authenticated user lookup, student payment-status lookup, and dynamic `full_fee` / `monthly_fee` settings.
- [x] Preserved unauthenticated login redirect, missing-student registration redirect, already-paid dashboard redirect, fee defaults, full/monthly plan amounts, and payment-page history guard.
- [x] Preserved the existing Paystack setup payload, CMT reference format, NGN amount conversion, plan/user metadata, callback, cancellation feedback, and configured public-key override with the legacy test-key fallback.
- [x] Preserved authenticated `POST /api/verify-payment` server verification and the success Student ID modal/profile redirect. Payment status remains server-authoritative.
- [ ] Browser-test authentication redirects, fee loading/failure, Paystack script availability, modal open/close, callback verification, and success redirect using a safe test account and test-mode credentials only.
- [ ] Confirm the actual configured Paystack key for the payment entry before any controlled test. No payment, order, or email was initiated during this migration.
- [x] GitHub Actions build passed for the authenticated history-guard correction in run `51984115176`. Vercel preview deployment remains paused due to the reported build-rate limit.

Commits: Payment Page React conversion `af5271d55ce79c2192e85ab0893b334a0036f945`; authenticated history-guard correction `5685f9ccbe2077eb912e3078ccc89e4f632886be`, on `react-migration`. No production merge, production deployment, database schema change, or real transaction was performed.


### Admin HTML entry cleanup — React migration batch

- [x] Removed the legacy Supabase CDN bootstrap and legacy `js/auth.js` / `js/app.js` runtime includes from the nine migrated admin HTML entry files (dashboard, students, payments, attendance, analytics, announcements, print orders, settings, and super-settings).
- [x] Confirmed the corresponding React admin components use the shared React-side Supabase client and React access guard rather than the removed legacy globals.
- [x] Retained page-specific third-party dependencies still used by React components: html5-qrcode on Admin Attendance, html2canvas/jsPDF on Flyer, and pdf-lib on Print Orders. Tailwind and Font Awesome assets remain.
- [ ] Verify all nine entry routes load and authenticate correctly in a browser preview; verify QR scanner and PDF features after the legacy scripts are removed.
- [ ] Confirm the GitHub Actions build for the latest cleanup commit before treating this batch as build-verified.

Commits: admin entry cleanup commits are on `react-migration`, latest `4b64257b4d86a3ac7db7241272aad26419990026`. No production branch change, deployment, payment, email, or database modification was performed.


### Logbook entry cleanup — React migration batch

- [x] Removed unused Supabase CDN bootstrap tags from the Quick Buy, Confirmation, My Orders, and Receipt HTML shells after checking that their React components do not access the global Supabase client.
- [x] Kept the shared Supabase client where the React Shop page requires it, and retained Paystack, Tailwind, and page-specific dependencies where the components still rely on them.
- [ ] Verify the four logbook routes load in the browser preview and complete their safe, non-transactional paths.
- [ ] Confirm CI for the latest cleanup commit.

Commits: `2b4441341e573ad906d6fb2cba02dfd44537adbc`, `6ee6f03505e6b8087e430696cd000922161a44e2`, `d64edf0e9ab01451770f084d0cae6f21b97daa39`, `85d5fb09c5d6caf2e7679383182e673696515447`, all on `react-migration`. No production deployment, payment, email, or database write was performed.


### Shared Supabase client consolidation — Admin Redirect

- [x] Replaced the standalone Supabase client configuration in `src/AdminRedirect.jsx` with the shared `src/lib/supabase.js` client used by the rest of the React application.
- [x] Preserved the existing authenticated lookup and redirects for admin, super admin, student, and unregistered users.
- [x] Avoided duplicating client configuration in the route component; no service-role credential or database change introduced.
- [ ] Browser-test the admin redirect for each supported account type in the preview environment.

Commit: `bc0d285e9021c8878818745cdde81b0090308ebf` on `react-migration`. No production deployment or account action was performed.


### Public redirect and payment entry cleanup — React migration batch

- [x] Removed legacy Supabase CDN, `js/auth.js`, and `js/app.js` includes from the React `admin-redirect.html` and `payment.html` shells.
- [x] Retained Paystack Inline on `payment.html`; the React Payment Page uses the shared Supabase client and its existing authenticated verification endpoint.
- [x] Consolidated Admin Redirect onto the shared Supabase client in the previous source change, so these entry shells no longer load a second global client or legacy auth runtime.
- [ ] Browser-test redirect routing and payment page initialization in preview; do not initiate a live transaction.

Commits: `cfd4f884613858effde71ecc57f43b357823c1c6` and `2317cf807b8ca2ed95bbfc0cf2dbf96e8fe48fd4`, on `react-migration`. No production deployment, payment, email, or database write was performed.


### Landing Page — final legacy runtime removal

- [x] Removed the redundant homepage-specific Supabase client creation and `window.supabaseClient` global bridge; the React landing page does not need a second client.
- [x] Replaced direct DOM show/hide mutations for guest and logged-in navigation with React state, preserving the existing `studentEmail` / `adminEmail` login-state rule and the same links.
- [x] Added cross-tab storage and visibility synchronization for the navigation state.
- [x] Retained the existing IntersectionObserver fade-up animation and cleanup.
- [ ] Browser-test desktop/mobile navigation for guest and authenticated states, including returning to the tab after sign-in.
- [ ] Confirm GitHub Actions build for commit `14d612b93a168ecc7fe41baf1ed4dbe323f5ad06`.

Commit: `14d612b93a168ecc7fe41baf1ed4dbe323f5ad06` on `react-migration`. No production deployment, auth action, payment, email, or database write was performed.


### React component source scan — 26 December 2026

- [x] Scanned all 30 current route components in `src/` for `dangerouslySetInnerHTML`, direct `.innerHTML` writes, legacy `window.supabase` / `window.auth` globals, and inline global event handlers.
- [x] No matches were found in the scanned route components after the Landing Page cleanup. Page-specific browser APIs used for legitimate integrations (for example QR scanning, canvas export, print, and IntersectionObserver animations) still require browser verification.
- [x] GitHub Actions build for Landing Page commit `14d612b93a168ecc7fe41baf1ed4dbe323f5ad06` completed successfully (run `51985366655`, run 242).
- [ ] Continue comparing legacy page-specific behaviour and API contracts; a clean source scan does not establish end-to-end parity.


### Root and standalone React entry cleanup

- [x] Removed the unused Supabase CDN global from `index.html` and `react.html`; the landing page no longer creates or depends on a global Supabase client.
- [x] The React application continues to load Supabase through its bundled shared client only where authenticated/data-backed screens require it.
- [ ] Verify root landing-page load and the optional `react.html` entry in the preview.

Commits: `521c4fe2130905ac4c96281a34ed053e598091e9` and `880df39f9f52151cbf22045396fc242745abda78` on `react-migration`.


### Root/standalone entry build verification

- [x] GitHub Actions build passed after removing the unused Supabase CDN from `index.html` and `react.html` (run `51985504576`, run 246; the build includes the landing-page React cleanup).
- [ ] Browser preview verification remains outstanding because Vercel's preview build limit has not cleared.


### Authentication and onboarding parity review — 26 December 2026

- [x] Compared React login, registration, complete-profile, and Google callback flows against the production-branch legacy pages and `js/auth.js`.
- [x] Main login routing order is preserved: administrator, Instant Seller, then student; tutorial students route by payment status and logbook-only buyers route to the shop.
- [x] React registration explicitly writes `is_tutorial_student` for tutorial and logbook-only accounts. The legacy `signUpStudent` helper calculated this flag but omitted it from the student insert payload; React removes that ambiguity without a schema change.
- [x] Google callback and Complete Profile retain the existing `/api/complete-student-profile` request contract and payment/dashboard continuation.
- [ ] Browser-test normal email tutorial registration (payment next, not Complete Profile), logbook-only registration (shop next), and new Google OAuth registration (Complete Profile).
- [ ] Browser-test existing-account paths: logbook buyer enrolling in tutorials, paid tutorial student, pending/expired tutorial student, administrator, and Instant Seller.
- [ ] Review fail-closed handling of Supabase role/profile lookup errors. Keep safer fail-closed behavior unless controlled tests expose a compatibility issue; do not weaken authorization checks to mimic legacy error handling.
- [ ] Confirm unsupported `source` query values. Legacy treats only `source=tutorial` as tutorial enrollment; React treats every value except `source=logbook` as tutorial enrollment. Supported links use `tutorial` and `logbook`.

No credentials were exposed, accounts created, OAuth sign-ins initiated, payments, emails, or database writes performed during this source comparison.


### Registration source normalization

- [x] Normalized unsupported registration `source` query values to the standard tutorial flow; only the explicit `source=logbook` value selects logbook-only registration. This aligns the React form's validation, student flag, and post-registration destination with the two supported registration modes.
- [ ] Confirm GitHub Actions build for AuthPages commit `56f9665e69da6f24392951f827a9de9e56b483df`.
- [ ] Browser-test both supported registration modes after a preview is available. No account was created and no payment was initiated.


### Logbook buyer → tutorial student enrollment transition

- [x] Found a parity/business-rule gap: an existing logbook-only `students` row could be sent through `complete-profile.html?source=tutorial`, but the server API updated contact/program fields without changing `is_tutorial_student`. The account therefore remained a logbook-only buyer after completing the tutorial enrollment form.
- [x] Updated `api/complete-student-profile.js` on `react-migration` to mark the authenticated user's existing student row `is_tutorial_student: true`. When converting a non-tutorial record, it also initializes `payment_status: 'pending'`; an existing tutorial student's current payment status is preserved while completing missing profile details.
- [x] Kept the existing authenticated JWT verification, user-scoped update predicate, API request shape, and database schema unchanged. New Google sign-ups still create tutorial student records with pending payment as before.
- [ ] Browser-test a logbook-only account enrolling in tutorials: complete profile → payment → after verified payment, student dashboard. Also verify an already-paid tutorial student's status is not reset when completing missing profile details.
- [ ] Confirm GitHub Actions build for API commit `61f4939751a8281a960f0be998cf205bde7ea1b9`.

No live account was modified, no database migration was run, and no payment or email was triggered during this source change.

### Initial server API security/parity review

- [x] Compared production and migration API handlers for profile completion, seller creation, admin invitation, logbook order creation/lookup, seller handover, announcement delivery, email delivery, and payment verification.
- [x] Confirmed the admin/seller write endpoints inspected authenticate the supplied Supabase token and check the relevant database role or seller ownership before privileged writes.
- [x] Confirmed the logbook order lookup response on the migration branch returns a reduced set of fields compared with production, avoiding unnecessary exposure of buyer phone, address-like study-centre details and other personal fields on the public order lookup route.
- [ ] Further validate instant-sale Paystack verification against transaction metadata as well as reference, amount, currency and customer email before considering any change; use a controlled Paystack test-mode transaction only after the preview and credentials are confirmed.
- [ ] Review public feedback email abuse controls and request throttling; do not introduce an external rate-limit store or schema change without an approved design.
- [ ] Continue reviewing all API handlers and database RLS policies; source inspection is not a substitute for live authorization tests.


### Logbook Paystack transaction-to-order binding

- [x] Hardened normal logbook payment verification to require Paystack transaction metadata `order_number` to match the pending database order.
- [x] Hardened Instant Seller payment verification to require Paystack transaction metadata `instant_id` and `seller_code` to match the pending order and its assigned seller.
- [x] Both handlers now reject a Paystack reference already recorded against a different logbook order before accepting it, reducing cross-order payment-reference replay risk.
- [x] Preserved existing amount, NGN currency, successful transaction, reference, buyer-email, pending-state, and atomic conditional-update checks. No schema change or real transaction was made.
- [ ] Validate the exact metadata shape returned by Paystack using controlled test-mode payments for both normal checkout and Instant Seller checkout. Do not switch to live keys or run real payments.
- [ ] Confirm GitHub Actions build for payment-hardening commits `f40a65476ed7454face9ccfbf913ea1d2f363a64` and `8ddbb96a797deefa80dc6d77a0af6c2c6c3fd062`.



### Supabase RLS and remaining public-endpoint security review — 26 December 2026

- [x] Inspected the four checked-in SQL migrations, including the Phase 1 RLS proposal and the Phase 2 seller/logbook-order proposal. Both RLS migrations explicitly describe themselves as review-only; they have not been applied by this work. Do not apply them to production or a live database as part of the React migration without a separate reviewed rollout and user approval.
- [x] Confirmed the proposed policies separate public catalogue reads, authenticated student/admin access, seller-owned instant-sale reads, admin order management, and trusted service-role order/payment writes.
- [ ] RLS proposal follow-up: the Phase 1 student update policy permits a student to update their own row broadly, while the trigger currently protects only selected billing/system fields. Before applying, inventory the actual students-table columns and explicitly restrict the self-service update surface (column grants and/or a complete trigger guard). Do not assume the current guard protects every system-managed field.
- [ ] RLS proposal follow-up: inspect the deployed database's existing grants, policies, triggers, scheduled jobs and function privileges against these SQL files. Repository SQL is not proof of live database state.
- [x] Reviewed guest logbook checkout: `api/create-logbook-order.js` recalculates prices from the server-side catalogue, validates selected codes and required normal-order fields, validates instant seller codes against the sellers table, and creates pending orders through the service-role client. The seller directory exposes only name and seller code in the API response.
- [ ] Guest order creation remains an abuse/spam surface because it is intentionally unauthenticated and has no durable rate limit or idempotency key. CORS/origin checks are not authentication or rate limiting. Design a durable rate-limit/abuse-control mechanism before production release; do not add a process-memory limiter that is unreliable on serverless instances.
- [x] Reviewed public order lookup: it requires both order number and matching email and returns a reduced order projection; it does not return buyer phone or study-centre fields.
- [ ] Public feedback email remains directly callable without authentication or durable throttling. Input validation and HTML escaping are present, but they do not prevent mail abuse. Add a durable abuse-control design before production release; no email was sent during this review.
- [ ] Legacy attendance-summary SQL contains a hard-coded Supabase function URL and issues an outbound HTTP request without an authorization header. The corresponding checked-in `send-attendance-notification/index.ts` is empty. Trace whether the SQL routine or trigger is active in the live database and either replace it with an authenticated, maintained delivery path or disable it through an approved database change. Do not invoke it as part of testing.
- [ ] Complete deployed-database authorization tests for anonymous users, students, sellers, admins and super admins, including attempts to read or update another user's records and protected student fields. No live policy, trigger, function, or database data was changed in this review.

No migration was applied, no live database was queried or modified, and no guest order, email, notification, payment or seller/admin account action was executed.


### Print queue role parity correction — 26 December 2026

- [x] Compared the legacy `admin/print-orders.html` with the React route and component. Legacy administrators could use the print queue; only the Delete action was restricted to Super Admin.
- [x] Corrected `src/App.jsx` so the print queue route accepts both Admin and Super Admin through the shared admin guard.
- [x] Corrected `src/AdminPrintOrders.jsx` to allow both roles to load and manage the queue while rendering the permanent Delete action only for Super Admin.
- [x] This aligns with the proposed Phase 2 RLS policy, which allows admins to read/manage orders and reserves order deletion for Super Admin.
- [ ] Verify both roles in browser preview: Admin can process/print/confirm pickup but sees no Delete action; Super Admin can also delete after explicit confirmation.
- [ ] Confirm GitHub Actions build for route/component commits `4fff8ac8b004dd57b3d5db94590fc5ee00749453` and `2eb0bbfc374e616a68cf4cfc51d72f9b3d20f566`.

No order was changed, printed, emailed, or deleted during this correction.


### Admin route and server-side authorization pass — 26 December 2026

- [x] GitHub Actions run 258 passed for route correction commit `4fff8ac8b004dd57b3d5db94590fc5ee00749453`.
- [x] GitHub Actions run 259 passed for print-queue role correction commit `2eb0bbfc374e616a68cf4cfc51d72f9b3d20f566`.
- [x] Reviewed the React route table: all current admin management routes are wrapped by `AdminAccessGuard`; Super Admin Settings additionally requires `super_admin`; the seller dashboard performs its own authenticated seller ownership check.
- [x] Reviewed `AdminAccessGuard`: it validates the Supabase user, looks up the server-side `admins.role`, permits Admin/Super Admin for ordinary admin routes, and fails closed on lookup errors.
- [x] Reviewed core server endpoints: course payment verification derives the account from a verified bearer token and scopes the student row by that user; notification and announcement endpoints verify Admin/Super Admin; seller handover verifies seller identity and scopes the order to that seller's code; seller creation and admin invitation are Super Admin-only.
- [x] Reviewed profile completion: it verifies the user's bearer token and updates only the student row matching the authenticated user ID.
- [ ] Continue validating every client-side admin action against its server-side RLS/API enforcement; a React route guard is not a substitute for database authorization.
- [ ] Confirm whether all role-sensitive fields in the database are protected against direct client updates, particularly student payment status, role assignments, seller codes and order state.
- [ ] Confirm the deployed `activate_course_payment` function's privileges, input validation, uniqueness constraints and transactional behavior against the checked-in SQL and live database configuration.
- [ ] Browser-test Admin and Super Admin permissions on every admin route, including direct URL access, expired sessions and users whose admin lookup fails.

No live database state was queried or modified. No account, invitation, seller, payment, notification or email action was performed.


### Live Supabase authorization cross-check — 27 December 2026

- [x] Connected to the active `coursemate-tutorial` Supabase project using read-only inspection. No application data was queried; this pass inspected schema metadata, policies, grants, triggers and function definitions/privileges only.
- [x] Confirmed RLS is enabled on the inspected public tables, including students, admins, sellers, logbook orders, payments, attendance and notifications.
- [x] Confirmed the live `students` table currently has 18 columns. The live `guard_student_billing_fields` trigger protects payment status, student ID, payment plan, paid/expiry timestamps, QR code, tutorial-student flag, logbook order count, user ID, email, creation timestamp and row ID. This is stronger than the checked-in Phase 1 proposal was before this review.
- [x] Updated the Phase 1 review-only migration to preserve those additional live protections (`id`, `user_id`, `email`, `created_at`, `logbook_orders_count`) rather than weakening the current live trigger if the proposal is ever reviewed for rollout. This is a repository-only change; the migration was not applied.
- [x] Confirmed authenticated users have column-level UPDATE privilege on the student columns, with the live trigger providing the field-level guard. Profile fields remain updateable; the trigger blocks changes to protected identity/payment/system fields.
- [x] Confirmed live `activate_course_payment` is SECURITY DEFINER and executable by `service_role` only; anon and authenticated cannot invoke it directly. Confirmed `send_attendance_summary` is also service-role-only.
- [x] Confirmed the live attendance summary routine still contains an outbound `net.http_post` call to the hard-coded project function URL without an authorization header. The routine is not executable by anon/authenticated, but its delivery path still requires remediation or documented confirmation before release.
- [ ] The `cron.job` catalog was unavailable in this project, so the active schedule/caller for `send_attendance_summary` could not be confirmed. Inspect available scheduler configuration through supported project tooling or Supabase Dashboard; do not invoke the routine.
- [ ] Continue comparing live policies and grants for every table outside the inspected subset, including catalogue, feedback, settings, email logs, announcements and all RPCs.
- [x] Verified `api/verify-payment.js` resolves the account from Supabase `auth.getUser(token)`, loads the fee from the server-side settings table, verifies Paystack success/reference/NGN amount/customer email, then calls `activate_course_payment` using the verified `user.id`. The RPC is SECURITY DEFINER but executable only by `service_role`; anon/authenticated cannot invoke it directly. The database function locks the student's row, checks reference reuse, and writes the payment plus student activation in one transaction.
- [ ] Complete controlled browser authorization tests for students, admins, super admins and sellers. No user accounts, orders, payments, emails or notifications were created or changed.

The live database inspection was read-only. No SQL migration, DDL, DML, policy, grant, trigger, function or scheduler change was executed.


### Course payment activation authorization verification — 27 December 2026

- [x] Compared the live `activate_course_payment` definition and execute privileges with `api/verify-payment.js`.
- [x] Confirmed the API does not accept a user ID from request JSON. It verifies the bearer token, derives `user.id`, loads the selected fee from trusted server-side settings, checks the Paystack transaction's successful status, exact reference, NGN currency, expected amount and matching account email, then passes the verified identity to the RPC.
- [x] Confirmed the live RPC is SECURITY DEFINER with a fixed empty search path and EXECUTE restricted to `service_role`. Direct anon/authenticated RPC execution is denied.
- [x] Confirmed the RPC validates required parameters and plan, rejects reused references, locks the student's row, and inserts the successful payment plus student activation in one database transaction. Existing unique reference constraint also protects concurrent reference reuse.
- [ ] Keep controlled Paystack test-mode end-to-end verification outstanding; no payment was initiated as part of this source/database review.

No API request was sent to the payment endpoint and no payment, student record or payment history was changed.



### Attendance summary and deployed Edge Function security review — 27 December 2026

- [x] Inspected the live `public.send_attendance_summary()` definition and grants. It is SECURITY DEFINER with an empty search path and EXECUTE granted only to `service_role` and the database owner; anon/authenticated cannot invoke it directly.
- [x] Confirmed no database trigger references this routine. The live `pg_extension` inventory does not include `pg_cron`, and no cron schema/catalog is exposed in this project. This does not rule out an external scheduler or a manual service-role caller; the active caller remains unconfirmed.
- [x] Confirmed the routine inserts admin notifications, then calls the deployed `send-admin-summary` Edge Function through `net.http_post` with only a Content-Type header and no Authorization bearer token.
- [x] Inspected the deployed `send-admin-summary` Edge Function: it is ACTIVE with JWT verification enabled, but the handler itself does not check the caller's Admin/Super Admin role. It accepts caller-supplied recipient, subject and message, then forwards the email request to an external mail relay. Because the SQL routine sends no JWT, its current outbound request cannot satisfy the Edge Function's JWT gate and is expected to be rejected. A valid user JWT would satisfy the gateway but is not sufficient authorization for an email-sending operation.
- [x] Inspected the deployed `send-attendance-notification` Edge Function: it is ACTIVE with JWT verification enabled, but contains no Admin/Super Admin authorization check. It accepts a caller-supplied session date, reads active students and attendance, inserts absence/admin notifications, and sends bulk attendance emails. JWT verification alone does not restrict this operation to administrators.
- [x] Confirmed the repository's `supabase/functions/send-attendance-notification/index.ts` is empty, so the deployed implementation is not represented by maintained source in this branch. The `send-admin-summary` deployed implementation also was not found at the expected checked-in function path.
- [x] Reviewed the Vercel `api/send-notifications.js` handler separately: it verifies the bearer token with Supabase Auth, checks the corresponding `admins.role` is `admin` or `super_admin`, validates the session date, and caps the batch size. This is a stronger authorization path than the deployed Edge Function.
- [ ] Before release, decide on one maintained attendance-notification delivery path. Prefer the existing server-side Admin-authorized API or a maintained Edge Function with explicit Admin/Super Admin role validation and a narrowly scoped service-role client. Do not simply add a service-role JWT to the SQL request or make the Edge Function public.
- [ ] If retaining the SQL summary routine, replace its unauthenticated outbound call with an approved authenticated delivery design, or disable the email portion through a reviewed and approved database change. Confirm whether an external scheduler or manual caller exists before changing or disabling the routine.
- [ ] Reconcile deployed Edge Function code with version-controlled source, then deploy only after reviewing authorization, request validation, recipient restrictions, rate limiting, and notification idempotency.
- [ ] Do not invoke either Edge Function or the summary routine during audit/testing. No emails, notifications, or live database changes were made in this review.

This review was read-only. No Edge Function was deployed or changed, no SQL migration was applied, and no attendance summary, email, notification, or scheduler job was executed.


### Public checkout and feedback endpoint abuse-control review — 27 December 2026

- [x] Re-reviewed `api/create-logbook-order.js`. Guest checkout is intentionally unauthenticated; server-side catalogue prices, selected book codes, order type, required normal-order fields and Instant Seller codes are validated before a pending order is inserted. Order numbers are generated server-side with a UUID.
- [x] Confirmed this public order-creation endpoint has no durable per-IP/per-email rate limit, CAPTCHA/bot verification, or idempotency key. Repeated direct requests can create duplicate pending orders and database noise. Its Origin/CORS allowlist is not authentication and does not constrain non-browser clients.
- [x] Re-reviewed the `feedback` branch in `api/send-email.js`. It validates and bounds the submitted name, email, subject and message and HTML-escapes content; the destination is fixed to the CourseMate admin inbox. However, it does not authenticate a caller or apply durable throttling/CAPTCHA, so direct requests can abuse the mail account and inbox. The Origin/CORS allowlist is not a rate limit or security boundary.
- [x] Confirmed the other branches in `api/send-email.js` do require Admin authorization for ready-for-pickup email; the Instant Seller branch verifies Paystack transaction status, amount, currency, order metadata and customer email before sending sale notices.
- [ ] Before production release, add durable abuse controls to guest order creation and public feedback: server-verified CAPTCHA/bot challenge plus persistent rate limits (for example, a managed rate-limit store or platform firewall rules) keyed by trusted request IP and normalized email, with conservative per-window limits and monitoring. Do not use in-memory serverless counters.
- [ ] Add an idempotency design for order creation so browser retries or repeated submissions cannot create multiple pending orders for the same checkout intent. Any persistence/schema change must be reviewed separately; do not apply a database migration as part of this audit.
- [ ] Test limits and challenge verification with safe synthetic requests in preview only. Do not create real customer orders or send feedback emails during security testing.

No order, email, payment, or live database row was created or changed during this review.


### Full public-table RLS, seller-column and avatar-storage review — 27 December 2026

- [x] Expanded the live metadata inventory to all 14 public application tables: `admins`, `announcements`, `attendance`, `departments`, `email_logs`, `feedback`, `logbook_orders`, `logbooks`, `notifications`, `payments`, `programs`, `sellers`, `settings` and `students`. RLS is enabled on every listed table. No public application views were found.
- [x] Reviewed the live policy definitions. Student, payment and attendance reads are scoped to the authenticated owner or admins; admin directory access is self/admin-scoped; seller order reads are seller-code scoped; logbook-order management is admin-only with deletion reserved for Super Admin; feedback and email-log reads are admin-only; notification reads and updates are recipient-scoped; public reference catalogues/settings are read-only by policy; public feedback insertion is length-validated.
- [x] Checked grants alongside RLS rather than treating RLS as a substitute for column privileges. The public seller directory is restricted to the `name` and `seller_code` columns for `anon`; seller email, user ID and other internal fields are not granted to anonymous callers. The live settings table contains only operational keys (class times, fees and grace-period settings), not credential-like settings.
- [x] Found a narrower seller-column issue: authenticated users currently have table-wide seller SELECT privilege, which includes the legacy `sellers.password` column when their row policy permits access. The current React UI and server endpoints do not read or write that field; seller credentials are created and verified through Supabase Auth.
- [x] Tightened the review-only Phase 2 seller migration so authenticated browser clients receive SELECT only on `id,name,email,seller_code,created_at`, UPDATE only on `name,email,seller_code`, and DELETE for the existing Super Admin removal flow. Direct browser INSERT is not granted; seller creation remains in the Super-Admin-authorized service endpoint. This is a repository proposal only; it has not been applied.
- [ ] The Phase 2 migration also contains a data-clearing statement that nulls historical values in the obsolete `sellers.password` column. Review and explicitly approve that data cleanup (with a backup/rollback plan) before ever applying the migration. No password values were queried and no live seller rows were changed.
- [x] Reviewed the Supabase Storage bucket metadata and policies. The only application bucket is `students`, marked public; the current bucket contains only seven objects under `avatars`, all image MIME types. Public avatar retrieval is intentional. Authenticated uploads and deletes are path-scoped to filenames prefixed with the caller's own user ID.
- [x] Confirmed the React avatar upload uses a unique timestamped JPEG filename and `upsert:false`, so the absence of an UPDATE policy does not block the current upload path. The client checks a 2 MB source-file limit and compresses to JPEG before upload.
- [ ] The live avatar bucket has no server-side file-size limit or MIME allowlist. Add a 2 MB bucket limit and an `image/jpeg` allowlist (or an explicitly reviewed supported-image set) so direct Storage API requests cannot bypass the client-only checks. Keep the public bucket limited to avatars; re-audit if other object types are added.
- [ ] Metadata/policy inspection is not a substitute for controlled role-based tests. Still test anonymous, student, seller, admin and super-admin read/write attempts against the live API without changing real records.

This was a metadata and source review only. No application rows, storage objects, bucket settings, grants, policies, functions, or triggers were changed in the live project.


### Server API authorization and payment/order workflow review — 27 December 2026

- [x] Reviewed all 11 Vercel API handlers on `react-migration`: `complete-student-profile`, `create-logbook-order`, `create-seller`, `invite-admin`, `lookup-logbook-order`, `seller-handover`, `send-announcement`, `send-email`, `send-notifications`, `verify-logbook-payment`, and `verify-payment`.
- [x] Confirmed privileged account operations use server-side Supabase Auth identity validation and role checks: seller creation and admin invitations require Super Admin; announcements and attendance email require Admin/Super Admin; pickup email requires Admin/Super Admin; seller handover derives the seller code from the authenticated account and updates only that seller's own `paid_instant` order.
- [x] Confirmed student profile completion derives the row from the validated JWT user ID, checks for a verified account email, and updates only the matching user's student record. It does not accept a client-supplied student ID or role.
- [x] Confirmed normal tutorial payment verification derives the account from a validated bearer token, verifies Paystack reference/status/NGN/amount/customer email, and delegates activation to the service-role-only transactional RPC. The client cannot choose another user's target student row.
- [x] Confirmed normal logbook checkout verification is intentionally guest-capable but verifies the Paystack transaction against the stored order amount, NGN currency, order email and reference; it rejects references already bound to another order and uses a conditional pending-order update. Earlier audit entry records the required order-number metadata binding.
- [x] Confirmed Instant Seller payment confirmation verifies Paystack status, amount, currency, buyer email, order metadata and seller assignment, rejects reference reuse, and only transitions a pending order. A retry of an already processed matching sale returns without repeating email.
- [x] Confirmed public order lookup requires both a high-entropy generated order number and matching buyer email, and returns a limited order projection rather than buyer phone or study-centre fields.
- [ ] Public order lookup still has no durable rate limit. Add throttling and monitoring with the other guest endpoints to reduce automated enumeration attempts, even though order number plus email are both required.
- [ ] Attendance email handler validates the date's string format but not that it is a real calendar date. Add strict date parsing before release. Admin authorization is already enforced.
- [ ] Announcement sending has a 1,000-student cap and an Admin/Super Admin check, but no durable per-admin cooldown/idempotency key. Consider a confirmation/cooldown and auditable announcement-send record before increasing batch sizes or enabling repeated bulk sends.
- [ ] Verify operational email behavior and rollback/retry semantics for admin invitations: the invitation email is initiated before all subsequent metadata/database steps finish. No invitation was sent during this review.
- [ ] Validate all endpoint contracts in the React preview with safe non-mutating requests and test accounts. Mutating endpoint tests must use synthetic data and must not send real emails, create real orders, invite users, or trigger payments.
- [ ] CORS origin allowlists are present on browser-facing handlers, but are not treated as authentication or abuse protection. Server-side bearer-token and role validation remain the authorization boundary.

This source review made no API calls to the deployed application and performed no user, payment, order, email, notification, or database mutations.


### Repository hygiene and legacy backend proxy review — 27 December 2026

- [x] Scanned the complete Git tree (1,684 paths). Found `coursemate-backend/.env` tracked on both `main` and `react-migration`, despite the root ignore rule. Its current tracked contents contain only the Supabase project URL and public anon key; no service-role key or private credential was found in that file. Values were not displayed or copied.
- [x] Confirmed the same 786 `node_modules/` paths are tracked on both branches. This inflates Git history and source checkout size; root `.gitignore` already excludes `node_modules/`, but that does not untrack existing entries.
- [x] Inspected `coursemate-backend/server.js`. It is a standalone legacy Express proxy with unrestricted CORS, no caller authentication, and a POST route that forwards a request to the deployed attendance Edge Function using the public anon key as bearer token. The Edge Function has JWT verification enabled but does not independently authorize Admin/Super Admin callers. If this Express server is exposed, it can provide an unauthenticated path to trigger the bulk attendance notification routine.
- [x] The active Vercel root application has a separate `api/send-notifications.js` endpoint that validates a user JWT and Admin/Super Admin role. The nested Express server is not the current Vercel API route.
- [ ] Confirm whether `coursemate-backend` is still used or deployed anywhere. If retired, remove/decommission the proxy through a separate reviewed change; if retained, require user bearer-token verification plus Admin/Super Admin role checks and replace the downstream Edge Function authorization design. Do not deploy the current proxy.
- [ ] Remove the tracked `coursemate-backend/.env` from version control after confirming the nested backend's runtime configuration and ensuring it can load the same public values from environment settings. Since the file currently contains only public project configuration, no secret rotation is indicated by this finding alone.
- [ ] Remove tracked `node_modules/` from the repository in a dedicated hygiene change after confirming the lockfile/package install path. Preserve the current production branch until the React migration and user-approved release.
- [ ] Run a complete secret scan (including Git history) before release. This inventory only checks current tracked paths and selected configuration; it does not prove no credentials were ever committed in past history.

No tracked files were deleted, no backend was deployed, no credentials were printed, and no production branch changes were made in this review.


### React preview route and static-asset smoke check — 27 December 2026

- [x] Fetched the last completed React preview (commit `809c3c8`) without signing in or submitting forms. Homepage, login, registration, payment, admin dashboard and student dashboard HTML entry routes returned HTTP 200.
- [x] The compiled React JavaScript bundle and both emitted CSS bundles returned HTTP 200 with expected content types. The React JS bundle was approximately 1.03 MB.
- [x] The logbook shop entry route also returned HTTP 200. This confirms the multi-page entry shell is served, not that authenticated data loading, interactions, or role routing are browser-tested.
- [x] Found a reproducible favicon 404: homepage, login and registration shells referenced `/favicon.png`, and payment referenced `/assets/images/favicon.png`; neither path exists in the deployed output. The actual emitted image asset is `/assets/favicon-CUNeZVxx.png`, which returned HTTP 200.
- [x] Updated `index.html`, `login.html`, `register.html` and `payment.html` on `react-migration` to reference the emitted favicon asset. This change is awaiting its new preview build and a repeat 200 check.
- [ ] A real browser session is still required to verify React hydration/rendering, console errors, mobile layout, login/registration, role-specific redirects, Paystack test-mode behavior, QR scanning, PDF generation and state-changing flows. The available preview fetch does not execute browser JavaScript or provide screenshots/console logs.
- [ ] The latest favicon-fix commit's GitHub Actions build and Vercel preview were queued at the time of this note; verify both before considering the shell fix complete.

No form was submitted, no authentication attempted, no customer data fetched, and no payment/order/email/notification action was triggered.


### Strict attendance-notification date validation — 27 December 2026

- [x] Hardened `api/send-notifications.js` so the `session_date` input must be both ISO `YYYY-MM-DD` shaped and a real calendar date. Values such as `2026-02-30` and `2026-13-01` are rejected with HTTP 400 before any student or attendance query and before email setup/sending.
- [ ] Verify the validation with non-mutating endpoint tests after deployment. Do not invoke the successful email-send path during testing; any valid-date request can send real attendance emails.
- [ ] Continue role-based API tests with synthetic/test accounts and controlled non-mutating requests only.

No valid attendance-notification request was sent and no email, database query, or user data mutation was triggered by this source change.


### Full HTML entry-point static smoke check — 27 December 2026

- [x] Enumerated the repository HTML entry files and requested all 37 application/test HTML paths from the latest READY React preview. Every path returned HTTP 200 with `text/html; charset=utf-8`.
- [x] Checked the root, login, registration, payment, admin dashboard, student dashboard, admin redirect, complete-profile, password reset, Google callback, admin management, student profile/attendance/payments/QR/ID, all logbook pages, and the retained legacy/test HTML entry files.
- [x] Reconfirmed the emitted favicon asset returns HTTP 200 with `image/png`; the checked entry shells reference the emitted asset path.
- [ ] This is an HTTP/static-entry check only. It does not execute React or prove hydration, page rendering, JavaScript console health, authenticated routing, responsive layout, database reads/writes, or interactive behavior. A real browser session and test accounts are still required for end-to-end verification.
- [ ] Vercel runtime error/log retrieval was attempted for the preview but the connected Vercel API returned HTTP 403 for the runtime-log permission. No runtime-error-free conclusion can be made from that unavailable data.

The smoke check used GET requests only. No sign-in, forms, payments, orders, emails, notifications, or database mutations were triggered.


### Preview confirmation and route inventory — 27 December 2026

- [x] User confirmed the latest React preview now loads and is working at the startup level after the automatic JSX runtime fix. This is user-observed page availability, not an assertion that every screen or interaction is complete.
- [x] Re-enumerated HTML entry points on `main` and `react-migration`. All 35 HTML paths present on production `main` are also present on the migration branch. The two additional migration-branch HTML files are `react.html` (migration entry) and `student/dashboard-legacy.html` (retained legacy reference).
- [x] Reviewed the React route dispatcher. It maps the landing page, login/registration/password flows, Google callback, payment, student dashboard/profile/attendance/settings/payments/QR/ID, all logbook routes, admin pages, seller dashboard, and admin redirect to React components. The legacy PDF test page remains a retained HTML entry rather than a production application route.
- [ ] Full browser parity review remains outstanding: original landing-page visual/content parity, desktop and mobile navigation, login and registration UX, password recovery, Google sign-in callback, role-based redirects, and all authenticated dashboards/actions. The user has explicitly chosen to complete migration work first and perform the broader review/correction pass afterward.
- [ ] Initial source comparison has identified homepage polish/parity items to carry into that post-migration review, including non-brand purple/blue section accents and checking the navigation's logged-in state and destination behavior. These are recorded for the review pass rather than treated as migration blockers in this batch.
- [ ] Do not merge into `main` or deploy React to the production URL until the migration is complete, the post-migration review has been performed, and the user explicitly approves release.

No production files, database records, payment flows, user accounts, email, or notification operations were changed during this inventory.


### Migration entry-point and CI follow-up — 27 December 2026

- [x] GitHub Actions React migration build workflow completed successfully for the preceding audit-document commit (`acb46a7`). The workflow installs dependencies and runs `npm run build`.
- [x] Fixed the standalone `react.html` migration entry's stale `/favicon.png` reference to use the favicon asset emitted by the current Vite build. The primary production-style homepage and authentication shells already used the emitted asset path.
- [ ] Root `package-lock.json` is still absent; only the nested legacy backend has a lockfile. CI currently uses `npm install`, which is less reproducible than `npm ci`. Generate and commit the root lockfile in a controlled npm environment, then switch CI to `npm ci` after confirming the lockfile matches `package.json`.
- [ ] Re-run the build workflow after the favicon change and keep the next browser review focused on actual UI rendering and interaction, not only successful compilation.

No production branch, live Supabase data, payment configuration, user account, or external email/notification operation was changed.


### Latest migration build and preview shell check — 27 December 2026

- [x] GitHub Actions run 282 completed successfully for the standalone React entry favicon fix. Dependency installation and `vite build` both passed.
- [x] Latest Vercel Preview deployment is READY on `react-migration`, commit `c1b948f`. Production remains on its existing deployment.
- [x] Fetched the preview homepage and login HTML shells: both returned HTTP 200 and reference the current emitted JavaScript/CSS bundles and favicon.
- [x] Fetched the emitted JavaScript bundle, both CSS bundles, and favicon: all returned HTTP 200 with expected content types.
- [ ] These requests validate deployment assets and static HTML only. They do not execute the browser application, inspect the React DOM, or validate sign-in, navigation, responsive behavior, role routing, or data-backed actions.
- [ ] A browser-driven acceptance pass remains required after migration completion. Preserve this distinction in release notes; successful CI and HTTP 200 responses are not end-to-end acceptance.

No authentication, database, payment, order, email, or notification operations were performed.


### Legacy attendance proxy and preview API boundary review — 27 December 2026

- [x] Inspected the nested `coursemate-backend/server.js`. Its `POST /api/send-notifications` route has unrestricted CORS, no user-token validation, and forwards the Supabase anon key as a bearer token to the JWT-protected `send-attendance-notification` Edge Function. This is not a safe authorization design and is likely incompatible with the Edge Function's JWT verification.
- [x] Inspected the current React attendance flow. `src/AdminAttendance.jsx` calls the Vercel `/api/send-notifications` route and supplies the signed-in user's access token. The Vercel handler validates that token and restricts the caller to Admin/Super Admin before reading attendance data and sending messages.
- [x] Searched the current React attendance and shared app scripts for references to the nested Express proxy. No reference to `localhost:5000` or the nested proxy endpoint was found in the inspected current frontend paths. The React flow uses the Vercel API route instead.
- [ ] The repository inspection cannot establish whether the nested Express service is still deployed or used by an external integration. Do not delete its source, tracked `.env`, or tracked dependencies until the owner confirms it is retired or its deployment is identified.
- [ ] The current Vercel API handlers use the production origin `https://coursemate-tutorial.vercel.app` as their CORS allowlist. Requests initiated directly from a unique Vercel Preview origin will be rejected by these handlers unless an explicit preview-safe test configuration is introduced. Do not broaden CORS to all Vercel domains; decide on a controlled preview-origin allowlist before authenticated API acceptance tests.
- [ ] Remaining guest-facing abuse controls (especially feedback email and guest order creation/lookup) need a durable rate-limit design. A per-instance in-memory counter is not sufficient on serverless Vercel and no rate-limit store has been configured in the inspected app.

No backend was decommissioned, no environment file was changed, no CORS policy was broadened, and no emails, payments, notifications, or database writes were triggered during this review.


### API integration follow-up — preview compatibility and guest endpoint controls — 27 December 2026

- [x] Re-read the current API handlers and shared Supabase configuration after the initial authorization review.
- [x] Confirmed that the browser-facing API handlers with explicit CORS checks pin the allowed origin to the production domain. This includes profile completion, logbook order creation/lookup, seller handover, announcements, email actions, and attendance notifications. The unique Vercel Preview origin therefore receives HTTP 403 from these routes when the browser sends an Origin header. The React preview can render while these workflows remain unavailable.
- [x] Confirmed the normal tutorial payment verification handler does not set a CORS allowlist; same-origin preview requests can use it, subject to its server environment variables and verified Supabase session.
- [x] Identified configuration inconsistency: most server handlers read `SUPABASE_URL` from the Vercel environment, while `complete-student-profile.js` hardcodes the project URL and requires `SUPABASE_ANON_KEY` plus the service-role key. The shared browser client separately uses `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`. Consolidate these names and validate configuration at startup in a controlled change; do not print environment values.
- [x] Confirmed guest checkout is intentionally supported by `create-logbook-order.js`, and public feedback is intentionally supported by the feedback branch of `send-email.js`. Both use server-side service credentials or email capability but currently lack durable request throttling/abuse controls. CORS does not prevent direct non-browser requests. Add a shared durable rate-limit mechanism and monitoring before public launch.
- [x] Confirmed order lookup combines the generated high-entropy order number with buyer email and returns a limited projection; nevertheless, durable throttling remains a defence-in-depth requirement.
- [ ] Implement a narrowly scoped preview-origin strategy. Do not allow every `*.vercel.app` origin. Prefer a project-specific trusted-preview rule or an environment-configured exact preview origin, and keep production origin behavior unchanged.
- [ ] Normalize Supabase environment variable names across server handlers and Vite configuration without changing the live project or exposing keys.
- [ ] Add durable rate limiting/monitoring for guest order creation, feedback email, and order lookup. Select a persistent store compatible with Vercel serverless execution; do not rely on process memory.
- [ ] After the preview-origin fix, validate API contracts using non-mutating requests and synthetic accounts. Do not test paths that create orders, send email, invite users, or initiate/verify real payments without a safe mock/test harness.

This was a source-only review. No Vercel environment variables, CORS rules, database records, orders, payments, user accounts, or email operations were changed.


### API preview compatibility and repository cleanup — 27 December 2026

- [x] Retired the abandoned nested Express backend on `react-migration` only. Removed `coursemate-backend/`, including its unauthenticated notification proxy, old package files, and tracked environment file. The `main` branch and production deployment were not changed.
- [x] Removed the remaining tracked root `node_modules/` directory from `react-migration`. Dependencies must be installed from the root application manifest during CI/deployment; `.gitignore` already excludes installed dependencies.
- [x] Added `lib/api-cors.js` outside the Vercel `api/` route directory, so the helper is not exposed as a serverless endpoint. It permits the production CourseMate origin and exact HTTPS deployment origins supplied by Vercel (`VERCEL_URL`, `VERCEL_BRANCH_URL`, and `VERCEL_PROJECT_PRODUCTION_URL`). It does not permit a wildcard `*.vercel.app` origin. Local Vite origins are allowed only outside Vercel and outside production.
- [x] Updated the profile, seller, admin-invitation, logbook order/lookup, seller-handover, announcement, email, attendance-notification, and logbook-payment API handlers to use the shared helper. Authentication and role checks remain in the handlers; CORS is not treated as authorization.
- [x] Changed `complete-student-profile.js` to read `SUPABASE_URL` from the server environment instead of hardcoding a project URL. It still requires the public anon key for JWT validation and the service-role key for the protected write.
- [x] GitHub Actions build completed successfully after the cleanup and shared CORS utility changes; Vercel Preview reached READY and the homepage returned HTTP 200. The read-only seller-directory API also returned HTTP 200 and data from Supabase. This confirms the preview can reach that API and database, but does not validate browser-origin preflight or authenticated workflows.
- [x] Recorded a non-blocking Vite warning: the main JavaScript bundle is approximately 1.02 MB minified (236 KB gzip). Code splitting/performance tuning remains a later optimization; no behavior was changed to suppress the warning.
- [ ] Verify preview API behavior with non-mutating requests, then use synthetic accounts for authenticated read-only tests. Do not send emails, create orders, invite accounts, or initiate/verify real payments.
- [ ] Durable rate limiting and monitoring remain outstanding for guest order creation, feedback email, and public order lookup. CORS does not protect endpoints from direct non-browser requests.
- [ ] Review the Supabase Edge Functions and attendance summary delivery path; do not make the old Edge Functions public or invoke live notification routines as a test.
- [ ] Complete a full Git history secret scan using a method that never prints credential values. The removed nested `.env` contained only the public project URL and anon key in the current tree; history review remains separate.

The cleanup and API compatibility changes are limited to `react-migration`. No database schema/policy changes, Vercel environment-variable changes, real payments, emails, invitations, orders, or notification sends were performed.


### Supabase Edge Function review — 27 December 2026

- [x] Inspected the deployed source of `send-attendance-notification` and `send-admin-summary` in the connected Supabase project. Both are ACTIVE and have gateway JWT verification enabled.
- [x] `send-attendance-notification` uses the service-role key to read active students and attendance, insert notifications, and send bulk attendance emails. Its handler does not independently verify that the JWT belongs to an Admin or Super Admin. Any authenticated user who can reach the function may be able to trigger the bulk workflow. The function also returns wildcard CORS headers.
- [x] `send-admin-summary` accepts caller-supplied recipient, subject, and message fields and forwards them to an external Google Apps Script endpoint. It does not independently verify an Admin or Super Admin role. JWT verification only establishes that a valid Supabase user token was presented; it is not role authorization.
- [x] The current React attendance screen uses the Vercel `/api/send-notifications` handler, which checks Admin/Super Admin role. Repository search did not find current frontend calls to either deployed Edge Function.
- [ ] Identify whether a database routine, external scheduler, Apps Script, or manual integration still calls these functions. Do not disable, redeploy, or change JWT settings until dependencies are confirmed.
- [ ] If retained, enforce Admin/Super Admin authorization inside each privileged Edge Function and validate all input fields. Restrict CORS to the intended origins as defence in depth; do not treat CORS as authorization.
- [ ] Review the database `send_attendance_summary()` routine and its `pg_net` invocation together with the deployed Edge Function gateway requirements. The inspected SQL request did not include a user Authorization JWT, so the current call path may fail at the JWT gateway. Do not add a service-role bearer token to SQL or make the function public as a workaround.
- [x] Supabase security checks currently report two warnings: leaked-password protection is disabled, and `pg_net` is installed in the `public` schema. These are recorded for review; neither setting was changed.
- [ ] Complete a controlled dependency/traffic review and decide whether the old Edge Functions should be secured, replaced by the Vercel API, or retired. No live notification, email, or Edge Function invocation was performed during this audit.

These are live-project findings only. No Edge Function, database routine, Auth setting, extension, or project configuration was changed.


### Attendance summary SQL dependency check — 27 December 2026

- [x] Read the live definition of `public.send_attendance_summary()`. It is `SECURITY DEFINER`, has an empty search path, inserts admin notifications, and calls `net.http_post` to `send-admin-summary` with only a Content-Type header and no Authorization bearer token.
- [x] Verified function privileges: `anon` and `authenticated` cannot execute it; `service_role` and `postgres` can.
- [x] Confirmed there are no database triggers referencing this routine and no `cron.job` table in the project. The installed `pg_net` extension is in `public`.
- [x] Inspected `net._http_response`; it currently contains no recorded requests. This does not establish whether an external scheduler or manual caller exists.
- [ ] Identify any external scheduler/manual caller and determine whether it invokes the routine. Until that dependency is known, do not disable the routine or either Edge Function.
- [ ] The current routine's outbound request lacks the JWT required by the Edge Function gateway. Do not solve this by making the Edge Function public or embedding a service-role JWT in SQL. Replace the path with an authenticated server-side delivery design after dependency review.

All database queries in this section were read-only. No function was invoked and no notification, email, or database record was created.


### Follow-up checks — Edge Function traffic and Auth/RLS advisories

- [x] Reviewed the Supabase unified logs for the most recent 24-hour window. The available logs contained no requests to either `send-admin-summary` or `send-attendance-notification`. This is evidence of no observed calls in that window only; it does not rule out a scheduled or infrequent external caller.
- [x] Confirmed the React preview made successful read-only requests to Supabase for public logbook data, and Vercel server-side code made successful read-only seller-directory requests. No privileged Edge Function was called.
- [x] Confirmed `api/verify-payment.js` uses same-origin Vercel API requests and has no CORS-origin allowlist to update. It retains bearer-token verification, server-side Paystack verification, NGN/amount/email matching, and atomic activation through the database RPC. No payment was initiated.
- [x] Expanded Supabase advisor review. Current warnings include leaked-password protection disabled; 10 RLS policies with per-row auth-function evaluation; 8 tables with multiple permissive SELECT policies; and `pg_net` installed in `public`.
- [ ] Review and enable leaked-password protection in Supabase Auth after checking compatibility and communicating any password-setting impact. No Auth settings were changed.
- [ ] Optimize the identified RLS policies using scalar subqueries around stable auth expressions, but only after policy-by-policy equivalence review and a migration with rollback plan. No RLS policies were changed.
- [ ] Review overlapping permissive SELECT policies for intended access semantics before consolidation. No policy was removed or altered.
- [ ] Continue searching for external scheduled callers beyond the currently available log window. Do not disable legacy Edge Functions based only on the absence of calls in the last 24 hours.

The latest successful GitHub Actions build corresponds to the API cleanup/CORS code batch. Subsequent commits in this audit section are documentation-only. The live production branch was not modified.


### Follow-up API abuse-resistance and homepage parity review — 27 December 2026

**Public endpoint review (source-level; no live requests that create data or send messages):**

- `POST /api/create-logbook-order` is unauthenticated by design for guest buyers. It validates order fields and recomputes prices from the logbook catalogue, but has no durable per-client rate limit or idempotency key. Automated requests could create pending-order noise and consume database resources. The seller-directory `GET` is public and returns only seller code/name; keep this response limited to those fields.
- `POST /api/lookup-logbook-order` is unauthenticated and requires both order number and email. This is a reasonable possession check, but there is no durable attempt limit; it should be throttled to reduce enumeration/brute-force attempts. Keep responses generic and avoid widening returned personal/order fields.
- `POST /api/send-email` permits unauthenticated feedback delivery to the CourseMate mailbox. The handler bounds field lengths and escapes HTML, but has no durable rate limit or anti-automation control. The React feedback flow also writes to the Supabase `feedback` table directly, then invokes this mail endpoint; the email call's failure is intentionally non-fatal. Confirm this dual-write behavior is still intended before changing it.
- `POST /api/send-announcement` and `POST /api/send-notifications` are authenticated and check the Admin/Super Admin role before privileged work. They are not guest endpoints; retain role checks and add operational limits for bulk email/notification volume as a separate admin safeguard.
- CORS origin checks are not authentication and do not prevent direct non-browser requests. Do not treat the existing allowlist as rate limiting.

**Rate-limit design recommendation (proposal only; NOT implemented):**

1. Use an atomic, database-backed rate-limit operation so limits survive Vercel cold starts and multiple instances. A future reviewed migration/RPC should store only a keyed hash of the client identity, endpoint bucket, and time window; do not store raw IP addresses or email addresses in the limiter.
2. Derive client identity only from Vercel's trusted request metadata (not arbitrary client-supplied forwarding headers); use a keyed HMAC with a server-only secret and a short retention window. If the hosting platform cannot provide a trustworthy client IP, use an approved managed rate-limit service instead.
3. Initial conservative policy for review: order creation 5 attempts / 10 minutes per client key; order lookup 10 attempts / 10 minutes per client key plus a stricter per-order/email-derived hashed key; feedback 3 submissions / hour per client key. These are starting values, not live configuration. Return HTTP 429 with `Retry-After` and avoid revealing whether an order/email exists.
4. Ensure the limiter is atomic under concurrency, has bounded storage/cleanup, fails closed for the guest write/lookup routes if the limiter is unavailable, and has tests for concurrent requests, window rollover, spoofed headers, and expiry. Do not add a client-side-only counter.
5. No table, RPC, policy, Auth setting, or Edge Function has been changed. A SQL migration and rollback plan must be reviewed and explicitly approved before applying anything to the connected Supabase project.

**Original homepage parity checkpoint:**

- Compared `main:index.html` with `react-migration:src/LandingPage.jsx`. The React implementation includes the primary navigation, hero, services, about, programs, FAQ, feedback/contact, and footer-related content, but the source files differ substantially in size (about 54.6 KB original vs 34.9 KB React). Presence of section headings is not proof of content/interaction parity.
- The React homepage has a dedicated benefits section and testimonial section; these should be checked against the exact original section order and copy rather than assumed to be additions approved by the owner.
- The React feedback implementation directly inserts into Supabase `feedback` and then calls `/api/send-email`; verify the legacy feedback flow's exact persistence and notification behavior before considering this complete.
- The homepage is therefore **not yet certified as a faithful reproduction**. Next verification must compare section order, copy, image assets, responsive mobile menu behavior, FAQ interaction, feedback success/error modal, and footer links side-by-side. Do not replace the homepage with a newly designed version.

**Safety boundary:** This review was read-only. No order, feedback, email, payment, notification, account, database schema, RLS policy, Auth setting, or Edge Function was modified or triggered. Production `main` and the production URL remain untouched.


### Homepage parity deep check — 27 December 2026

A second comparison checked the actual React render tree (not the order in which helper components are declared) against the legacy homepage:

- **Rendered section order matches** the original: hero, stats, services, about, how-it-works, logbook promotion, benefits, testimonials, programs, FAQ, feedback, footer. The earlier source scan listed component declarations and should not be mistaken for render order.
- **Primary image assets match** the original homepage: `hero.jpg`, `about.jpg`, and `tutorial.jpg`; the React components use the same three files for the corresponding sections.
- **Core FAQ copy matches** the original, including the published ₦20,000 full-program and ₦5,000 monthly prices. One behavioral mismatch was found: React opened the first FAQ item on initial load, while the original starts with all answers collapsed. Corrected `LandingFaq` initial state from index 0 to -1 in commit `d0d3216`.
- **Homepage route mapping** remains the root fallback to `LandingPage`; the app continues to map legacy .html paths to their React screens.
- Footer contact links and the major navigation anchors are present in both implementations. Social profile links are placeholders (`#`) in both and should not be replaced without confirmed official URLs.

Remaining homepage verification is visual/browser-based: compare desktop and mobile screenshots, verify menu position/scroll behavior, test FAQ keyboard/accessibility behavior, submit feedback only in a safe test environment, and inspect image loading. No real feedback was submitted and no production content was changed.

### Logbook payment-reference concurrency audit — 27 December 2026

A read-only inspection compared the payment verification handlers with the connected Supabase index definitions:

- `payments.reference` has a unique database index, which backs the tutorial-payment idempotency path.
- `logbook_orders.payment_reference` has **no unique index**. Both `api/verify-logbook-payment.js` and the instant-sale path in `api/send-email.js` first check whether a reference is already attached to another order, then later update an order. Those steps are not atomic across different orders.
- Under concurrent requests, the same successful Paystack reference could theoretically pass the pre-check for two different logbook orders and be attached to both. The conditional update prevents two confirmations of the same order, but it does not enforce global uniqueness across different orders.
- The live read-only duplicate check returned zero duplicate non-null reference groups at the time of inspection. This is a snapshot, not a guarantee against future races.
- Recommended correction: after confirming and cleaning any existing duplicate data, add a database unique constraint/index on non-null `logbook_orders.payment_reference` and handle unique-violation responses as an already-used reference. The application pre-check can remain for a friendly error, but the database constraint must be the final concurrency guard.
- **Not applied:** no SQL, index, schema, order, or payment data was changed. This requires owner approval before applying to the connected Supabase project. A reviewed migration and rollback plan should be prepared before execution.

The public feedback endpoint in `api/send-email.js` and guest logbook order creation/lookup endpoints also remain without durable rate limiting; the existing origin allowlist is not a substitute for request throttling.


### Logbook payment-reference uniqueness proposal — 27 December 2026

Follow-up read-only checks of the connected database established the exact column definition and current data shape:

- `public.logbook_orders.payment_reference` is nullable `text`.
- Current snapshot: 34 NULL values, 37 non-empty populated values, zero blank strings.
- A grouped duplicate scan over all non-NULL values returned zero duplicate groups.
- This is a point-in-time preflight only. Re-run the duplicate scan immediately before applying any database change.

**Proposed database change (NOT APPLIED):**

```sql
-- Preflight: must return zero rows before creating the index.
SELECT payment_reference, COUNT(*) AS order_count
FROM public.logbook_orders
WHERE payment_reference IS NOT NULL
GROUP BY payment_reference
HAVING COUNT(*) > 1;

-- Enforce one non-NULL Paystack reference per logbook order.
CREATE UNIQUE INDEX logbook_orders_payment_reference_unique
ON public.logbook_orders (payment_reference)
WHERE payment_reference IS NOT NULL;
```

The partial unique index preserves multiple NULL values for unpaid orders while enforcing uniqueness for every assigned reference. It also treats an empty string as a value; the current snapshot contains no blank strings. Do not use `IF NOT EXISTS` as a substitute for verifying the existing index definition.

**Application-side compatibility prepared on `react-migration`:**

- `api/verify-logbook-payment.js` now maps PostgreSQL unique-violation code `23505` to HTTP 409 with a safe “reference already linked” response.
- The instant-sale branch in `api/send-email.js` does the same.
- Existing pre-checks remain for a friendly early response. The database index, once separately approved and applied, is the final concurrency guard.
- These handlers do not call Paystack or send emails during this change.

**Apply and rollback plan (requires separate explicit approval):**

1. Re-run the duplicate query above. If any duplicates appear, stop and investigate each affected order; do not automatically delete or rewrite payment records.
2. Confirm the exact index is absent and verify the intended deployment is connected to the correct Supabase project.
3. Apply the CREATE UNIQUE INDEX statement during an appropriate low-traffic window. A normal index build can take a write lock; assess table size and operational impact before execution. Do not run it concurrently inside a transaction.
4. Verify the index in `pg_indexes` and re-run the duplicate scan. Then run the Supabase advisors and test a controlled duplicate-reference insert/update in a disposable test environment, not against real orders.
5. Rollback, only if required: `DROP INDEX IF EXISTS public.logbook_orders_payment_reference_unique;`. This removes enforcement and reopens the concurrency risk; it does not restore or alter any order data.

**Safety boundary:** The code changes are confined to `react-migration`. No live SQL/DDL was executed, no index was created, and no payment, order, email, notification, or account operation was triggered. Production `main` and the production URL remain untouched.


### Authentication preview-origin parity fix — 27 December 2026

Compared the React authentication implementation with the legacy production files. The React forgot-password flow had hard-coded the production reset URL, and the Google fallback link also hard-coded the production callback URL. That meant auth attempts initiated from a Vercel Preview could return users to production instead of the preview being tested.

- Updated password-reset redirect to use the current origin plus `/reset-password.html`.
- Updated the Google fallback authorization URL to encode the current origin plus `/google-success.html`.
- On the production domain, these resolve to the existing production callback paths; on a Preview domain, they preserve the Preview origin, subject to Supabase's configured redirect allowlist.
- No OAuth flow, password reset email, or account operation was triggered during this source change.
- Browser verification and Supabase redirect-allowlist confirmation remain outstanding. This is not a claim that preview OAuth/password reset is now fully operational.


### Authentication and role-routing audit — 27 December 2026

Reviewed the React auth routes and compared the login/registration/callback behavior with the legacy production implementation on `main`.

**Confirmed parity and findings:**

- Normal email/password registration creates the `students` row directly and its success action routes tutorial registrants to `/payment.html` and logbook-only registrants to `/student/logbook/shop.html`. It does not send a successfully registered user to Complete Profile.
- Login checks roles in the expected order: Admin/Super Admin, Instant Seller, then student. Tutorial students are routed according to payment status; logbook-only buyers go to the logbook shop.
- The password-login fallback for an account with no `students` row still routes to `/complete-profile.html`. The explicit `redirect=enroll-tutorial` path also routes a logbook-only account there. The legacy production login has the same behavior.
- Google callback routes a signed-in account without a student row, or a tutorial student with missing required profile fields, to `/complete-profile.html?source=tutorial`.
- The Complete Profile page currently validates that a Supabase user is signed in, but it does not independently prove that the current flow originated from Google OAuth. The `source=tutorial` query parameter is not an authentication/provenance check.
- Student dashboard/profile/attendance/settings/payments/QR/ID-card components were checked for session and student eligibility checks. These checks are implemented within the respective pages; the router itself does not wrap all student routes in a shared guard. This should remain part of browser route testing.

**Behavior requiring a deliberate correction before calling auth parity complete:**

The requested product rule is that Complete Profile is for Google sign-up/onboarding only, while normal email/password registration should collect its profile details in the registration form and proceed to payment. The current React normal-registration success path follows that rule, but the no-student password-login fallback and the logbook-buyer `enroll-tutorial` path can still reach Complete Profile. This fallback also existed in legacy production, so changing it is a product-flow correction rather than a React-only regression. A safe correction must distinguish a verified Google callback from an ordinary signed-in session and must separately define how an existing logbook-only buyer converts to a tutorial student; do not simply block the page or redirect every such user without preserving the conversion path.

**Safety:** This was a source review only. No accounts were created, no sign-in/OAuth flow was run, no database data or schema was changed, and production `main` remains untouched.


### Complete Profile eligibility and registration recovery — 27 December 2026

Implemented on `react-migration`:

- Email/password login with no `students` row now returns to the normal registration form in resume mode instead of sending the account to Complete Profile.
- The registration page recognizes a signed-in email/password account with no student row, pre-fills available account details, and lets the user finish the normal registration fields without requiring them to re-enter a password.
- The registration page routes an account whose active Supabase provider is Google to the Google onboarding page. Existing tutorial students and logbook-only buyers retain their respective dashboard/shop routing.
- Complete Profile now checks the active Supabase account provider. Accounts that are neither Google-authenticated nor existing logbook buyers explicitly enrolling in the tutorial are redirected away.
- The Complete Profile API independently enforces the same eligibility rule before any privileged write: active Google provider, or an existing logbook-only student row with explicit tutorial enrollment intent. A client-side route or query parameter alone is not trusted.
- The API continues to preserve the logbook-buyer conversion behavior and starts tutorial payment status at `pending`. Existing tutorial payment status is preserved.

**Verification status:** Source-level review completed after the edits. GitHub Actions build check was queued for the preceding code commit; a new run is expected for the latest commit. No browser sign-in, OAuth, registration, API write, payment, email, or database operation was executed. Browser-level verification remains required, including Google OAuth provider metadata behavior and the logbook-buyer conversion path. No production branch or live Supabase schema was changed.


### Google OAuth Instant Seller routing — 27 December 2026

The React Google callback now checks the `sellers` table after Admin/Super Admin and before the student lookup. A Google-authenticated Instant Seller is sent to the existing seller dashboard instead of being treated as a new tutorial student. Seller code/name/email session labels are populated for compatibility with existing UI. This corrects a role-routing gap in the React callback; the legacy callback did not perform this seller lookup. No seller account was modified or created.


### Generic account redirect role parity — 27 December 2026

Updated `AdminRedirect` to check roles in the same order as login: Admin/Super Admin, Instant Seller, then student. Instant Sellers now reach their seller dashboard. An authenticated account without a student row is sent to the normal registration recovery form rather than the Google-only Complete Profile page. Existing student routing is retained. This is a source-level change; no live account was used to test it.


### Registration recovery role isolation — 27 December 2026

Registration recovery now checks Admin/Super Admin and Instant Seller records before offering a missing-student registration form. Those accounts are routed to their own dashboards; the submit handler also rejects attempts to use an administrator or seller account to create a student row. Role lookup errors stop the flow with an error rather than treating an unavailable role query as a missing account. This is a client-side workflow safeguard, not a replacement for database authorization policies.
