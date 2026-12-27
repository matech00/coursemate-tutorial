-- CourseMate student avatar bucket hardening
-- Applied to the hosted Supabase project with migration: restrict_student_avatar_uploads
-- Keep the bucket public because existing profile pages use getPublicUrl() for avatar display.
-- Storage object RLS remains responsible for limiting uploads/deletes to the user's own
-- avatars/avatar_<auth.uid()>_* objects; public reads are scoped to the avatars/ prefix.
UPDATE storage.buckets
SET
  file_size_limit = 2097152,
  allowed_mime_types = ARRAY['image/jpeg']::text[]
WHERE id = 'students';

-- Expected result:
-- public = true (preserves current avatar URL behavior)
-- file_size_limit = 2 MiB
-- allowed_mime_types = {image/jpeg}
