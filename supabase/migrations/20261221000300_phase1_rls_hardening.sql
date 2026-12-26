-- CourseMate Tutorial: Phase 1 RLS hardening.
-- This migration is prepared for review and is NOT applied automatically.
-- Logbook orders and sellers are intentionally deferred to Phase 2 because
-- their current anonymous checkout and seller-directory flows need API/UI changes first.

CREATE SCHEMA IF NOT EXISTS private;
REVOKE ALL ON SCHEMA private FROM PUBLIC, anon, authenticated;
GRANT USAGE ON SCHEMA private TO authenticated;

CREATE OR REPLACE FUNCTION private.is_course_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.admins a
    WHERE a.user_id = auth.uid()
      AND a.role IN ('admin', 'super_admin')
  );
$$;

CREATE OR REPLACE FUNCTION private.is_course_super_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.admins a
    WHERE a.user_id = auth.uid()
      AND a.role = 'super_admin'
  );
$$;

REVOKE ALL ON FUNCTION private.is_course_admin() FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION private.is_course_super_admin() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION private.is_course_admin() TO authenticated;
GRANT EXECUTE ON FUNCTION private.is_course_super_admin() TO authenticated;

-- Remove permissive legacy policies on the tables covered by this phase.
DO $$
DECLARE r record;
BEGIN
  FOR r IN
    SELECT schemaname, tablename, policyname
    FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename IN (
        'admins','announcements','attendance','departments','email_logs',
        'feedback','logbooks','notifications','payments','programs','settings','students'
      )
  LOOP
    EXECUTE format('DROP POLICY %I ON %I.%I', r.policyname, r.schemaname, r.tablename);
  END LOOP;
END;
$$;

ALTER TABLE public.admins ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.announcements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.attendance ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.departments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.email_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.feedback ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.logbooks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.programs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.students ENABLE ROW LEVEL SECURITY;

-- Admin directory: users see their own admin record; admins see the directory.
CREATE POLICY admins_select ON public.admins
FOR SELECT TO authenticated
USING (user_id = auth.uid() OR private.is_course_admin());

CREATE POLICY admins_super_insert ON public.admins
FOR INSERT TO authenticated
WITH CHECK (private.is_course_super_admin());

CREATE POLICY admins_super_update ON public.admins
FOR UPDATE TO authenticated
USING (private.is_course_super_admin())
WITH CHECK (private.is_course_super_admin());

CREATE POLICY admins_super_delete ON public.admins
FOR DELETE TO authenticated
USING (private.is_course_super_admin());

-- Students: self-service profile access, admins retain management access.
CREATE POLICY students_select ON public.students
FOR SELECT TO authenticated
USING (user_id = auth.uid() OR private.is_course_admin());

CREATE POLICY students_insert_own_pending ON public.students
FOR INSERT TO authenticated
WITH CHECK (
  user_id = auth.uid()
  AND COALESCE(payment_status, 'pending') = 'pending'
  AND lower(email) = lower(COALESCE(auth.jwt() ->> 'email', ''))
  AND student_id IS NULL
  AND payment_plan IS NULL
  AND paid_at IS NULL
  AND expires_at IS NULL
  AND qr_code IS NULL
  AND COALESCE(logbook_orders_count, 0) = 0
);

CREATE POLICY students_update_own_or_admin ON public.students
FOR UPDATE TO authenticated
USING (user_id = auth.uid() OR private.is_course_admin())
WITH CHECK (user_id = auth.uid() OR private.is_course_admin());

CREATE POLICY students_admin_delete ON public.students
FOR DELETE TO authenticated
USING (private.is_course_admin());

-- Prevent a student from editing billing/identity fields through a broad row update.
CREATE OR REPLACE FUNCTION private.guard_student_billing_fields()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  IF COALESCE(current_setting('request.jwt.claim.role', true), '') <> 'service_role'
     AND NOT private.is_course_admin()
     AND (
       NEW.payment_status IS DISTINCT FROM OLD.payment_status
       OR NEW.student_id IS DISTINCT FROM OLD.student_id
       OR NEW.payment_plan IS DISTINCT FROM OLD.payment_plan
       OR NEW.paid_at IS DISTINCT FROM OLD.paid_at
       OR NEW.expires_at IS DISTINCT FROM OLD.expires_at
       OR NEW.qr_code IS DISTINCT FROM OLD.qr_code
       OR NEW.is_tutorial_student IS DISTINCT FROM OLD.is_tutorial_student
       OR NEW.logbook_orders_count IS DISTINCT FROM OLD.logbook_orders_count
       OR NEW.user_id IS DISTINCT FROM OLD.user_id
       OR NEW.email IS DISTINCT FROM OLD.email
       OR NEW.created_at IS DISTINCT FROM OLD.created_at
       OR NEW.id IS DISTINCT FROM OLD.id
     )
  THEN
    RAISE EXCEPTION 'Students cannot modify identity, payment, or system-managed fields';
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS guard_student_billing_fields ON public.students;
CREATE TRIGGER guard_student_billing_fields
BEFORE UPDATE ON public.students
FOR EACH ROW EXECUTE FUNCTION private.guard_student_billing_fields();

