ALTER POLICY "Keep verified signature file unchanged" ON storage.objects
USING (bucket_id <> 'case-documents' OR (name !~ '/signature-[0-9a-fA-F-]{36}\.png$' AND NOT EXISTS (SELECT 1 FROM public.case_signatures s WHERE s.signature_path = name AND s.server_verified_at IS NOT NULL)))
WITH CHECK (bucket_id <> 'case-documents' OR (name !~ '/signature-[0-9a-fA-F-]{36}\.png$' AND NOT EXISTS (SELECT 1 FROM public.case_signatures s WHERE s.signature_path = name AND s.server_verified_at IS NOT NULL)));
ALTER POLICY "Keep verified signature file retained" ON storage.objects
USING (bucket_id <> 'case-documents' OR (name !~ '/signature-[0-9a-fA-F-]{36}\.png$' AND NOT EXISTS (SELECT 1 FROM public.case_signatures s WHERE s.signature_path = name AND s.server_verified_at IS NOT NULL)));