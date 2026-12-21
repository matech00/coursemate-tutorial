-- Prevent public signup metadata from creating privileged admin records.
-- Trusted server-side admin provisioning writes to public.admins explicitly.
CREATE OR REPLACE FUNCTION public.handle_new_admin_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
BEGIN
  -- raw_user_meta_data is user-editable and must never grant privileges.
  -- This trigger intentionally does not create admin records.
  RETURN NEW;
END;
$function$;

REVOKE ALL ON FUNCTION public.handle_new_admin_user() FROM PUBLIC, anon, authenticated;