-- Payments are read-only to browser clients. The service-role payment RPC owns writes.
CREATE POLICY payments_select_own_or_admin ON public.payments
FOR SELECT TO authenticated
USING (user_id = auth.uid() OR private.is_course_admin());

-- Attendance: students can read their own rows; admins manage records.
CREATE POLICY attendance_select_own_or_admin ON public.attendance
FOR SELECT TO authenticated
USING (user_id = auth.uid() OR private.is_course_admin());

CREATE POLICY attendance_admin_manage ON public.attendance
FOR ALL TO authenticated
USING (private.is_course_admin())
WITH CHECK (private.is_course_admin());

-- Announcements: authenticated users can read; admins publish and manage.
CREATE POLICY announcements_select_authenticated ON public.announcements
FOR SELECT TO authenticated
USING (true);

CREATE POLICY announcements_admin_manage ON public.announcements
FOR ALL TO authenticated
USING (private.is_course_admin())
WITH CHECK (private.is_course_admin());

-- Public reference catalogues; only admins can modify them.
CREATE POLICY departments_public_read ON public.departments
FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY departments_admin_manage ON public.departments
FOR ALL TO authenticated
USING (private.is_course_admin()) WITH CHECK (private.is_course_admin());

CREATE POLICY programs_public_read ON public.programs
FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY programs_admin_manage ON public.programs
FOR ALL TO authenticated
USING (private.is_course_admin()) WITH CHECK (private.is_course_admin());

CREATE POLICY logbooks_public_read ON public.logbooks
FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY logbooks_admin_manage ON public.logbooks
FOR ALL TO authenticated
USING (private.is_course_admin()) WITH CHECK (private.is_course_admin());

-- Settings currently contain public operational values (fees and class times), not secrets.
CREATE POLICY settings_public_read ON public.settings
FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY settings_admin_manage ON public.settings
FOR ALL TO authenticated
USING (private.is_course_admin()) WITH CHECK (private.is_course_admin());

-- Feedback remains publicly submittable; only admins can read it.
CREATE POLICY feedback_public_submit ON public.feedback
FOR INSERT TO anon, authenticated
WITH CHECK (
  length(trim(full_name)) BETWEEN 1 AND 120
  AND length(trim(email)) BETWEEN 3 AND 254
  AND length(trim(subject)) BETWEEN 1 AND 160
  AND length(trim(message)) BETWEEN 1 AND 10000
);

CREATE POLICY feedback_admin_read ON public.feedback
FOR SELECT TO authenticated
USING (private.is_course_admin());

-- Email logs are private operational records.
CREATE POLICY email_logs_admin_read ON public.email_logs
FOR SELECT TO authenticated
USING (private.is_course_admin());

-- Notifications are private to each recipient; system writes occur in trusted triggers.
CREATE POLICY notifications_select_own ON public.notifications
FOR SELECT TO authenticated
USING (user_id = auth.uid());

CREATE POLICY notifications_update_own ON public.notifications
FOR UPDATE TO authenticated
USING (user_id = auth.uid())
WITH CHECK (user_id = auth.uid());

-- Replace trigger functions that previously called the removed feedback-email endpoint
-- and embedded an old public anon token in an outbound HTTP request.
CREATE OR REPLACE FUNCTION public.notify_admins_on_feedback()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  INSERT INTO public.notifications (user_id, title, message, type, link)
  SELECT a.user_id,
         'New feedback received',
         'From: ' || NEW.full_name || ' | Subject: ' || NEW.subject,
         'feedback',
         '/admin/feedback.html'
  FROM public.admins a
  WHERE a.user_id IS NOT NULL
    AND a.role IN ('admin', 'super_admin');
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.notify_admins_on_absent_attendance()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_total integer;
  v_present integer;
  v_absent integer;
  v_message text;
