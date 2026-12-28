# Database Function and Trigger Security Audit — 2026-12-28

## Scope
Read-only inspection of PostgreSQL routines in `public` and `private`, trigger registrations, event triggers, views, and extension/job references in the CourseMate Supabase project. No records were modified and no trigger/function was invoked.

## Findings

### Privileged functions
- All inspected `SECURITY DEFINER` routines in `public` and `private` have an explicit `search_path`; none uses an implicit caller-controlled default.
- No inspected `SECURITY DEFINER` routine is executable by `anon`.
- `private.is_course_admin()` and `private.is_course_super_admin()` are executable by `authenticated`, but are in the non-exposed `private` schema, have an empty search path, and derive authorization from `auth.uid()` plus the server-managed `public.admins` table.
- `public.activate_course_payment(...)` is executable only by `service_role` (and owner). It is SECURITY DEFINER with an empty search path and validates required parameters, plan, amount, and payment reference before updating payment/student state. Its security still depends on the server-side caller verifying the payment with the payment provider before invoking it; no client-side execute grant exists.
- `public.consume_api_rate_limit(...)` is executable only by `service_role` (and owner). It validates bounds and writes to the rate-limit table. Its search path currently includes `public` after `pg_catalog`; all application table references in its body are schema-qualified, and untrusted roles do not have CREATE on `public`. No immediate privilege-escalation path was identified.
- `public.send_attendance_summary()` is executable only by `service_role` (and owner). It inserts admin notifications and sends outbound HTTP requests through `pg_net`; do not invoke casually. It has an empty search path.
- Trigger-only SECURITY DEFINER routines have no direct execute grant to `anon` or `authenticated`.

### Triggers and event triggers
- The student billing-field guard is enabled and runs before updates to `public.students`. It blocks non-admin/non-service-role changes to payment, identity, and system-managed fields.
- Attendance-absence and feedback triggers are enabled. They insert in-app notifications for admins; they do not send email directly.
- The auth-user-created trigger currently calls a no-op function that simply returns `NEW`. It is not an exposure because it has no client execute grant, but it appears to be legacy/unused behavior and should only be removed after confirming no intended provisioning workflow depends on it.
- The `ensure_rls` event trigger is enabled. Its SECURITY DEFINER function uses `search_path=pg_catalog`, limits itself to newly created tables in `public`, and enables RLS. The event-trigger function is not client-executable.
- Remaining listed triggers belong to Supabase-managed Realtime and Storage schemas and were not changed.

### Views and scheduled jobs
- No views or materialized views were found in `public` or `private`.
- The project has `pg_net` version 0.20.4 installed in `public`.
- The database does not expose a `cron.job` relation in the current project, so no pg_cron job inventory was available. The legacy attendance-summary function is not registered as a database trigger in the inspected trigger inventory.
- The attendance-summary function references `net.http_post`. Moving `pg_net` out of `public` without dependency-aware review could break this function. Keep the extension-schema warning open until all dependencies and the supported relocation procedure are confirmed.

## Result
No unauthenticated execution path to the inspected privileged routines was found. No database DDL or data changes were made in this audit. Outstanding work is to review the exact Vercel API caller for payment activation, confirm the legacy auth trigger's intended status, and plan a safe `pg_net` schema remediation. Authenticated end-to-end browser permission tests remain outstanding.

## Safety
No payment, email, notification, attendance, order, or destructive function was invoked during this audit.
