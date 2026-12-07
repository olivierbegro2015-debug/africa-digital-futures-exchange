REVOKE ALL ON public.wave_orders FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.wave_orders TO authenticated;
GRANT ALL ON public.wave_orders TO service_role;