CREATE OR REPLACE FUNCTION public.get_live_blog_reactions(p_match_id uuid,p_user_identifier text DEFAULT NULL) RETURNS TABLE(entry_id uuid,emoji text,total bigint,reacted boolean) LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public,pg_temp AS $$ SELECT r.entry_id,r.emoji,count(*)::bigint,false AS reacted FROM public.live_blog_reactions r JOIN public.live_blog_entries e ON e.id=r.entry_id WHERE e.match_id=p_match_id GROUP BY r.entry_id,r.emoji; $$;
DROP FUNCTION public.archive_expired_stories_authorization();
DO $$ DECLARE v_job record; v_command text; BEGIN
 IF NOT EXISTS(SELECT 1 FROM vault.secrets WHERE name='auto_articles_cron_token') THEN RAISE EXCEPTION 'Existing scheduler credential missing'; END IF;
 SELECT jobid,command INTO v_job FROM cron.job WHERE jobname='flashscore-live-every-2-min';
 IF FOUND AND v_job.command NOT LIKE '%x-cron-token%' THEN
  v_command := replace(v_job.command, E'''::jsonb, body', E'''::jsonb || jsonb_build_object(''x-cron-token'', (select decrypted_secret from vault.decrypted_secrets where name=''auto_articles_cron_token'' limit 1)), body');
  IF v_command = v_job.command THEN RAISE EXCEPTION 'Scheduler format not recognized'; END IF;
  PERFORM cron.alter_job(v_job.jobid, command := v_command);
 END IF;
END $$;