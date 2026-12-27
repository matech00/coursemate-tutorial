-- Applied directly to Supabase project mbniynyvcxzspjmzgovp on 2026-12-28.
-- This is an operations record, not a generated Supabase migration.
-- The actual DDL was applied through Supabase apply_migration.

REVOKE ALL PRIVILEGES ON TABLE public.sellers FROM anon;
DROP POLICY IF EXISTS sellers_public_directory ON public.sellers;

REVOKE SELECT ON TABLE public.sellers FROM authenticated;
GRANT SELECT (id, name, email, seller_code, created_at, user_id)
ON TABLE public.sellers TO authenticated;

-- Post-change verification:
-- has_table_privilege('anon', 'public.sellers', 'SELECT') = false
-- has_column_privilege('authenticated', 'public.sellers', 'password', 'SELECT') = false
-- has_column_privilege('authenticated', 'public.sellers', 'seller_code', 'SELECT') = true
-- has_column_privilege('authenticated', 'public.sellers', 'name', 'SELECT') = true
