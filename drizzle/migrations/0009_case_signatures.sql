CREATE TABLE public.case_signatures (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  case_id uuid NOT NULL REFERENCES public.cases(id) ON DELETE CASCADE,
  user_id uuid NOT NULL DEFAULT auth.uid(),
  signer_name text NOT NULL CHECK (char_length(signer_name) BETWEEN 2 AND 120),
  consent_text text NOT NULL CHECK (char_length(consent_text) < 2000),
  signature_path text NOT NULL,
  user_agent text,
  signed_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT ON public.case_signatures TO authenticated;
GRANT ALL ON public.case_signatures TO service_role;
ALTER TABLE public.case_signatures ENABLE ROW LEVEL SECURITY;
CREATE INDEX case_signatures_case_idx ON public.case_signatures (case_id);
CREATE POLICY "Own or staff signatures read" ON public.case_signatures FOR SELECT TO authenticated
  USING (user_id = (select auth.uid()) OR (select public.is_staff((select auth.uid()))));
CREATE POLICY "Own signature insert" ON public.case_signatures FOR INSERT TO authenticated
  WITH CHECK (user_id = (select auth.uid()) AND EXISTS (SELECT 1 FROM public.cases c WHERE c.id = case_id AND c.user_id = (select auth.uid()) AND c.status = 'AWAITING_CLIENT_APPROVAL'));

CREATE OR REPLACE FUNCTION public.client_approve_case(_case_id uuid)
 RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $function$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.case_signatures WHERE case_id = _case_id AND user_id = auth.uid()) THEN
    RAISE EXCEPTION 'signature required';
  END IF;
  UPDATE public.cases SET status = 'READY_TO_SUBMIT', updated_at = now()
   WHERE id = _case_id AND user_id = auth.uid() AND status = 'AWAITING_CLIENT_APPROVAL';
  IF NOT FOUND THEN RAISE EXCEPTION 'not allowed'; END IF;
  UPDATE public.case_events SET note = 'Accord signé en ligne par le client'
   WHERE id = (SELECT id FROM public.case_events WHERE case_id = _case_id ORDER BY created_at DESC LIMIT 1);
END $function$;