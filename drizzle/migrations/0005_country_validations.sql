CREATE TABLE public.country_validations (
  country_code text PRIMARY KEY,
  status text NOT NULL DEFAULT 'DRAFT',
  specialist_name text,
  specialist_contact text,
  checklist jsonb NOT NULL DEFAULT '[]'::jsonb,
  notes text,
  submitted_at timestamptz,
  validated_by uuid,
  validated_at timestamptz,
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.country_validations TO authenticated;
GRANT ALL ON public.country_validations TO service_role;
ALTER TABLE public.country_validations ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Staff read validations" ON public.country_validations FOR SELECT TO authenticated
  USING ((SELECT public.is_staff((SELECT auth.uid()))));
INSERT INTO public.country_validations (country_code, status, notes, validated_at)
  VALUES ('ci', 'VALIDATED', 'Pack validé par LEGALIS AFRICA', now());

CREATE OR REPLACE FUNCTION public.staff_save_country_validation(_code text, _specialist text, _contact text, _checklist jsonb, _notes text, _submit boolean)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE cur text;
BEGIN
  IF NOT public.is_staff(auth.uid()) THEN RAISE EXCEPTION 'forbidden'; END IF;
  IF _code !~ '^[a-z]{2}$' THEN RAISE EXCEPTION 'invalid country'; END IF;
  SELECT status INTO cur FROM public.country_validations WHERE country_code = _code;
  IF cur = 'VALIDATED' THEN RAISE EXCEPTION 'already validated'; END IF;
  IF _submit AND coalesce(btrim(_specialist),'') = '' THEN RAISE EXCEPTION 'specialist required'; END IF;
  INSERT INTO public.country_validations (country_code, status, specialist_name, specialist_contact, checklist, notes, submitted_at, updated_at)
  VALUES (_code, CASE WHEN _submit THEN 'SUBMITTED' ELSE 'DRAFT' END, nullif(btrim(_specialist),''), nullif(btrim(_contact),''), coalesce(_checklist,'[]'::jsonb), nullif(btrim(_notes),''), CASE WHEN _submit THEN now() END, now())
  ON CONFLICT (country_code) DO UPDATE SET
    status = EXCLUDED.status, specialist_name = EXCLUDED.specialist_name, specialist_contact = EXCLUDED.specialist_contact,
    checklist = EXCLUDED.checklist, notes = EXCLUDED.notes, submitted_at = EXCLUDED.submitted_at, updated_at = now();
END $$;

CREATE OR REPLACE FUNCTION public.admin_decide_country_validation(_code text, _approve boolean, _total int)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v public.country_validations;
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin') THEN RAISE EXCEPTION 'forbidden'; END IF;
  SELECT * INTO v FROM public.country_validations WHERE country_code = _code FOR UPDATE;
  IF v.status IS DISTINCT FROM 'SUBMITTED' THEN RAISE EXCEPTION 'not submitted'; END IF;
  IF _approve THEN
    IF jsonb_array_length(v.checklist) < _total OR _total < 1 THEN RAISE EXCEPTION 'checklist incomplete'; END IF;
    UPDATE public.country_validations SET status = 'VALIDATED', validated_by = auth.uid(), validated_at = now(), updated_at = now() WHERE country_code = _code;
  ELSE
    UPDATE public.country_validations SET status = 'DRAFT', submitted_at = NULL, updated_at = now() WHERE country_code = _code;
  END IF;
END $$;

CREATE OR REPLACE FUNCTION public.country_is_validated(_code text)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.country_validations WHERE country_code = lower(_code) AND status = 'VALIDATED')
$$;

CREATE OR REPLACE FUNCTION public.block_submit_unvalidated_country()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NEW.status IN ('SUBMITTED','ACKNOWLEDGED','UNDER_AUTHORITY_REVIEW','OFFICIALLY_APPROVED','DELIVERED')
     AND NEW.status IS DISTINCT FROM OLD.status
     AND NOT public.country_is_validated(NEW.country_code) THEN
    RAISE EXCEPTION 'country rules not validated';
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER cases_require_validated_country BEFORE UPDATE OF status ON public.cases
  FOR EACH ROW EXECUTE FUNCTION public.block_submit_unvalidated_country();

REVOKE EXECUTE ON FUNCTION public.block_submit_unvalidated_country() FROM public, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.staff_save_country_validation(text, text, text, jsonb, text, boolean) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.staff_save_country_validation(text, text, text, jsonb, text, boolean) TO authenticated;
REVOKE EXECUTE ON FUNCTION public.admin_decide_country_validation(text, boolean, int) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.admin_decide_country_validation(text, boolean, int) TO authenticated;
REVOKE EXECUTE ON FUNCTION public.country_is_validated(text) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.country_is_validated(text) TO authenticated, service_role;