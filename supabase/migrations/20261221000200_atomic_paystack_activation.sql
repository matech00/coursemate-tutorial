-- Atomic, idempotent activation of a CourseMate tutorial payment.
-- This function is callable only by the trusted server-side service_role.
CREATE OR REPLACE FUNCTION public.activate_course_payment(
  p_user_id uuid,
  p_plan text,
  p_amount integer,
  p_reference text,
  p_transaction_id text,
  p_paid_at timestamptz
)
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  v_student public.students%ROWTYPE;
  v_existing public.payments%ROWTYPE;
  v_student_id text;
  v_qr_code text;
BEGIN
  IF p_user_id IS NULL
     OR p_plan IS NULL
     OR p_plan NOT IN ('full', 'monthly')
     OR p_amount IS NULL OR p_amount <= 0
     OR p_reference IS NULL OR length(p_reference) < 8
     OR p_transaction_id IS NULL OR p_transaction_id = '' THEN
    RAISE EXCEPTION 'Invalid payment activation parameters';
  END IF;

  -- Fast idempotency check for an already-applied Paystack reference.
  SELECT * INTO v_existing
  FROM public.payments
  WHERE reference = p_reference;

  IF FOUND THEN
    IF v_existing.user_id = p_user_id
       AND v_existing.plan = p_plan
       AND v_existing.amount = p_amount
       AND v_existing.status = 'successful' THEN
      SELECT student_id INTO v_student_id
      FROM public.students
      WHERE user_id = p_user_id;
      RETURN v_student_id;
    END IF;
    RAISE EXCEPTION 'Payment reference already used';
  END IF;

  -- Lock the student's row so concurrent payment callbacks cannot race.
  SELECT * INTO v_student
  FROM public.students
  WHERE user_id = p_user_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Student record not found';
  END IF;

  -- Recheck after acquiring the student lock.
  SELECT * INTO v_existing
  FROM public.payments
  WHERE reference = p_reference;

  IF FOUND THEN
    IF v_existing.user_id = p_user_id
       AND v_existing.plan = p_plan
       AND v_existing.amount = p_amount
       AND v_existing.status = 'successful' THEN
      RETURN v_student.student_id;
    END IF;
    RAISE EXCEPTION 'Payment reference already used';
  END IF;

  v_student_id := v_student.student_id;

  IF v_student_id IS NULL OR v_student_id = '' THEN
    LOOP
      v_student_id := 'CMT'
        || extract(year FROM (CURRENT_TIMESTAMP AT TIME ZONE 'UTC'))::integer::text
        || lpad((floor(random() * 9000)::integer + 1000)::text, 4, '0');
      EXIT WHEN NOT EXISTS (
        SELECT 1 FROM public.students WHERE student_id = v_student_id
      );
    END LOOP;
  END IF;

  v_qr_code := 'https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=' || v_student_id;

  -- Insert first. Any failure rolls back the student activation as well.
  INSERT INTO public.payments (
    user_id, student_id, amount, plan, reference, transaction_id, status
  ) VALUES (
    p_user_id, v_student.id, p_amount, p_plan, p_reference, p_transaction_id, 'successful'
  );

  UPDATE public.students
  SET payment_status = CASE WHEN p_plan = 'full' THEN 'paid' ELSE 'monthly_active' END,
      student_id = v_student_id,
      qr_code = v_qr_code,
      payment_plan = p_plan,
      paid_at = COALESCE(p_paid_at, CURRENT_TIMESTAMP) AT TIME ZONE 'UTC',
      expires_at = CASE
        WHEN p_plan = 'full' THEN NULL
        ELSE (COALESCE(p_paid_at, CURRENT_TIMESTAMP) + interval '30 days') AT TIME ZONE 'UTC'
      END
  WHERE id = v_student.id;

  RETURN v_student_id;
END;
$function$;

REVOKE ALL ON FUNCTION public.activate_course_payment(uuid, text, integer, text, text, timestamptz)
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.activate_course_payment(uuid, text, integer, text, text, timestamptz)
  TO service_role;
