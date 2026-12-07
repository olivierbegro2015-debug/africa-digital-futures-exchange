CREATE TABLE public.wave_orders (
 id uuid PRIMARY KEY,
 user_id uuid NOT NULL,
 offer_id text NOT NULL,
 offer_name text NOT NULL,
 amount integer NOT NULL CHECK (amount > 0),
 currency text NOT NULL DEFAULT 'XOF' CHECK (currency = 'XOF'),
 period text NOT NULL CHECK (period IN ('once','monthly','annual')),
 status text NOT NULL DEFAULT 'review' CHECK (status IN ('review','ready','creating','pending','paid','closed')),
 review_note text,
 reviewed_by uuid,
 reviewed_at timestamptz,
 session_id text UNIQUE,
 launch_url text,
 paid_at timestamptz,
 created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.wave_orders TO authenticated;
GRANT ALL ON public.wave_orders TO service_role;
ALTER TABLE public.wave_orders ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Clients read own Wave orders" ON public.wave_orders FOR SELECT TO authenticated USING (user_id = auth.uid() OR public.has_role(auth.uid(), 'admin'::public.app_role));
CREATE FUNCTION public.wave_claim_checkout(_id uuid, _owner uuid) RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
 UPDATE public.wave_orders SET status = 'creating' WHERE id = _id AND user_id = _owner AND status = 'ready' AND reviewed_at IS NOT NULL;
 RETURN FOUND;
END $$;
REVOKE ALL ON FUNCTION public.wave_claim_checkout(uuid,uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.wave_claim_checkout(uuid,uuid) TO service_role;
COMMENT ON TABLE public.wave_orders IS 'Private service orders; payment never changes official case decisions or grants unimplemented features.';