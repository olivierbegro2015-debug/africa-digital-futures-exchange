-- Fictitious orders only; every row change is rolled back. No provider request.
BEGIN;
INSERT INTO public.wave_orders (id,user_id,offer_id,offer_name,amount,period,status,reviewed_at)
VALUES ('a0000000-0000-4000-8000-000000000011','a0000000-0000-4000-8000-000000000001','BUSINESS-monthly','FICTITIOUS',5000,'monthly','ready',now()),
('a0000000-0000-4000-8000-000000000012','a0000000-0000-4000-8000-000000000002','BUSINESS-monthly','FICTITIOUS',5000,'monthly','review',NULL);
DO $$ BEGIN
 IF public.wave_claim_checkout('a0000000-0000-4000-8000-000000000011','a0000000-0000-4000-8000-000000000002') THEN RAISE EXCEPTION 'Wrong owner claimed order'; END IF;
 IF NOT public.wave_claim_checkout('a0000000-0000-4000-8000-000000000011','a0000000-0000-4000-8000-000000000001') THEN RAISE EXCEPTION 'Reviewed order not claimed'; END IF;
 IF public.wave_claim_checkout('a0000000-0000-4000-8000-000000000011','a0000000-0000-4000-8000-000000000001') THEN RAISE EXCEPTION 'Duplicate checkout claim'; END IF;
 IF public.wave_claim_checkout('a0000000-0000-4000-8000-000000000012','a0000000-0000-4000-8000-000000000002') THEN RAISE EXCEPTION 'Unreviewed order claimed'; END IF;
 IF has_function_privilege('authenticated','public.wave_claim_checkout(uuid,uuid)','EXECUTE') THEN RAISE EXCEPTION 'Browser can claim checkout'; END IF;
 IF has_table_privilege('authenticated','public.wave_orders','INSERT') OR has_table_privilege('authenticated','public.wave_orders','UPDATE') OR has_table_privilege('authenticated','public.wave_orders','DELETE') THEN RAISE EXCEPTION 'Browser can change quote or payment state'; END IF;
 IF has_table_privilege('anon','public.wave_orders','SELECT') THEN RAISE EXCEPTION 'Anonymous order disclosure'; END IF;
END $$;
SET LOCAL ROLE authenticated;
SELECT set_config('request.jwt.claims','{"sub":"a0000000-0000-4000-8000-000000000001","role":"authenticated"}',true);
DO $$ BEGIN
 IF (SELECT count(*) FROM public.wave_orders WHERE id IN ('a0000000-0000-4000-8000-000000000011','a0000000-0000-4000-8000-000000000012')) <> 1 THEN RAISE EXCEPTION 'Owner isolation failed'; END IF;
 IF EXISTS (SELECT 1 FROM public.wave_orders WHERE id = 'a0000000-0000-4000-8000-000000000012') THEN RAISE EXCEPTION 'Other owner exposed'; END IF;
END $$;
ROLLBACK;