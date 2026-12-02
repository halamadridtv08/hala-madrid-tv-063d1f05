CREATE SCHEMA IF NOT EXISTS security_private;
REVOKE ALL ON SCHEMA security_private FROM PUBLIC;
GRANT USAGE ON SCHEMA security_private TO authenticated,service_role;
CREATE OR REPLACE FUNCTION security_private.has_verified_session_2fa() RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public,pg_temp AS $$ SELECT EXISTS(SELECT 1 FROM public.two_factor_sessions t WHERE t.user_id=auth.uid() AND t.session_id::text=auth.jwt()->>'session_id' AND t.expires_at>now()); $$;
REVOKE EXECUTE ON FUNCTION security_private.has_verified_session_2fa() FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION security_private.has_verified_session_2fa() TO authenticated,service_role;
ALTER POLICY "Only admins can access login attempts" ON public.login_attempts USING (public.has_role(auth.uid(),'admin') AND (NOT public.has_totp_enabled() OR security_private.has_verified_session_2fa())) WITH CHECK (public.has_role(auth.uid(),'admin') AND (NOT public.has_totp_enabled() OR security_private.has_verified_session_2fa()));
DO $$ DECLARE definition text; BEGIN SELECT pg_get_functiondef('public.get_login_attempts_with_audit(integer,integer,text)'::regprocedure) INTO definition; definition:=replace(definition,'public.has_verified_session_2fa()','security_private.has_verified_session_2fa()'); EXECUTE definition; END $$;
DROP FUNCTION public.has_verified_session_2fa();