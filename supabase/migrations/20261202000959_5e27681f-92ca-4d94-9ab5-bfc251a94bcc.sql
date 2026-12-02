REVOKE EXECUTE ON FUNCTION public.get_encryption_key() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_encryption_key() TO service_role;
REVOKE EXECUTE ON FUNCTION public.get_admin_emails() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_admin_emails() TO service_role;
REVOKE EXECUTE ON FUNCTION public.check_rate_limit(text,text,integer,integer,integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.check_rate_limit(text,text,integer,integer,integer) TO service_role;
CREATE OR REPLACE FUNCTION public.archive_expired_stories_authorization() RETURNS trigger LANGUAGE plpgsql SECURITY INVOKER SET search_path=public,pg_temp AS $$ BEGIN RETURN NEW; END; $$;
DO $$ DECLARE definition text; BEGIN
 SELECT pg_get_functiondef('public.archive_expired_stories()'::regprocedure) INTO definition;
 definition := replace(definition, 'BEGIN', E'BEGIN\n  IF current_user NOT IN (''postgres'', ''service_role'') AND NOT public.has_role(auth.uid(), ''admin'') THEN RAISE EXCEPTION ''Access denied''; END IF;');
 -- SECURITY DEFINER current_user is the owner: use request identity instead.
 definition := replace(definition, 'current_user NOT IN (''postgres'', ''service_role'')', '(auth.role() IS NOT NULL AND auth.role() <> ''service_role'')');
 EXECUTE definition;
END $$;
REVOKE EXECUTE ON FUNCTION public.archive_expired_stories() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.archive_expired_stories() TO authenticated, service_role;
ALTER POLICY "Moderators can create and submit flash news" ON public.flash_news WITH CHECK (
 public.has_role(auth.uid(),'admin') OR (public.has_role(auth.uid(),'moderator') AND status IN ('draft','pending') AND is_published IS NOT TRUE AND approved_by IS NULL AND approved_at IS NULL)
);
ALTER POLICY "Only admins can access login attempts" ON public.login_attempts USING (
 public.has_role(auth.uid(),'admin') AND (NOT public.has_totp_enabled() OR public.has_verified_2fa(auth.uid()))
) WITH CHECK (
 public.has_role(auth.uid(),'admin') AND (NOT public.has_totp_enabled() OR public.has_verified_2fa(auth.uid()))
);
DO $$ DECLARE definition text; BEGIN
 SELECT pg_get_functiondef('public.get_login_attempts_with_audit(integer,integer,text)'::regprocedure) INTO definition;
 definition := replace(definition, 'BEGIN', E'BEGIN\n  IF public.has_totp_enabled() AND NOT public.has_verified_2fa(auth.uid()) THEN RAISE EXCEPTION ''Two-factor verification required''; END IF;');
 EXECUTE definition;
END $$;