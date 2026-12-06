CREATE OR REPLACE FUNCTION public.advance_case_on_review()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NEW.review_status = 'REJECTED' THEN
    UPDATE public.cases SET status = 'DOCUMENTS_PENDING', updated_at = now()
     WHERE id = NEW.case_id AND status IN ('READY_FOR_REVIEW', 'IN_REVIEW');
  ELSIF NEW.review_status = 'ACCEPTED' AND NOT EXISTS (
    SELECT 1 FROM public.case_documents WHERE case_id = NEW.case_id AND review_status <> 'ACCEPTED'
  ) THEN
    UPDATE public.cases SET status = 'IN_REVIEW', updated_at = now()
     WHERE id = NEW.case_id AND status = 'READY_FOR_REVIEW';
  END IF;
  RETURN NEW;
END $$;
REVOKE EXECUTE ON FUNCTION public.advance_case_on_review() FROM public, anon, authenticated;
CREATE TRIGGER case_documents_review_advance AFTER UPDATE OF review_status ON public.case_documents
  FOR EACH ROW WHEN (OLD.review_status IS DISTINCT FROM NEW.review_status)
  EXECUTE FUNCTION public.advance_case_on_review();