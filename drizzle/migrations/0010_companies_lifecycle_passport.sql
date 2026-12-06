CREATE TABLE public.companies (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid(),
  name text NOT NULL CHECK (char_length(name) BETWEEN 2 AND 160),
  country_code text NOT NULL CHECK (char_length(country_code) = 2),
  legal_form text,
  tax_id text CHECK (tax_id IS NULL OR char_length(tax_id) <= 60),
  address text CHECK (address IS NULL OR char_length(address) <= 300),
  activity text CHECK (activity IS NULL OR char_length(activity) <= 300),
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.companies TO authenticated;
GRANT ALL ON public.companies TO service_role;
ALTER TABLE public.companies ENABLE ROW LEVEL SECURITY;
CREATE INDEX companies_user_idx ON public.companies (user_id);
CREATE POLICY "Own or staff companies read" ON public.companies FOR SELECT TO authenticated USING (user_id = (select auth.uid()) OR (select public.is_staff((select auth.uid()))));
CREATE POLICY "Own companies insert" ON public.companies FOR INSERT TO authenticated WITH CHECK (user_id = (select auth.uid()));
CREATE POLICY "Own companies update" ON public.companies FOR UPDATE TO authenticated USING (user_id = (select auth.uid())) WITH CHECK (user_id = (select auth.uid()));
CREATE POLICY "Own companies delete" ON public.companies FOR DELETE TO authenticated USING (user_id = (select auth.uid()));

ALTER TABLE public.cases ADD COLUMN company_id uuid REFERENCES public.companies(id) ON DELETE SET NULL;
ALTER TABLE public.cases ADD COLUMN kind text NOT NULL DEFAULT 'REGISTRATION'
  CHECK (kind IN ('REGISTRATION','ADDRESS','NAME','ACTIVITY','MANAGER','LEGAL_FORM','ESTABLISHMENT','SUSPEND','RESUME','CEASE'));
CREATE INDEX cases_company_idx ON public.cases (company_id);

CREATE TABLE public.fiscal_passports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid(),
  company_id uuid NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  token text NOT NULL UNIQUE DEFAULT encode(gen_random_bytes(18), 'hex'),
  expires_at timestamptz NOT NULL DEFAULT now() + interval '30 days',
  revoked boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.fiscal_passports TO authenticated;
GRANT ALL ON public.fiscal_passports TO service_role;
ALTER TABLE public.fiscal_passports ENABLE ROW LEVEL SECURITY;
CREATE INDEX fiscal_passports_company_idx ON public.fiscal_passports (company_id);
CREATE POLICY "Own passports read" ON public.fiscal_passports FOR SELECT TO authenticated USING (user_id = (select auth.uid()));
CREATE POLICY "Own passports insert" ON public.fiscal_passports FOR INSERT TO authenticated
  WITH CHECK (user_id = (select auth.uid()) AND EXISTS (SELECT 1 FROM public.companies c WHERE c.id = company_id AND c.user_id = (select auth.uid())));
CREATE POLICY "Own passports update" ON public.fiscal_passports FOR UPDATE TO authenticated USING (user_id = (select auth.uid())) WITH CHECK (user_id = (select auth.uid()));