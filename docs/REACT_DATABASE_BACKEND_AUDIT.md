# CourseMate Database and Backend Integration Audit

**Repository:** `matech00/coursemate-tutorial`  
**Branch:** `react-migration`  
**Supabase project:** `mbniynyvcxzspjmzgovp`  
**Audit date:** 28 December 2026  
**Scope:** Live database RLS and grants, security-definer functions and triggers, Storage policies, deployed Edge Functions, and React/Vercel backend integration.

## Executive result

The React/Vercel API layer generally uses the safer pattern: it validates the Supabase user token, checks the relevant admin role or record ownership, and uses the service-role key only on the server. The frontend Supabase client contains only the public anon key.

However, the connected Supabase project has deployed Edge Functions outside the current repository's API architecture. Several of those functions use privileged credentials or send email without checking that the caller is an administrator. The most serious example, `clever-processor`, can invite an email address and insert an `admin` record using the service-role key. The function has platform JWT verification enabled, but its handler does not authenticate the caller or check an admin role. A valid JWT check is not an admin authorization check.

A second significant issue is the anonymous SELECT policy on `public.sellers`: it grants public access to every column in the table, not just the seller name and code used by the public seller directory. The table includes email, user ID and a legacy password column. At the time of this audit there are two seller rows and neither has a non-empty password value, so this audit does **not** establish that a password has been exposed. It does establish unnecessary public access to seller personal data and a latent exposure if that column is ever populated.

**Release assessment:** Do not treat the live backend as security-cleared until the Edge Function authorization gaps and public seller-table access have been addressed and verified. No live database or function changes were made during this audit.

## 1. Critical: deployed Edge Functions lack role authorization

All 18 deployed functions returned by the project inventory were ACTIVE and had `verify_jwt=true`. That platform setting requires a valid JWT before the handler runs. It does not prove that the caller is an Admin or Super Admin. The current Supabase documentation describes the platform JWT check as a first authentication layer; the handler must still apply authorization appropriate to its privileged work.

### Confirmed high-risk functions

| Function | Deployed version | Confirmed source behavior | Finding |
|---|---:|---|---|
| `clever-processor` | 6 | Uses `SUPABASE_SERVICE_ROLE_KEY`, calls `auth.admin.inviteUserByEmail`, then inserts an `admins` row with role `admin`. No caller identity or admin-role check in the handler. | **Critical privilege escalation.** A caller who passes the gateway JWT check can attempt to create an administrator. |
| `send-gmail` | 5 | Sends email through a configured Gmail account to caller-supplied recipients, subject and message. No caller identity or role check in the handler. | **High email-abuse risk.** |
| `swift-action` | 6 | Uses the service-role key to read administrator emails and trigger admin magic-link emails with caller-supplied feedback content. No caller identity or role check in the handler. | **High privileged email-trigger risk.** |
| `send-attendance-notification` | 7 | Uses the service-role key to read active students and attendance, insert notifications, and send email to absent students and administrators. No caller identity or role check in the handler. | **High mass-notification abuse risk.** |
| `send-admin-summary` | 9 | Accepts caller-supplied recipient, subject and message and forwards them to an external Google Apps Script. No caller identity or role check in the handler. | **High arbitrary outbound-message risk.** |
| `super-task`, `quick-processor`, `super-endpoint`, `swift-responder` | 6, 6, 6, 6 | Deployed variants of attendance-processing logic; source uses privileged service credentials and email functionality without an explicit admin-role check. | **High risk; duplicate privileged endpoints.** |

The repository search did not find current frontend calls to Supabase Edge Functions. The React application instead uses Vercel API routes such as `/api/invite-admin` and `/api/send-notifications`, which perform server-side role checks. This suggests the listed Edge Functions may be legacy or orphaned deployments, but absence of a repository reference does not prove that no external caller or scheduled integration uses them.

Other active functions include template or user-scoped variants (`super-processor`, `rapid-action`, `super-responder`, `super-worker`, `rapid-function`, `bright-task`) and additional service-role prototypes (`rapid-api`, `hyper-handler`). These need an owner/use inventory before any retirement decision.

### Required remediation

1. Immediately identify any external scheduler, script, manual process or integration that invokes these functions.
2. For each retained privileged function, validate the bearer token inside the handler using Supabase Auth, look up the caller's `admins.role`, and require the precise role needed (Super Admin for admin invitations; Admin or Super Admin for attendance notifications).
3. Validate and bound every request field, recipient list and batch size. Add durable rate limits and audit logging for outbound email/notification actions.
4. Disable or remove unused legacy duplicates only after confirming they have no external callers.
5. Re-test with an ordinary authenticated account and a Super Admin account. Ordinary users must receive 403 for privileged actions.

Do not rely on `verify_jwt=true`, CORS, or a hidden function URL as authorization.

## 2. High: anonymous users can SELECT the full sellers table

Live database state:

- `public.sellers` has RLS enabled.
- `anon` has table-level SELECT permission.
- Policy `sellers_public_directory` grants `SELECT` to `anon` with `USING (true)`.
- The table columns include `id`, `name`, `email`, `password`, `seller_code`, `created_at`, and `user_id`.
- Two seller records currently exist; zero have a non-empty `password` value.

The policy exposes more than the public directory requires. The React quick-buy flow uses the Vercel GET endpoint `/api/create-logbook-order`, which selects only `seller_code,name` using the server-side client. The Super Admin UI reads the safe seller fields it needs. There is no reason for anonymous clients to read the base sellers table directly.

### Required remediation

- Revoke anonymous SELECT on `public.sellers`.
- Keep public seller-directory access through the existing Vercel endpoint, or a dedicated safe view containing only public fields.
- Review authenticated column privileges so seller and admin screens can read only the fields they require. Do not expose the legacy `password` column.
- Confirm the public directory still works after the change and that anonymous direct REST queries to `public.sellers` are denied.

