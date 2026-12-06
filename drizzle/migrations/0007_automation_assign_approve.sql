ALTER TABLE public.cases ADD COLUMN assigned_to uuid;
CREATE INDEX cases_assigned_to_idx ON public.cases (assigned_to);

CREATE OR REPLACE FUNCTION public.auto_assign_case()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NEW.assigned_to IS NULL AND NEW.status = 'READY_FOR_REVIEW' THEN
    SELECT r.user_id INTO NEW.assigned_to
      FROM (SELECT DISTINCT user_id FROM public.user_roles WHERE role IN ('admin','staff')) r
      LEFT JOIN public.cases c ON c.assigned_to = r.user_id AND c.status NOT IN ('DELIVERED','OFFICIALLY_APPROVED')
     GROUP BY r.user_id ORDER BY count(c.id), random() LIMIT 1;
  END IF;
  RETURN NEW;
END $$;
REVOKE EXECUTE ON FUNCTION public.auto_assign_case() FROM public, anon, authenticated;
CREATE TRIGGER cases_auto_assign BEFORE INSERT OR UPDATE OF status ON public.cases
  FOR EACH ROW EXECUTE FUNCTION public.auto_assign_case();

CREATE OR REPLACE FUNCTION public.client_approve_case(_case_id uuid)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  UPDATE public.cases SET status = 'READY_TO_SUBMIT', updated_at = now()
   WHERE id = _case_id AND user_id = auth.uid() AND status = 'AWAITING_CLIENT_APPROVAL';
  IF NOT FOUND THEN RAISE EXCEPTION 'not allowed'; END IF;
  UPDATE public.case_events SET note = 'Accord du client donné en ligne'
   WHERE id = (SELECT id FROM public.case_events WHERE case_id = _case_id ORDER BY created_at DESC LIMIT 1);
END $$;
REVOKE EXECUTE ON FUNCTION public.client_approve_case(uuid) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.client_approve_case(uuid) TO authenticated;

CREATE OR REPLACE FUNCTION public.staff_claim_case(_case_id uuid)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT public.is_staff(auth.uid()) THEN RAISE EXCEPTION 'forbidden'; END IF;
  UPDATE public.cases SET assigned_to = auth.uid() WHERE id = _case_id;
END $$;
REVOKE EXECUTE ON FUNCTION public.staff_claim_case(uuid) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.staff_claim_case(uuid) TO authenticated;