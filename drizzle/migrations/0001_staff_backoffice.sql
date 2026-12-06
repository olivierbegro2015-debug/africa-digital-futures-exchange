CREATE TYPE public.app_role AS ENUM ('admin', 'staff');
CREATE TABLE public.user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  role public.app_role NOT NULL,
  UNIQUE (user_id, role)
);
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Own roles read" ON public.user_roles FOR SELECT TO authenticated USING (user_id = (SELECT auth.uid()));

CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role)
$$;
CREATE OR REPLACE FUNCTION public.is_staff(_user_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role IN ('admin','staff'))
$$;
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated, service_role;
REVOKE EXECUTE ON FUNCTION public.is_staff(uuid) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.is_staff(uuid) TO authenticated, service_role;

ALTER TABLE public.case_documents ADD COLUMN review_status text NOT NULL DEFAULT 'PENDING',
  ADD COLUMN review_note text, ADD COLUMN reviewed_at timestamptz;

-- Staff read access (merged into owner policies)
DROP POLICY "Own cases read" ON public.cases;
CREATE POLICY "Own or staff cases read" ON public.cases FOR SELECT TO authenticated
  USING ((SELECT auth.uid()) = user_id OR (SELECT public.is_staff((SELECT auth.uid()))));
DROP POLICY "Own documents read" ON public.case_documents;
CREATE POLICY "Own or staff documents read" ON public.case_documents FOR SELECT TO authenticated
  USING ((SELECT auth.uid()) = user_id OR (SELECT public.is_staff((SELECT auth.uid()))));
DROP POLICY "Own case events read" ON public.case_events;
CREATE POLICY "Own or staff case events read" ON public.case_events FOR SELECT TO authenticated
  USING (case_id IN (SELECT id FROM public.cases WHERE user_id = (SELECT auth.uid())) OR (SELECT public.is_staff((SELECT auth.uid()))));
DROP POLICY "Own profile read" ON public.profiles;
CREATE POLICY "Own or staff profile read" ON public.profiles FOR SELECT TO authenticated
  USING ((SELECT auth.uid()) = id OR (SELECT public.is_staff((SELECT auth.uid()))));

CREATE POLICY "Staff read case files" ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'case-documents' AND (SELECT public.is_staff((SELECT auth.uid()))));

-- Staff actions go through checked functions only
CREATE OR REPLACE FUNCTION public.staff_review_document(_doc_id uuid, _decision text, _note text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT public.is_staff(auth.uid()) THEN RAISE EXCEPTION 'forbidden'; END IF;
  IF _decision NOT IN ('ACCEPTED','REJECTED') THEN RAISE EXCEPTION 'invalid decision'; END IF;
  IF _decision = 'REJECTED' AND coalesce(btrim(_note),'') = '' THEN RAISE EXCEPTION 'note required'; END IF;
  UPDATE public.case_documents SET review_status = _decision, review_note = nullif(btrim(_note),''), reviewed_at = now() WHERE id = _doc_id;
END $$;

CREATE OR REPLACE FUNCTION public.staff_set_case_status(_case_id uuid, _status text, _note text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE cur text;
BEGIN
  IF NOT public.is_staff(auth.uid()) THEN RAISE EXCEPTION 'forbidden'; END IF;
  SELECT status INTO cur FROM public.cases WHERE id = _case_id FOR UPDATE;
  IF cur IS NULL THEN RAISE EXCEPTION 'not found'; END IF;
  IF NOT (
    (cur = 'DOCUMENTS_PENDING' AND _status IN ('READY_FOR_REVIEW','DATA_REQUIRED')) OR
    (cur = 'DATA_REQUIRED' AND _status IN ('DOCUMENTS_PENDING','READY_FOR_REVIEW')) OR
    (cur = 'READY_FOR_REVIEW' AND _status IN ('IN_REVIEW','DOCUMENTS_PENDING','DATA_REQUIRED')) OR
    (cur = 'IN_REVIEW' AND _status IN ('AWAITING_CLIENT_APPROVAL','READY_TO_SUBMIT','DOCUMENTS_PENDING','DATA_REQUIRED')) OR
    (cur = 'AWAITING_CLIENT_APPROVAL' AND _status IN ('READY_TO_SUBMIT','IN_REVIEW')) OR
    (cur = 'READY_TO_SUBMIT' AND _status = 'SUBMITTED') OR
    (cur = 'SUBMITTED' AND _status = 'ACKNOWLEDGED') OR
    (cur = 'ACKNOWLEDGED' AND _status = 'UNDER_AUTHORITY_REVIEW') OR
    (cur = 'UNDER_AUTHORITY_REVIEW' AND _status IN ('OFFICIALLY_APPROVED','DATA_REQUIRED')) OR
    (cur = 'OFFICIALLY_APPROVED' AND _status = 'DELIVERED')
  ) THEN RAISE EXCEPTION 'transition not allowed'; END IF;
  IF _status IN ('OFFICIALLY_APPROVED','SUBMITTED','ACKNOWLEDGED') AND coalesce(btrim(_note),'') = '' THEN
    RAISE EXCEPTION 'official reference required';
  END IF;
  UPDATE public.cases SET status = _status, updated_at = now() WHERE id = _case_id;
  IF nullif(btrim(_note),'') IS NOT NULL THEN
    UPDATE public.case_events SET note = btrim(_note)
     WHERE id = (SELECT id FROM public.case_events WHERE case_id = _case_id ORDER BY created_at DESC LIMIT 1);
  END IF;
END $$;
REVOKE EXECUTE ON FUNCTION public.staff_review_document(uuid, text, text) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.staff_review_document(uuid, text, text) TO authenticated;
REVOKE EXECUTE ON FUNCTION public.staff_set_case_status(uuid, text, text) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.staff_set_case_status(uuid, text, text) TO authenticated;