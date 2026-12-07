CREATE OR REPLACE FUNCTION public.client_save_tax_office_context(_case_id uuid, _data jsonb)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE actor uuid := auth.uid(); k text; clean jsonb := '{}'::jsonb;
BEGIN
  IF actor IS NULL OR NOT EXISTS(SELECT 1 FROM public.cases WHERE id=_case_id AND user_id=actor) THEN RAISE EXCEPTION 'Case access denied'; END IF;
  IF _data IS NULL OR jsonb_typeof(_data)<>'object' OR octet_length(_data::text)>5000 THEN RAISE EXCEPTION 'Invalid headquarters context'; END IF;
  IF EXISTS(SELECT 1 FROM jsonb_object_keys(_data) AS fields(key) WHERE key NOT IN ('headquartersAddress','commune','quarter','taxOffice','taxOfficeAddress')) THEN RAISE EXCEPTION 'Unknown context field'; END IF;
  FOREACH k IN ARRAY ARRAY['headquartersAddress','commune','quarter','taxOffice','taxOfficeAddress'] LOOP
    IF _data ? k AND jsonb_typeof(_data->k)<>'string' THEN RAISE EXCEPTION 'Invalid context field'; END IF;
    IF length(coalesce(_data->>k,'')) > (CASE WHEN k IN ('headquartersAddress','taxOfficeAddress') THEN 500 ELSE 120 END) THEN RAISE EXCEPTION 'Context field too long'; END IF;
    clean := clean || jsonb_build_object(k,btrim(coalesce(_data->>k,'')));
  END LOOP;
  IF coalesce(clean->>'headquartersAddress','')='' OR coalesce(clean->>'commune','')='' THEN RAISE EXCEPTION 'Headquarters address and locality required'; END IF;
  INSERT INTO public.case_form_data(case_id,user_id,data) VALUES(_case_id,actor,jsonb_build_object('taxOfficeContext',clean))
  ON CONFLICT(case_id) DO UPDATE SET data=jsonb_set(case_form_data.data,'{taxOfficeContext}',clean,true),updated_at=now() WHERE case_form_data.user_id=actor;
  IF NOT FOUND THEN RAISE EXCEPTION 'Context owner mismatch'; END IF;
END;
$$;
REVOKE ALL ON FUNCTION public.client_save_tax_office_context(uuid,jsonb) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.client_save_tax_office_context(uuid,jsonb) TO authenticated,service_role;
COMMENT ON FUNCTION public.client_save_tax_office_context(uuid,jsonb) IS 'Owner-declared headquarters/office preparation only; never establishes official territorial assignment. Atomic nested merge preserves other form fields.';