BEGIN
  IF TG_OP = 'UPDATE' THEN
    IF OLD.status = 'absent' OR NEW.status IS DISTINCT FROM 'absent' THEN
      RETURN NEW;
    END IF;
  ELSIF NEW.status IS DISTINCT FROM 'absent' THEN
    RETURN NEW;
  END IF;

  SELECT count(*) INTO v_total
  FROM public.students
  WHERE payment_status IN ('paid', 'monthly_active');

  SELECT count(*) INTO v_present
  FROM public.attendance
  WHERE session_date = NEW.session_date AND status = 'present';

  SELECT count(*) INTO v_absent
  FROM public.attendance
  WHERE session_date = NEW.session_date AND status = 'absent';

  v_message := 'Attendance on ' || NEW.session_date::text ||
               ': ' || v_total || ' active students; ' ||
               v_present || ' present; ' || v_absent || ' absent.';

  INSERT INTO public.notifications (user_id, title, message, type, link)
  SELECT a.user_id, 'Attendance update', v_message, 'info', '/admin/attendance.html'
  FROM public.admins a
  WHERE a.user_id IS NOT NULL
    AND a.role IN ('admin', 'super_admin');

  RETURN NEW;
END;
$$;

-- These are trigger-only functions; normal API roles must not invoke them directly.
REVOKE ALL ON FUNCTION public.notify_admins_on_feedback() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.notify_admins_on_absent_attendance() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION private.guard_student_billing_fields() FROM PUBLIC, anon, authenticated;

-- The summary routine is not a browser RPC. Keep it unavailable to anon/authenticated.
REVOKE ALL ON FUNCTION public.send_attendance_summary() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.send_attendance_summary() TO service_role;

-- Restrict the legacy super-admin helper to authenticated callers and a safe boolean result.
CREATE OR REPLACE FUNCTION public.is_super_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY INVOKER
SET search_path = ''
AS $body$
  SELECT private.is_course_super_admin();
$body$;
REVOKE ALL ON FUNCTION public.is_super_admin() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_super_admin() TO authenticated;

-- A notification recipient may mark a notification read, but cannot rewrite its content or owner.
REVOKE UPDATE ON public.notifications FROM authenticated;
GRANT SELECT ON public.notifications TO authenticated;
GRANT UPDATE (is_read) ON public.notifications TO authenticated;

-- Keep the attendance summary routine on a fixed search path and schema-qualify every object.
CREATE OR REPLACE FUNCTION public.send_attendance_summary()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $body$
DECLARE
  total_students integer;
  present_count integer;
  absent_count integer;
  today_date date := CURRENT_DATE;
  admin_record record;
  summary_message text;
  summary_title text;
BEGIN
  SELECT count(*) INTO total_students
  FROM public.students
  WHERE payment_status IN ('paid', 'monthly_active');

  SELECT count(*) INTO present_count
  FROM public.attendance
  WHERE session_date = today_date AND status = 'present';

  SELECT count(*) INTO absent_count
  FROM public.attendance
  WHERE session_date = today_date AND status = 'absent';

  summary_title := 'Daily Attendance Summary';
  summary_message := 'Today: ' || total_students || ' Students. Present: ' ||
                     present_count || ' | Absent: ' || absent_count;

  FOR admin_record IN
    SELECT user_id, email
    FROM public.admins
    WHERE user_id IS NOT NULL
  LOOP
    INSERT INTO public.notifications (user_id, title, message, created_at, type, link)
    VALUES (
      admin_record.user_id,
      summary_title,
      summary_message,
      now(),
      'info',
      '/admin/attendance.html'
    );

    IF admin_record.email IS NOT NULL THEN
      PERFORM net.http_post(
        url := 'https://mbniynyvcxzspjmzgovp.supabase.co/functions/v1/send-admin-summary',
        headers := jsonb_build_object('Content-Type', 'application/json'),
        body := jsonb_build_object(
          'to', admin_record.email,
          'subject', summary_title,
          'message', summary_message
        )
      );
    END IF;
  END LOOP;
END;
$body$;
REVOKE ALL ON FUNCTION public.send_attendance_summary() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.send_attendance_summary() TO service_role;

-- The existing auth trigger must not trust user-editable raw_user_meta_data to create admins.
CREATE OR REPLACE FUNCTION public.handle_new_admin_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION public.handle_new_admin_user() FROM PUBLIC, anon, authenticated;

-- Event-trigger maintenance function is not an RPC surface.
REVOKE ALL ON FUNCTION public.rls_auto_enable() FROM PUBLIC, anon, authenticated;
