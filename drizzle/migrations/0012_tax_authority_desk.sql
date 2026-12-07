CREATE TABLE public.tax_agents (
  email text PRIMARY KEY,
  country_code text NOT NULL,
  added_by uuid,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.tax_agents TO authenticated;
GRANT ALL ON public.tax_agents TO service_role;
ALTER TABLE public.tax_agents ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins read tax agents" ON public.tax_agents FOR SELECT TO authenticated
  USING ((select public.has_role((select auth.uid()), 'admin')));

ALTER TABLE public.cases ADD COLUMN official_tax_id text, ADD COLUMN authority_note text, ADD COLUMN authority_decided_at timestamptz;

CREATE OR REPLACE FUNCTION public.agent_country(_user_id uuid) RETURNS text
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT t.country_code FROM public.tax_agents t JOIN auth.users u ON lower(u.email) = t.email WHERE u.id = _user_id LIMIT 1
$$;
REVOKE EXECUTE ON FUNCTION public.agent_country(uuid) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.agent_country(uuid) TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.agent_case_ids(_user_id uuid) RETURNS SETOF uuid
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT c.id FROM public.cases c
   WHERE c.country_code = public.agent_country(_user_id)
     AND (c.status IN ('SUBMITTED','ACKNOWLEDGED','UNDER_AUTHORITY_REVIEW','OFFICIALLY_APPROVED','DELIVERED') OR c.authority_note IS NOT NULL)
$$;
REVOKE EXECUTE ON FUNCTION public.agent_case_ids(uuid) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.agent_case_ids(uuid) TO authenticated, service_role;

DROP POLICY "Own or staff cases read" ON public.cases;
CREATE POLICY "Own, staff or agent cases read" ON public.cases FOR SELECT TO authenticated USING (
  (select auth.uid()) = user_id OR (select public.is_staff((select auth.uid())))
  OR (country_code = (select public.agent_country((select auth.uid())))
      AND (status IN ('SUBMITTED','ACKNOWLEDGED','UNDER_AUTHORITY_REVIEW','OFFICIALLY_APPROVED','DELIVERED') OR authority_note IS NOT NULL)));

DROP POLICY "Own or staff documents read" ON public.case_documents;
CREATE POLICY "Own, staff or agent documents read" ON public.case_documents FOR SELECT TO authenticated USING (
  (select auth.uid()) = user_id OR (select public.is_staff((select auth.uid())))
  OR case_id IN (select public.agent_case_ids((select auth.uid()))));

DROP POLICY "Owner or staff read form data" ON public.case_form_data;
CREATE POLICY "Own, staff or agent read form data" ON public.case_form_data FOR SELECT TO authenticated USING (
  (select auth.uid()) = user_id OR (select public.is_staff((select auth.uid())))
  OR case_id IN (select public.agent_case_ids((select auth.uid()))));

CREATE POLICY "Agents read case files" ON storage.objects FOR SELECT TO authenticated USING (
  bucket_id = 'case-documents' AND ((storage.foldername(name))[2])::uuid IN (select public.agent_case_ids((select auth.uid()))));
CREATE POLICY "Agents upload official files" ON storage.objects FOR INSERT TO authenticated WITH CHECK (
  bucket_id = 'case-documents' AND (storage.filename(name)) LIKE 'officiel-%'
  AND ((storage.foldername(name))[2])::uuid IN (select public.agent_case_ids((select auth.uid()))));

CREATE OR REPLACE FUNCTION public.agent_check(_case_id uuid) RETURNS public.cases
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE c public.cases;
BEGIN
  SELECT * INTO c FROM public.cases WHERE id = _case_id FOR UPDATE;
  IF c.id IS NULL OR c.country_code IS DISTINCT FROM public.agent_country(auth.uid()) THEN
    RAISE EXCEPTION 'not allowed';
  END IF;
  RETURN c;
END $$;
REVOKE EXECUTE ON FUNCTION public.agent_check(uuid) FROM public, anon, authenticated;

CREATE OR REPLACE FUNCTION public.note_last_event(_case_id uuid, _note text) RETURNS void
LANGUAGE sql SECURITY DEFINER SET search_path = public AS $$
  UPDATE public.case_events SET note = _note WHERE id = (SELECT id FROM public.case_events WHERE case_id = _case_id ORDER BY created_at DESC LIMIT 1)
$$;
REVOKE EXECUTE ON FUNCTION public.note_last_event(uuid, text) FROM public, anon, authenticated;

CREATE OR REPLACE FUNCTION public.authority_start_review(_case_id uuid) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE c public.cases;
BEGIN
  c := public.agent_check(_case_id);
  IF c.status NOT IN ('SUBMITTED','ACKNOWLEDGED') THEN RAISE EXCEPTION 'invalid status'; END IF;
  UPDATE public.cases SET status = 'UNDER_AUTHORITY_REVIEW', updated_at = now() WHERE id = _case_id;
  PERFORM public.note_last_event(_case_id, 'Pris en instruction par l''administration fiscale');
END $$;

CREATE OR REPLACE FUNCTION public.authority_request_info(_case_id uuid, _note text) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE c public.cases;
BEGIN
  c := public.agent_check(_case_id);
  IF c.status NOT IN ('SUBMITTED','ACKNOWLEDGED','UNDER_AUTHORITY_REVIEW') THEN RAISE EXCEPTION 'invalid status'; END IF;
  IF coalesce(btrim(_note),'') = '' THEN RAISE EXCEPTION 'reason required'; END IF;
  UPDATE public.cases SET status = 'DATA_REQUIRED', authority_note = _note, authority_decided_at = now(), updated_at = now() WHERE id = _case_id;
  PERFORM public.note_last_event(_case_id, 'Complément demandé par l''administration : ' || _note);
END $$;

CREATE OR REPLACE FUNCTION public.authority_issue(_case_id uuid, _tax_id text, _path text) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE c public.cases;
BEGIN
  c := public.agent_check(_case_id);
  IF c.status NOT IN ('ACKNOWLEDGED','UNDER_AUTHORITY_REVIEW','SUBMITTED') THEN RAISE EXCEPTION 'invalid status'; END IF;
  IF coalesce(btrim(_tax_id),'') = '' THEN RAISE EXCEPTION 'tax id required'; END IF;
  IF _path NOT LIKE c.user_id::text || '/' || c.id::text || '/officiel-%'
     OR NOT EXISTS (SELECT 1 FROM storage.objects WHERE bucket_id = 'case-documents' AND name = _path) THEN
    RAISE EXCEPTION 'official document required';
  END IF;
  INSERT INTO public.case_documents (case_id, user_id, name, storage_path, doc_type, review_status, review_note, reviewed_at)
  VALUES (_case_id, c.user_id, 'Document officiel délivré — ' || btrim(_tax_id), _path, 'OFFICIAL', 'ACCEPTED', 'Déposé par l''administration fiscale', now());
  UPDATE public.cases SET status = 'OFFICIALLY_APPROVED', official_tax_id = btrim(_tax_id), authority_note = NULL, authority_decided_at = now(), updated_at = now() WHERE id = _case_id;
  PERFORM public.note_last_event(_case_id, 'Délivré par l''administration fiscale — n° ' || btrim(_tax_id));
END $$;

CREATE OR REPLACE FUNCTION public.admin_add_tax_agent(_email text, _country text) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin') THEN RAISE EXCEPTION 'not allowed'; END IF;
  INSERT INTO public.tax_agents (email, country_code, added_by) VALUES (lower(btrim(_email)), lower(_country), auth.uid())
  ON CONFLICT (email) DO UPDATE SET country_code = EXCLUDED.country_code;
END $$;
CREATE OR REPLACE FUNCTION public.admin_remove_tax_agent(_email text) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin') THEN RAISE EXCEPTION 'not allowed'; END IF;
  DELETE FROM public.tax_agents WHERE email = lower(btrim(_email));
END $$;

REVOKE EXECUTE ON FUNCTION public.authority_start_review(uuid), public.authority_request_info(uuid,text), public.authority_issue(uuid,text,text), public.admin_add_tax_agent(text,text), public.admin_remove_tax_agent(text) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.authority_start_review(uuid), public.authority_request_info(uuid,text), public.authority_issue(uuid,text,text), public.admin_add_tax_agent(text,text), public.admin_remove_tax_agent(text) TO authenticated;