CREATE OR REPLACE FUNCTION public.admin_decide_country_validation(_code text, _approve boolean, _total int)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v public.country_validations;
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin') THEN RAISE EXCEPTION 'forbidden'; END IF;
  SELECT * INTO v FROM public.country_validations WHERE country_code = _code FOR UPDATE;
  IF v.status IS DISTINCT FROM 'SUBMITTED' THEN RAISE EXCEPTION 'not submitted'; END IF;
  IF _approve THEN
    IF jsonb_array_length(v.checklist) < GREATEST(_total, 7) THEN RAISE EXCEPTION 'checklist incomplete'; END IF;
    UPDATE public.country_validations SET status = 'VALIDATED', validated_by = auth.uid(), validated_at = now(), updated_at = now() WHERE country_code = _code;
  ELSE
    UPDATE public.country_validations SET status = 'DRAFT', submitted_at = NULL, updated_at = now() WHERE country_code = _code;
  END IF;
END $$;