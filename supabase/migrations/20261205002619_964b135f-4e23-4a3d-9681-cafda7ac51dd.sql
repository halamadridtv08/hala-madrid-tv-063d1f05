CREATE TABLE public.article_click_events (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), article_id uuid NOT NULL REFERENCES public.articles(id) ON DELETE CASCADE, event_type text NOT NULL, visitor_id text NOT NULL, created_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT ON public.article_click_events TO authenticated;
GRANT ALL ON public.article_click_events TO service_role;
ALTER TABLE public.article_click_events ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admin reads article clicks" ON public.article_click_events FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE INDEX article_click_events_period_idx ON public.article_click_events(created_at, article_id);
CREATE OR REPLACE FUNCTION public.record_article_click(p_article_key text, p_event_type text, p_visitor_id text) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE article_uuid uuid;
BEGIN
IF p_event_type NOT IN ('open','link','button') OR p_visitor_id IS NULL OR length(p_visitor_id) NOT BETWEEN 1 AND 100 OR length(p_article_key) > 250 THEN RETURN; END IF;
SELECT id INTO article_uuid FROM public.articles WHERE is_published = true AND (id::text = p_article_key OR slug = p_article_key) LIMIT 1;
IF article_uuid IS NULL THEN RETURN; END IF;
INSERT INTO public.article_click_events(article_id,event_type,visitor_id) VALUES (article_uuid,p_event_type,p_visitor_id);
END; $$;
REVOKE ALL ON FUNCTION public.record_article_click(text,text,text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.record_article_click(text,text,text) TO anon, authenticated;