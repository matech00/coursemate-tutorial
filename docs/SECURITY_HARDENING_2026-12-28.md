# CourseMate database security hardening — 2026-12-28

Target: Supabase project `coursemate-tutorial`. These operations were applied to the live database while CourseMate application work remains isolated on the GitHub `react-migration` branch. No changes were made to GitHub `main`, the production deployment, or production URL.

## Applied database changes

### 1. Revoke direct TRUNCATE access from application roles
Migration: `revoke_public_role_truncate_access`

```sql
REVOKE TRUNCATE ON ALL TABLES IN SCHEMA public FROM anon, authenticated;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public
REVOKE TRUNCATE ON TABLES FROM anon, authenticated;
```

Reason: direct privilege inspection found that `anon` and `authenticated` had table-level TRUNCATE privileges on exposed public tables. TRUNCATE bypasses row-level security policies, so RLS alone cannot protect against it.

Verification: checked every ordinary table in `public`. `anon_can_truncate` and `authenticated_can_truncate` are false for all 15 tables. `service_role` retains its existing privileges.

### 2. Optimize RLS auth-function evaluation
Migration: `optimize_rls_auth_policy_evaluation`

Recreated the affected policies using scalar subqueries around `auth.uid()` and the private admin-check helpers. This preserves the original row predicates while allowing Postgres to evaluate request-level identity/admin checks once per statement rather than once per candidate row.

Affected policies:
- `admins.admins_select`
- `attendance.attendance_select_own_or_admin`
- `logbook_orders.logbook_orders_seller_read_own`
- `notifications.notifications_select_own`
- `notifications.notifications_update_own`
- `payments.payments_select_own_or_admin`
- `sellers.sellers_select_own_or_admin`
- `students.students_insert_own_pending`
- `students.students_select`
- `students.students_update_own_or_admin`

### 3. Finish JWT init-plan optimization for student registration
Migration: `finish_students_rls_jwt_initplan`

Adjusted the student insert policy to use `(SELECT auth.jwt()) ->> 'email'`, matching Supabase's documented init-plan pattern.

Verification: the Supabase performance advisor no longer reports the `auth_rls_initplan` warning.

### 4. Consolidate overlapping permissive RLS policies
Migration: `consolidate_permissive_rls_policies`

Split seven admin `FOR ALL` policies into equivalent INSERT, UPDATE, and DELETE policies, leaving the existing dedicated SELECT policies to handle reads. Combined the two logbook-order SELECT paths into one policy that allows either a course admin or the owning seller to read the matching orders.

Tables updated: `announcements`, `attendance`, `departments`, `logbooks`, `programs`, `settings`, `sellers`, and `logbook_orders`.

Verification: the Supabase performance advisor no longer reports the `multiple_permissive_policies` warning. The four foreign-key index findings were handled in a later migration described below.

## Remaining findings / deferred work

- Leaked-password protection remains unavailable on the project's current Supabase plan; the advisor warning is expected until the plan supports it.
- `pg_net` remains installed in `public`. It was not moved because the legacy `public.send_attendance_summary()` function references its `net` API; moving the extension without a dependency-aware migration could break that function.
- The `api_rate_limits` table intentionally has RLS enabled with no client policies and no `anon` / `authenticated` table grants. Its RPC is restricted to the server-side `service_role`.
### 5. Add missing foreign-key indexes
Migration: `add_missing_foreign_key_indexes`

Created and verified these indexes:
- `public.announcements(sent_by)` — `idx_announcements_sent_by`
- `public.attendance(user_id)` — `idx_attendance_user_id`
- `public.payments(student_id)` — `idx_payments_student_id`
- `public.programs(department_id)` — `idx_programs_department_id`

Verification: the Supabase performance advisor no longer reports any unindexed foreign keys. It now reports six unused-index notices. This includes the four newly created indexes and two pre-existing indexes; these notices can be expected before real query workloads exercise the indexes. No indexes were dropped.

- Six indexes are currently marked unused by the advisor. This is not proof that they are redundant; they were retained pending representative workload and usage-statistics review.
- No authenticated end-to-end browser tests were run as part of these database operations. Student, seller, admin, and super-admin workflows still require role-based testing.

The security advisor currently reports no critical findings. The performance advisor no longer reports RLS init-plan, overlapping permissive-policy, or unindexed-foreign-key findings. Its remaining warnings are leaked-password protection (plan-gated) and `pg_net` being in `public`; the RLS-without-policy notice for `api_rate_limits` is intentional and backed by zero client grants.

No rows were deleted or modified. No payments, emails, notifications, or orders were triggered.
