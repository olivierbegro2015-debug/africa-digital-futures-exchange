ALTER TABLE public.case_signatures ADD COLUMN server_verified_at timestamptz, ADD COLUMN file_sha256 text;
REVOKE ALL ON public.case_signatures FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.case_signatures TO authenticated;
GRANT ALL ON public.case_signatures TO service_role;
DROP POLICY IF EXISTS "Own signature insert" ON public.case_signatures;
CREATE OR REPLACE FUNCTION public.client_approve_case(_case_id uuid)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO public AS $$
BEGIN
 IF NOT EXISTS (
  SELECT 1 FROM public.case_signatures s JOIN storage.objects o ON o.bucket_id = 'case-documents' AND o.name = s.signature_path
  WHERE s.case_id = _case_id AND s.user_id = auth.uid() AND s.server_verified_at IS NOT NULL AND s.file_sha256 ~ '^[a-f0-9]{64}$'
   AND s.signature_path = s.user_id::text || '/' || s.case_id::text || '/signature-' || s.id::text || '.png'
 ) THEN RAISE EXCEPTION 'verified signature proof required'; END IF;
 UPDATE public.cases SET status = 'READY_TO_SUBMIT', updated_at = now()
 WHERE id = _case_id AND user_id = auth.uid() AND status = 'AWAITING_CLIENT_APPROVAL';
 IF NOT FOUND THEN RAISE EXCEPTION 'not allowed'; END IF;
 UPDATE public.case_events SET note = 'Accord signé en ligne par le client'
 WHERE id = (SELECT id FROM public.case_events WHERE case_id = _case_id ORDER BY created_at DESC LIMIT 1);
END $$;
REVOKE EXECUTE ON FUNCTION public.client_approve_case(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.client_approve_case(uuid) TO authenticated;
CREATE POLICY "Keep verified signature file unchanged" ON storage.objects AS RESTRICTIVE FOR UPDATE TO authenticated
USING (bucket_id <> 'case-documents' OR NOT EXISTS (SELECT 1 FROM public.case_signatures s WHERE s.signature_path = name AND s.server_verified_at IS NOT NULL))
WITH CHECK (bucket_id <> 'case-documents' OR NOT EXISTS (SELECT 1 FROM public.case_signatures s WHERE s.signature_path = name AND s.server_verified_at IS NOT NULL));
CREATE POLICY "Keep verified signature file retained" ON storage.objects AS RESTRICTIVE FOR DELETE TO authenticated
USING (bucket_id <> 'case-documents' OR NOT EXISTS (SELECT 1 FROM public.case_signatures s WHERE s.signature_path = name AND s.server_verified_at IS NOT NULL));