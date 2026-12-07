-- SMART SCHOLAR: safely allow each signed-in user to update only their own
-- personal profile fields. This does NOT allow changing role or active status.

CREATE OR REPLACE FUNCTION public.update_my_profile(
  p_full_name text,
  p_phone text DEFAULT NULL,
  p_job_title text DEFAULT NULL,
  p_avatar_url text DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  saved_profile jsonb;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'You must be signed in to update your profile.';
  END IF;

  UPDATE public.profiles
  SET
    full_name = COALESCE(NULLIF(BTRIM(p_full_name), ''), full_name),
    phone = NULLIF(BTRIM(p_phone), ''),
    job_title = NULLIF(BTRIM(p_job_title), ''),
    avatar_url = NULLIF(p_avatar_url, '')
  WHERE id = auth.uid()
  RETURNING jsonb_build_object(
    'id', id,
    'full_name', full_name,
    'role', role,
    'active', active,
    'phone', phone,
    'job_title', job_title,
    'avatar_url', avatar_url
  ) INTO saved_profile;

  IF saved_profile IS NULL THEN
    RAISE EXCEPTION 'Your profile record was not found.';
  END IF;

  RETURN saved_profile;
END;
$$;

REVOKE ALL ON FUNCTION public.update_my_profile(text, text, text, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.update_my_profile(text, text, text, text) TO authenticated;
