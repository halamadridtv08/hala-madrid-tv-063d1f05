REVOKE EXECUTE ON FUNCTION public.check_login_blocked(text,text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.check_login_blocked(text,text) TO service_role;
ALTER TABLE public.two_factor_sessions ADD COLUMN IF NOT EXISTS session_id uuid;
CREATE OR REPLACE FUNCTION public.internal_record_session_2fa_verification(p_user_id uuid,p_session_id uuid,p_ttl_minutes integer DEFAULT 480) RETURNS timestamptz LANGUAGE plpgsql SECURITY DEFINER SET search_path=public,pg_temp AS $$ DECLARE expires timestamptz := now()+make_interval(mins=>GREATEST(1,LEAST(p_ttl_minutes,1440))); BEGIN
 IF p_user_id IS NULL OR p_session_id IS NULL THEN RAISE EXCEPTION 'Session required'; END IF;
 DELETE FROM public.two_factor_sessions WHERE expires_at<now();
 INSERT INTO public.two_factor_sessions(user_id,session_id,expires_at) VALUES(p_user_id,p_session_id,expires);
 RETURN expires;
END $$;
REVOKE EXECUTE ON FUNCTION public.internal_record_session_2fa_verification(uuid,uuid,integer) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.internal_record_session_2fa_verification(uuid,uuid,integer) TO service_role;
CREATE OR REPLACE FUNCTION public.has_verified_session_2fa() RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public,pg_temp AS $$
 SELECT EXISTS(SELECT 1 FROM public.two_factor_sessions t WHERE t.user_id=auth.uid() AND t.session_id::text=auth.jwt()->>'session_id' AND t.expires_at>now());
$$;
REVOKE EXECUTE ON FUNCTION public.has_verified_session_2fa() FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.has_verified_session_2fa() TO authenticated,service_role;
ALTER POLICY "Only admins can access login attempts" ON public.login_attempts USING (
 public.has_role(auth.uid(),'admin') AND (NOT public.has_totp_enabled() OR public.has_verified_session_2fa())
) WITH CHECK (
 public.has_role(auth.uid(),'admin') AND (NOT public.has_totp_enabled() OR public.has_verified_session_2fa())
);
DO $$ DECLARE definition text; BEGIN
 SELECT pg_get_functiondef('public.get_login_attempts_with_audit(integer,integer,text)'::regprocedure) INTO definition;
 definition:=replace(definition,'public.has_verified_2fa(auth.uid())','public.has_verified_session_2fa()');
 EXECUTE definition;
END $$;