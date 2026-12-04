-- Optional Supabase SQL setup for timed Physix Pro grants (run once in Supabase Dashboard -> SQL Editor)
-- Adds `premium_lidz` (expiration timestamp) and helper RPCs callable by service_role or inside SQL Editor.

ALTER TABLE public.profili
  ADD COLUMN IF NOT EXISTS premium_lidz timestamptz;

CREATE OR REPLACE FUNCTION public.grant_premium_by_email(target_email text, months integer DEFAULT 1)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth
AS $$
DECLARE
  v_user_id uuid;
  v_current_until timestamptz;
  v_is_premium boolean;
  v_new_until timestamptz;
BEGIN
  IF months IS NULL OR months < 1 OR months > 24 THEN
    RAISE EXCEPTION 'months must be between 1 and 24';
  END IF;

  SELECT id INTO v_user_id
  FROM auth.users
  WHERE lower(email) = lower(trim(target_email))
  LIMIT 1;

  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'User with email % not found', target_email;
  END IF;

  SELECT premium, premium_lidz INTO v_is_premium, v_current_until
  FROM public.profili
  WHERE id = v_user_id;

  IF COALESCE(v_is_premium, false) AND v_current_until IS NOT NULL AND v_current_until > now() THEN
    v_new_until := v_current_until + make_interval(months => months);
  ELSE
    v_new_until := now() + make_interval(months => months);
  END IF;

  INSERT INTO public.profili (id, premium, premium_lidz)
  VALUES (v_user_id, true, v_new_until)
  ON CONFLICT (id) DO UPDATE
    SET premium = true,
        premium_lidz = v_new_until;

  RETURN jsonb_build_object(
    'ok', true,
    'user_id', v_user_id,
    'email', lower(trim(target_email)),
    'premium', true,
    'premium_lidz', v_new_until
  );
END;
$$;

REVOKE ALL ON FUNCTION public.grant_premium_by_email(text, integer) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.grant_premium_by_email(text, integer) TO service_role;

CREATE OR REPLACE FUNCTION public.revoke_premium_by_email(target_email text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth
AS $$
DECLARE
  v_user_id uuid;
BEGIN
  SELECT id INTO v_user_id
  FROM auth.users
  WHERE lower(email) = lower(trim(target_email))
  LIMIT 1;

  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'User with email % not found', target_email;
  END IF;

  INSERT INTO public.profili (id, premium, premium_lidz)
  VALUES (v_user_id, false, NULL)
  ON CONFLICT (id) DO UPDATE
    SET premium = false,
        premium_lidz = NULL;

  RETURN jsonb_build_object(
    'ok', true,
    'user_id', v_user_id,
    'email', lower(trim(target_email)),
    'premium', false
  );
END;
$$;

REVOKE ALL ON FUNCTION public.revoke_premium_by_email(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.revoke_premium_by_email(text) TO service_role;
