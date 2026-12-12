CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id
      AND role = _role
      AND _user_id = (SELECT auth.uid())
  )
$$;

DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public'
      AND roles && ARRAY['public', 'anon']::name[]
      AND concat(qual, ' ', with_check) ~ '(^|[^A-Za-z0-9_.]|public\.)has_role\('
  ) THEN
    RAISE EXCEPTION 'Role lookup policies must apply only to authenticated callers';
  END IF;
END
$$;
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated, service_role;

DO $$
DECLARE
  subject uuid;
  subject_role public.app_role;
BEGIN
  IF has_function_privilege('anon', 'public.has_role(uuid,public.app_role)', 'EXECUTE') THEN
    RAISE EXCEPTION 'Anonymous role lookups must be denied';
  END IF;
  IF NOT has_function_privilege('authenticated', 'public.has_role(uuid,public.app_role)', 'EXECUTE') THEN
    RAISE EXCEPTION 'Authenticated role lookups must remain available';
  END IF;
  SELECT user_id, role INTO subject, subject_role FROM public.user_roles LIMIT 1;
  IF subject IS NOT NULL THEN
    PERFORM set_config('request.jwt.claim.sub', subject::text, true);
    IF NOT public.has_role(subject, subject_role) THEN
      RAISE EXCEPTION 'Own role lookup must preserve existing roles';
    END IF;
    PERFORM set_config('request.jwt.claim.sub', gen_random_uuid()::text, true);
    IF public.has_role(subject, subject_role) THEN
      RAISE EXCEPTION 'Other account role lookup must not disclose roles';
    END IF;
  END IF;
  PERFORM set_config('request.jwt.claim.sub', '', true);
END
$$;