ALTER TABLE public.cases ADD COLUMN location_data jsonb;
COMMENT ON COLUMN public.cases.location_data IS 'Private user-declared location preparation; never proof of cadastral certification. Existing case read policies apply.';
CREATE OR REPLACE FUNCTION public.client_save_case_location(_case_id uuid, _data jsonb)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE payload jsonb;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'authentication required'; END IF;
  IF jsonb_typeof(_data) <> 'object' OR _data IS NULL OR octet_length(_data::text) > 12000 THEN RAISE EXCEPTION 'invalid location data'; END IF;
  IF coalesce(_data->>'address','') = '' OR length(_data->>'address') > 500 THEN RAISE EXCEPTION 'address required'; END IF;
  IF coalesce(_data->>'latitude','') = '' OR coalesce(_data->>'longitude','') = '' OR NOT ((_data->>'latitude')::numeric BETWEEN -90 AND 90) OR NOT ((_data->>'longitude')::numeric BETWEEN -180 AND 180) THEN RAISE EXCEPTION 'invalid coordinates'; END IF;
  IF coalesce(_data->>'source','') NOT IN ('manual','device','map') THEN RAISE EXCEPTION 'invalid coordinate source'; END IF;
  IF coalesce(_data->>'requestStatus','') NOT IN ('PREPARING','REQUESTED','RECEIVED') THEN RAISE EXCEPTION 'invalid request status'; END IF;
  IF coalesce(_data->>'confirmed','false') <> 'true' THEN RAISE EXCEPTION 'location must be confirmed by client'; END IF;
  payload := jsonb_build_object('address', _data->>'address', 'latitude', (_data->>'latitude')::numeric, 'longitude', (_data->>'longitude')::numeric, 'source', _data->>'source', 'landmarks', left(coalesce(_data->>'landmarks',''),500), 'lot', left(coalesce(_data->>'lot',''),120), 'block', left(coalesce(_data->>'block',''),120), 'section', left(coalesce(_data->>'section',''),120), 'taxOffice', left(coalesce(_data->>'taxOffice',''),200), 'requestStatus', _data->>'requestStatus', 'requestReference', left(coalesce(_data->>'requestReference',''),200), 'confirmed', true, 'savedAt', now());
  UPDATE public.cases SET location_data = payload, updated_at = now()
  WHERE id = _case_id AND user_id = auth.uid() AND country_code = 'ci' AND kind = 'REGISTRATION' AND status NOT IN ('OFFICIALLY_APPROVED','DELIVERED');
  IF NOT FOUND THEN RAISE EXCEPTION 'not allowed'; END IF;
END $$;
REVOKE ALL ON FUNCTION public.client_save_case_location(uuid,jsonb) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.client_save_case_location(uuid,jsonb) TO authenticated;
