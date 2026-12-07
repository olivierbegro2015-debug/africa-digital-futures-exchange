-- Regression checks run with fictitious rows in a rolled-back subtransaction.
DO $$
DECLARE
 a uuid := gen_random_uuid(); b uuid := gen_random_uuid(); c uuid := gen_random_uuid();
 doc uuid := gen_random_uuid(); company uuid := gen_random_uuid(); passport uuid;
 expiry timestamptz; original_role text := current_setting('role');
BEGIN
 BEGIN
  INSERT INTO auth.users(id,email,aud,role) VALUES
   (a,'security-client-'||a||'@example.invalid','authenticated','authenticated'),
   (b,'security-agent-'||b||'@example.invalid','authenticated','authenticated');
  INSERT INTO auth.identities(id,user_id,provider_id,provider,identity_data)
   VALUES(gen_random_uuid(),b,b::text,'email',jsonb_build_object('sub',b,'email','security-agent-'||b||'@example.invalid'));
  UPDATE auth.users SET email_confirmed_at=now() WHERE id=b;
  INSERT INTO public.user_roles(user_id,role) VALUES(b,'staff');
  INSERT INTO public.tax_agents(email,country_code) VALUES('security-agent-'||b||'@example.invalid','ci');
  INSERT INTO public.cases(id,user_id,country_code,procedure,status) VALUES(c,b,'ci','Security fixture','SUBMITTED');
  PERFORM set_config('request.jwt.claims',jsonb_build_object('sub',a,'role','authenticated')::text,true);
  PERFORM set_config('role','authenticated',true);
  IF public.has_role(b,'staff') THEN RAISE EXCEPTION 'other role exposed'; END IF;
  IF public.is_staff(b) THEN RAISE EXCEPTION 'other staff status exposed'; END IF;
  IF public.agent_country(b) IS NOT NULL THEN RAISE EXCEPTION 'other agent country exposed'; END IF;
  IF EXISTS(SELECT 1 FROM public.agent_case_ids(b)) THEN RAISE EXCEPTION 'other case ids exposed'; END IF;
  IF public.country_is_validated('ci') THEN RAISE EXCEPTION 'private country review exposed'; END IF;
  BEGIN
   INSERT INTO public.cases(user_id,country_code,procedure,rccm_status) VALUES(a,'ci','Probe','VERIFIED');
   RAISE EXCEPTION 'RCCM verification forgery accepted';
  EXCEPTION WHEN insufficient_privilege THEN NULL; END;
  INSERT INTO public.cases(id,user_id,country_code,procedure) VALUES(doc,a,'ci','Legitimate case');
  BEGIN
   INSERT INTO public.case_documents(case_id,user_id,name,storage_path,review_status) VALUES(doc,a,'Probe',a||'/'||doc||'/probe.pdf','ACCEPTED');
   RAISE EXCEPTION 'document approval forgery accepted';
  EXCEPTION WHEN insufficient_privilege THEN NULL; END;
  INSERT INTO public.case_documents(case_id,user_id,name,storage_path) VALUES(doc,a,'Legitimate pending file',a||'/'||doc||'/pending.pdf');
  IF NOT EXISTS(SELECT 1 FROM public.case_documents WHERE case_id=doc AND review_status='PENDING' AND reviewed_at IS NULL) THEN RAISE EXCEPTION 'pending default changed'; END IF;
  INSERT INTO public.companies(id,user_id,name,country_code) VALUES(company,a,'Security fixture','ci');
  INSERT INTO public.fiscal_passports(company_id) VALUES(company) RETURNING id,expires_at INTO passport,expiry;
  IF expiry IS DISTINCT FROM now()+interval '30 days' THEN RAISE EXCEPTION 'passport duration changed'; END IF;
  BEGIN
   UPDATE public.fiscal_passports SET expires_at=now()+interval '90 days' WHERE id=passport;
   RAISE EXCEPTION 'passport expiry extension accepted';
  EXCEPTION WHEN insufficient_privilege THEN NULL; END;
  UPDATE public.fiscal_passports SET revoked=true WHERE id=passport;
  BEGIN
   UPDATE public.fiscal_passports SET revoked=false WHERE id=passport;
   RAISE EXCEPTION USING ERRCODE='P9902',MESSAGE='revoked passport reopened';
  EXCEPTION WHEN raise_exception THEN NULL; END;
  IF NOT EXISTS(SELECT 1 FROM public.fiscal_passports WHERE id=passport AND revoked) THEN RAISE EXCEPTION 'revocation lost'; END IF;
  PERFORM set_config('request.jwt.claims',jsonb_build_object('sub',b,'role','authenticated')::text,true);
  IF NOT public.is_staff(b) OR NOT public.has_role(b,'staff') THEN RAISE EXCEPTION 'own staff role broken'; END IF;
  IF public.agent_country(b) IS DISTINCT FROM 'ci' THEN RAISE EXCEPTION 'own territory broken'; END IF;
  IF NOT EXISTS(SELECT 1 FROM public.agent_case_ids(b) WHERE agent_case_ids=c) THEN RAISE EXCEPTION 'own filed cases broken'; END IF;
  IF NOT public.country_is_validated('ci') THEN RAISE EXCEPTION 'staff country review broken'; END IF;
  PERFORM set_config('role',original_role,true);
  UPDATE auth.users SET email_confirmed_at=NULL WHERE id=b;
  PERFORM set_config('role','authenticated',true);
  IF public.agent_country(b) IS NOT NULL THEN RAISE EXCEPTION 'unverified agent granted territory'; END IF;
  RAISE EXCEPTION USING ERRCODE='P9901',MESSAGE='Security access assertions passed; rollback fixtures';
 EXCEPTION WHEN SQLSTATE 'P9901' THEN NULL;
 END;
 IF EXISTS(SELECT 1 FROM auth.users WHERE id IN(a,b)) THEN RAISE EXCEPTION 'fixtures persisted'; END IF;
END $$;