No seller data or grants were changed during this audit.

## 3. Student billing fields: database trigger currently provides protection

The `students_update_own_or_admin` RLS policy permits a user to update their own student row, and the authenticated role has broad table UPDATE permission. On its own, that would be too permissive for payment and identity fields.

The live database also has a `BEFORE UPDATE` trigger named `guard_student_billing_fields`. Its function rejects non-service-role, non-admin updates to payment status, student ID, payment plan, paid/expiry timestamps, QR code, tutorial eligibility, logbook count, user ID, email, creation time and row ID. The ordinary profile fields used by `StudentSettings` remain editable.

This trigger currently blocks the suspected direct payment-status modification. Do not remove it or replace it without an equivalent tested control. A future hardening pass should consider column-level grants as defense in depth, but must preserve the existing profile-edit workflow and admin operations.

## 4. Other RLS and table-grant observations

- `payments` has broad authenticated table grants, but its live RLS policy is SELECT-only; no authenticated INSERT, UPDATE or DELETE policy was found. Payment writes are intended to go through the server-side verification and activation path.
- `logbook_orders` has Admin/Super Admin management policies and a seller-own-order SELECT policy. Guest order creation and payment verification use server-side Vercel APIs with the service-role client.
- `admins` mutations are constrained by the private Super Admin helper functions and corresponding RLS policies.
- Public reads on `departments`, `programs`, `logbooks` and `settings` are intentional for the current catalogue/configuration use. The current settings keys are fee and class-schedule values; no secret setting key was found.
- The `feedback` table allows bounded public INSERT through an RLS policy. It does not provide durable anti-automation or rate limiting by itself.
- Multiple permissive SELECT policies and repeated per-row auth function evaluation remain performance warnings. These should be optimized only after preserving the current policy semantics.

## 5. Storage review

The `students` Storage bucket is public. Its object policies allow public reads only for the `avatars/` folder and restrict authenticated uploads/deletes to filenames prefixed with the caller's user ID. This matches the current public-avatar use case.

The bucket has no configured file-size limit or allowed MIME-type list. The React client checks image type and compresses files, but client-side validation can be bypassed. Configure server-enforced size and image MIME restrictions after confirming the intended avatar formats and maximum size. Do not make the bucket private without first changing the public avatar URL flow.

## 6. Public endpoint abuse controls

The current Vercel API architecture includes guest-facing order creation, order lookup and feedback submission. Input validation and HTML escaping are present in the reviewed handlers, but durable rate limiting and anti-automation controls remain outstanding. CORS is not a rate limiter and does not prevent direct HTTP requests.

Recommended order of work:

1. Add an atomic, durable rate limiter to guest order creation, order lookup and feedback email delivery.
2. Keep generic order-lookup responses to reduce enumeration.
3. Add idempotency and concurrency tests for guest order creation and payment-reference assignment.
4. Add operational caps and audit logs for bulk Admin notification/email requests.

No guest orders, payments, feedback emails or notifications were created during this audit.

## 7. Current Supabase advisor findings

The live `get_issues` checks completed for security, performance and health. Findings include:

### Security warnings
- Leaked-password protection is disabled.
- `pg_net` is installed in the `public` schema. The database also contains a legacy `send_attendance_summary()` function that references `net.http_post`; inspect and resolve its dependency before moving the extension. Supabase's December 2026 changelog notes that revoking pg_net access from anon/authenticated now persists, but that does not remove the schema-placement advisor warning.

### Performance warnings
- 10 RLS policies re-evaluate auth/current-setting functions per row.
- 8 tables have multiple permissive SELECT policies.
- 4 foreign keys lack covering indexes.
- 2 indexes are reported unused.

These are not all security vulnerabilities. Prioritize the access-control findings first; optimize policy expressions and indexes in a separate tested change set.

## 8. Safe implementation sequence

1. Inventory and secure/retire the active Edge Functions listed above. This is the first priority.
2. Remove anonymous base-table SELECT from `public.sellers`, retaining the safe public directory endpoint.
3. Add Storage bucket size/MIME restrictions without breaking avatar uploads.
4. Implement durable guest-endpoint rate limiting.
5. Prepare a policy-by-policy RLS optimization migration with rollback SQL.
6. Enable leaked-password protection after confirming the desired Auth policy.
7. Resolve the `pg_net` schema warning only after mapping the legacy function and any external callers.

Every live change needs a reviewed migration/deployment, a rollback plan and post-change verification. Do not merge this React branch into `main` or change the production URL as part of this audit.

## Verification and safety record

- [x] Read current public-schema table definitions and RLS enablement.
- [x] Read all public-schema RLS policy definitions.
- [x] Read anon/authenticated table grants and sensitive seller column names.
- [x] Inspect student billing trigger and its function definition.
- [x] Inspect public Storage bucket configuration and object policies.
- [x] Inventory all 18 ACTIVE deployed Edge Functions and inspect privileged/email-related function source.
- [x] Inspect current React/Vercel API paths for admin invitations, attendance notifications and seller directory access.
- [x] Retrieve current Supabase security/performance/health advisor findings.
- [ ] Confirm external callers/schedulers for deployed Edge Functions.
- [ ] Secure or retire privileged Edge Functions.
- [ ] Remove anonymous sellers-table SELECT and verify safe directory access.
- [ ] Apply and verify approved Storage and rate-limit hardening.
- [ ] Browser/API security tests with ordinary-user, Admin and Super Admin test accounts.

**No live Supabase schema, RLS policy, grant, Auth setting, Storage bucket, Edge Function or user record was changed. No function was invoked. No emails, invitations, notifications, orders or payments were sent or created.**