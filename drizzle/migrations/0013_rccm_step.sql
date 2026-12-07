ALTER TABLE public.cases
  ADD COLUMN rccm_status text NOT NULL DEFAULT 'MISSING',
  ADD COLUMN rccm_number text,
  ADD COLUMN rccm_document_id uuid REFERENCES public.case_documents(id),
  ADD COLUMN rccm_note text,
  ADD COLUMN rccm_verified_at timestamptz;

CREATE OR REPLACE FUNCTION public.client_set_rccm(_case_id uuid, _number text, _doc_id uuid) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF coalesce(btrim(_number),'') = '' THEN RAISE EXCEPTION 'number required'; END IF;
  IF NOT EXISTS (SELECT 1 FROM public.cases WHERE id = _case_id AND user_id = auth.uid()) THEN RAISE EXCEPTION 'not allowed'; END IF;
  IF NOT EXISTS (SELECT 1 FROM public.case_documents WHERE id = _doc_id AND case_id = _case_id) THEN RAISE EXCEPTION 'proof required'; END IF;
  UPDATE public.cases SET rccm_number = btrim(_number), rccm_document_id = _doc_id, rccm_status = 'PENDING', rccm_note = NULL, updated_at = now()
   WHERE id = _case_id AND rccm_status <> 'VERIFIED';
END $$;

CREATE OR REPLACE FUNCTION public.staff_verify_rccm(_case_id uuid, _approve boolean, _note text) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT public.is_staff(auth.uid()) THEN RAISE EXCEPTION 'not allowed'; END IF;
  IF NOT _approve AND coalesce(btrim(_note),'') = '' THEN RAISE EXCEPTION 'reason required'; END IF;
  UPDATE public.cases SET rccm_status = CASE WHEN _approve THEN 'VERIFIED' ELSE 'REJECTED' END,
    rccm_note = CASE WHEN _approve THEN NULL ELSE btrim(_note) END,
    rccm_verified_at = CASE WHEN _approve THEN now() ELSE NULL END, updated_at = now()
   WHERE id = _case_id AND rccm_status = 'PENDING';
  IF NOT FOUND THEN RAISE EXCEPTION 'nothing to verify'; END IF;
END $$;

REVOKE EXECUTE ON FUNCTION public.client_set_rccm(uuid,text,uuid), public.staff_verify_rccm(uuid,boolean,text) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.client_set_rccm(uuid,text,uuid), public.staff_verify_rccm(uuid,boolean,text) TO authenticated;

CREATE OR REPLACE FUNCTION public.block_submit_without_rccm() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NEW.status = 'SUBMITTED' AND NEW.status IS DISTINCT FROM OLD.status
     AND NEW.kind = 'REGISTRATION' AND NEW.rccm_status <> 'VERIFIED' THEN
    RAISE EXCEPTION 'RCCM not verified';
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER block_submit_without_rccm BEFORE UPDATE ON public.cases FOR EACH ROW EXECUTE FUNCTION public.block_submit_without_rccm();

CREATE OR REPLACE FUNCTION public.advance_case_on_document() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NEW.doc_type IS DISTINCT FROM 'OFFICIAL' THEN
    UPDATE public.cases SET status = 'READY_FOR_REVIEW', updated_at = now()
     WHERE id = NEW.case_id AND status IN ('DOCUMENTS_PENDING','DATA_REQUIRED');
  END IF;
  RETURN NEW;
END $$;