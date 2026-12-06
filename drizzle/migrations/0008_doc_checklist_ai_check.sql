ALTER TABLE public.cases ADD COLUMN legal_form text;
ALTER TABLE public.case_documents ADD COLUMN doc_type text;
ALTER TABLE public.case_documents ADD COLUMN ai_check jsonb;

CREATE OR REPLACE FUNCTION public.client_set_legal_form(_case_id uuid, _form text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF _form NOT IN ('EI','SARL','SAS','SA','GIE','ASSO') THEN RAISE EXCEPTION 'invalid form'; END IF;
  UPDATE public.cases SET legal_form = _form, updated_at = now()
   WHERE id = _case_id AND user_id = auth.uid() AND status IN ('DRAFT','DATA_REQUIRED','DOCUMENTS_PENDING','READY_FOR_REVIEW');
  IF NOT FOUND THEN RAISE EXCEPTION 'not allowed'; END IF;
END $$;
REVOKE EXECUTE ON FUNCTION public.client_set_legal_form(uuid, text) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.client_set_legal_form(uuid, text) TO authenticated;