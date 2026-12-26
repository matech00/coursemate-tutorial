-- CourseMate Tutorial: Phase 2 seller and logbook order access control.
-- Review-only migration. Do not apply to production until approved.
-- Phase 1 (20261221000300_phase1_rls_hardening.sql) must run first.

DO $$
DECLARE r record;
BEGIN
  FOR r IN
    SELECT schemaname, tablename, policyname
    FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename IN ('sellers', 'logbook_orders')
  LOOP
    EXECUTE format('DROP POLICY %I ON %I.%I', r.policyname, r.schemaname, r.tablename);
  END LOOP;
END;
$$;

ALTER TABLE public.sellers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.logbook_orders ENABLE ROW LEVEL SECURITY;

-- Seller passwords are managed by Supabase Auth. The old plaintext column is
-- obsolete; clear its historical contents and make it nullable for compatibility.
ALTER TABLE public.sellers ALTER COLUMN password DROP NOT NULL;
UPDATE public.sellers SET password = NULL WHERE password IS NOT NULL;

-- Public buyers need only the seller display name and referral code.
REVOKE ALL ON public.sellers FROM anon;
GRANT SELECT (name, seller_code) ON public.sellers TO anon;
-- Browser clients only need the seller fields used by the React UI.
-- Keep the legacy password column and other internal fields unreadable.
REVOKE ALL ON public.sellers FROM authenticated;
GRANT SELECT (id, name, email, seller_code, created_at) ON public.sellers TO authenticated;
GRANT UPDATE (name, email, seller_code) ON public.sellers TO authenticated;
GRANT DELETE ON public.sellers TO authenticated;

CREATE POLICY sellers_public_directory
ON public.sellers
FOR SELECT TO anon
USING (true);

CREATE POLICY sellers_select_own_or_admin
ON public.sellers
FOR SELECT TO authenticated
USING (user_id = auth.uid() OR private.is_course_admin());

CREATE POLICY sellers_admin_manage
ON public.sellers
FOR ALL TO authenticated
USING (private.is_course_super_admin())
WITH CHECK (private.is_course_super_admin());

-- Browser clients must not insert or update orders. Trusted server endpoints
-- create orders, verify Paystack, and mark seller handovers using service_role.
REVOKE ALL ON public.logbook_orders FROM anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.logbook_orders TO authenticated;

CREATE POLICY logbook_orders_admin_select
ON public.logbook_orders
FOR SELECT TO authenticated
USING (private.is_course_admin());

CREATE POLICY logbook_orders_admin_insert
ON public.logbook_orders
FOR INSERT TO authenticated
WITH CHECK (private.is_course_admin());

CREATE POLICY logbook_orders_admin_update
ON public.logbook_orders
FOR UPDATE TO authenticated
USING (private.is_course_admin())
WITH CHECK (private.is_course_admin());

CREATE POLICY logbook_orders_super_delete
ON public.logbook_orders
FOR DELETE TO authenticated
USING (private.is_course_super_admin());

CREATE POLICY logbook_orders_seller_read_own
ON public.logbook_orders
FOR SELECT TO authenticated
USING (
  EXISTS (
    SELECT 1
    FROM public.sellers s
    WHERE s.user_id = auth.uid()
      AND s.seller_code = logbook_orders.referrer_code
  )
);

-- Reassert the intended privileges for the service and browser roles.
GRANT ALL ON public.sellers TO service_role;
GRANT ALL ON public.logbook_orders TO service_role;
