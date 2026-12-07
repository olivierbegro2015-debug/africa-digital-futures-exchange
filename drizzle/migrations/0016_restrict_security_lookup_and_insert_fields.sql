CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean LANGUAGE sql STABLE SECURITY INVOKER SET search_path=public,pg_temp AS $$
 SELECT EXISTS(SELECT 1 FROM public.user_roles WHERE user_id=_user_id AND role=_role)
$$;
CREATE OR REPLACE FUNCTION public.is_staff(_user_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY INVOKER SET search_path=public,pg_temp AS $$
 SELECT EXISTS(SELECT 1 FROM public.user_roles WHERE user_id=_user_id AND role IN ('admin','staff'))
$$;
CREATE OR REPLACE FUNCTION public.country_is_validated(_code text)
RETURNS boolean LANGUAGE sql STABLE SECURITY INVOKER SET search_path=public,pg_temp AS $$
 SELECT EXISTS(SELECT 1 FROM public.country_validations WHERE country_code=lower(_code) AND status='VALIDATED')
$$;
CREATE OR REPLACE FUNCTION public.agent_country(_user_id uuid)
RETURNS text LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public,pg_temp AS $$
 SELECT t.country_code FROM public.tax_agents t JOIN auth.users u ON lower(u.email)=t.email
 WHERE u.id=_user_id AND (_user_id=auth.uid() OR auth.role()='service_role') LIMIT 1
$$;
CREATE OR REPLACE FUNCTION public.agent_case_ids(_user_id uuid)
RETURNS SETOF uuid LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public,pg_temp AS $$
 SELECT c.id FROM public.cases c WHERE (_user_id=auth.uid() OR auth.role()='service_role')
 AND c.country_code=public.agent_country(_user_id)
 AND (c.status IN ('SUBMITTED','ACKNOWLEDGED','UNDER_AUTHORITY_REVIEW','OFFICIALLY_APPROVED','DELIVERED') OR c.authority_note IS NOT NULL)
$$;
REVOKE INSERT ON public.cases FROM authenticated;
GRANT INSERT(id,user_id,country_code,procedure,company_name,diagnostic,outcome,legal_form,company_id,kind) ON public.cases TO authenticated;
REVOKE INSERT ON public.case_documents FROM authenticated;
GRANT INSERT(id,case_id,user_id,name,storage_path,doc_type) ON public.case_documents TO authenticated;
REVOKE INSERT,UPDATE ON public.fiscal_passports FROM authenticated;
GRANT INSERT(company_id) ON public.fiscal_passports TO authenticated;
GRANT UPDATE(revoked) ON public.fiscal_passports TO authenticated;
CREATE OR REPLACE FUNCTION public.prevent_passport_reactivation()
RETURNS trigger LANGUAGE plpgsql SET search_path=public,pg_temp AS $$
BEGIN
 IF OLD.revoked AND NOT NEW.revoked THEN RAISE EXCEPTION 'Revoked passport cannot be reactivated'; END IF;
 RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public.prevent_passport_reactivation() FROM public,anon,authenticated;
CREATE TRIGGER prevent_passport_reactivation BEFORE UPDATE OF revoked ON public.fiscal_passports
 FOR EACH ROW EXECUTE FUNCTION public.prevent_passport_reactivation();