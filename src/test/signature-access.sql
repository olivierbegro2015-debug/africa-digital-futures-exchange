-- Run with privileged test tooling; fictitious rows are rolled back.
BEGIN;
INSERT INTO public.cases(id,user_id,country_code,procedure,status)
VALUES('a0000000-0000-4000-8000-000000000099','024afd17-23bc-4df5-ae1e-f4fb6e64de72','ci','Fictitious signature access probe','AWAITING_CLIENT_APPROVAL');
INSERT INTO public.case_signatures(id,case_id,user_id,signer_name,consent_text,signature_path)
VALUES('a0000000-0000-4000-8000-000000000098','a0000000-0000-4000-8000-000000000099','024afd17-23bc-4df5-ae1e-f4fb6e64de72','Fictitious signer','Fictitious consent','missing-file.png');
DO $$ BEGIN
 IF has_table_privilege('authenticated','public.case_signatures','INSERT') OR has_table_privilege('authenticated','public.case_signatures','UPDATE') OR has_table_privilege('authenticated','public.case_signatures','DELETE') THEN RAISE EXCEPTION 'Client may forge signature proof'; END IF;
 IF has_table_privilege('anon','public.case_signatures','SELECT') THEN RAISE EXCEPTION 'Signature exposed anonymously'; END IF;
END $$;
SELECT set_config('request.jwt.claims','{"sub":"024afd17-23bc-4df5-ae1e-f4fb6e64de72","role":"authenticated"}',true);
SET LOCAL ROLE authenticated;
DO $$ BEGIN
 BEGIN
  PERFORM public.client_approve_case('a0000000-0000-4000-8000-000000000099');
  RAISE EXCEPTION 'Forged signature approved';
 EXCEPTION WHEN OTHERS THEN
  IF SQLERRM <> 'verified signature proof required' THEN RAISE; END IF;
 END;
 IF (SELECT status FROM public.cases WHERE id='a0000000-0000-4000-8000-000000000099') <> 'AWAITING_CLIENT_APPROVAL' THEN RAISE EXCEPTION 'Status changed on forged proof'; END IF;
END $$;
ROLLBACK;