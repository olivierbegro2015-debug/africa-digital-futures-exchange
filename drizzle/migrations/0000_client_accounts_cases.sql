CREATE TABLE public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text,
  company_name text,
  country_code text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Own profile read" ON public.profiles FOR SELECT TO authenticated USING ((select auth.uid()) = id);
CREATE POLICY "Own profile insert" ON public.profiles FOR INSERT TO authenticated WITH CHECK ((select auth.uid()) = id);
CREATE POLICY "Own profile update" ON public.profiles FOR UPDATE TO authenticated USING ((select auth.uid()) = id) WITH CHECK ((select auth.uid()) = id);

CREATE OR REPLACE FUNCTION public.handle_new_user() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name) VALUES (NEW.id, NEW.raw_user_meta_data->>'full_name') ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END $$;
CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

CREATE TABLE public.cases (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid(),
  country_code text NOT NULL,
  procedure text NOT NULL,
  company_name text,
  diagnostic jsonb NOT NULL DEFAULT '{}'::jsonb,
  outcome text,
  status text NOT NULL DEFAULT 'DOCUMENTS_PENDING',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX cases_user_created_idx ON public.cases (user_id, created_at DESC);
GRANT SELECT, INSERT ON public.cases TO authenticated;
GRANT ALL ON public.cases TO service_role;
ALTER TABLE public.cases ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Own cases read" ON public.cases FOR SELECT TO authenticated USING ((select auth.uid()) = user_id);
CREATE POLICY "Own cases insert" ON public.cases FOR INSERT TO authenticated WITH CHECK ((select auth.uid()) = user_id AND status = 'DOCUMENTS_PENDING');

CREATE TABLE public.case_documents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  case_id uuid NOT NULL REFERENCES public.cases(id) ON DELETE CASCADE,
  user_id uuid NOT NULL DEFAULT auth.uid(),
  name text NOT NULL,
  storage_path text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX case_documents_case_idx ON public.case_documents (case_id, created_at DESC);
CREATE INDEX case_documents_user_idx ON public.case_documents (user_id);
GRANT SELECT, INSERT ON public.case_documents TO authenticated;
GRANT ALL ON public.case_documents TO service_role;
ALTER TABLE public.case_documents ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Own documents read" ON public.case_documents FOR SELECT TO authenticated USING ((select auth.uid()) = user_id);
CREATE POLICY "Own documents insert" ON public.case_documents FOR INSERT TO authenticated
  WITH CHECK ((select auth.uid()) = user_id AND case_id IN (SELECT id FROM public.cases WHERE user_id = (select auth.uid())));

CREATE TABLE public.case_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  case_id uuid NOT NULL REFERENCES public.cases(id) ON DELETE CASCADE,
  status text NOT NULL,
  note text,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX case_events_case_idx ON public.case_events (case_id, created_at);
GRANT SELECT ON public.case_events TO authenticated;
GRANT ALL ON public.case_events TO service_role;
ALTER TABLE public.case_events ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Own case events read" ON public.case_events FOR SELECT TO authenticated
  USING (case_id IN (SELECT id FROM public.cases WHERE user_id = (select auth.uid())));

-- Automation: log every status, advance to review on first document.
CREATE OR REPLACE FUNCTION public.log_case_status() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF TG_OP = 'INSERT' OR NEW.status IS DISTINCT FROM OLD.status THEN
    INSERT INTO public.case_events (case_id, status) VALUES (NEW.id, NEW.status);
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER cases_status_log AFTER INSERT OR UPDATE OF status ON public.cases FOR EACH ROW EXECUTE FUNCTION public.log_case_status();

CREATE OR REPLACE FUNCTION public.advance_case_on_document() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  UPDATE public.cases SET status = 'READY_FOR_REVIEW', updated_at = now()
   WHERE id = NEW.case_id AND status = 'DOCUMENTS_PENDING';
  RETURN NEW;
END $$;
CREATE TRIGGER case_documents_advance AFTER INSERT ON public.case_documents FOR EACH ROW EXECUTE FUNCTION public.advance_case_on_document();

REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM public, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.log_case_status() FROM public, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.advance_case_on_document() FROM public, anon, authenticated;

-- Storage: files under <user_id>/...
CREATE POLICY "Own case files read" ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'case-documents' AND (storage.foldername(name))[1] = (select auth.uid())::text);
CREATE POLICY "Own case files upload" ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'case-documents' AND (storage.foldername(name))[1] = (select auth.uid())::text);