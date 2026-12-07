CREATE TABLE public.case_form_data (
  case_id uuid PRIMARY KEY REFERENCES public.cases(id) ON DELETE CASCADE,
  user_id uuid NOT NULL DEFAULT auth.uid(),
  data jsonb NOT NULL DEFAULT '{}'::jsonb,
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.case_form_data TO authenticated;
GRANT ALL ON public.case_form_data TO service_role;
ALTER TABLE public.case_form_data ENABLE ROW LEVEL SECURITY;
CREATE INDEX case_form_data_user_idx ON public.case_form_data(user_id);
CREATE POLICY "Owner or staff read form data" ON public.case_form_data FOR SELECT TO authenticated
  USING ((select auth.uid()) = user_id OR (select public.is_staff((select auth.uid()))));
CREATE POLICY "Owner inserts form data" ON public.case_form_data FOR INSERT TO authenticated
  WITH CHECK ((select auth.uid()) = user_id AND EXISTS (SELECT 1 FROM public.cases c WHERE c.id = case_id AND c.user_id = (select auth.uid())));
CREATE POLICY "Owner updates form data" ON public.case_form_data FOR UPDATE TO authenticated
  USING ((select auth.uid()) = user_id) WITH CHECK ((select auth.uid()) = user_id);