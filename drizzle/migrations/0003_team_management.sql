CREATE TABLE public.team_invites (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL UNIQUE,
  role public.app_role NOT NULL,
  invited_by uuid,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.team_invites TO service_role;
ALTER TABLE public.team_invites ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.grant_first_admin()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE inv public.team_invites;
BEGIN
  IF lower(NEW.email) = 'olivier.begro@legalisafrica1.com' THEN
    INSERT INTO public.user_roles (user_id, role) VALUES (NEW.id, 'admin') ON CONFLICT DO NOTHING;
  END IF;
  SELECT * INTO inv FROM public.team_invites WHERE email = lower(NEW.email);
  IF FOUND THEN
    INSERT INTO public.user_roles (user_id, role) VALUES (NEW.id, inv.role) ON CONFLICT DO NOTHING;
    DELETE FROM public.team_invites WHERE id = inv.id;
  END IF;
  RETURN NEW;
END $$;

CREATE OR REPLACE FUNCTION public.admin_list_team()
RETURNS TABLE (kind text, user_id uuid, email text, role text, created_at timestamptz)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin') THEN RAISE EXCEPTION 'forbidden'; END IF;
  RETURN QUERY
    SELECT 'member'::text, r.user_id, u.email::text, r.role::text, u.created_at
      FROM public.user_roles r JOIN auth.users u ON u.id = r.user_id
    UNION ALL
    SELECT 'invite'::text, NULL::uuid, i.email, i.role::text, i.created_at FROM public.team_invites i
    ORDER BY 1, 3;
END $$;

CREATE OR REPLACE FUNCTION public.admin_invite_member(_email text, _role public.app_role)
RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE e text := lower(btrim(_email)); uid uuid;
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin') THEN RAISE EXCEPTION 'forbidden'; END IF;
  IF e !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' THEN RAISE EXCEPTION 'invalid email'; END IF;
  SELECT id INTO uid FROM auth.users WHERE lower(email) = e;
  IF uid IS NOT NULL THEN
    DELETE FROM public.user_roles WHERE user_id = uid;
    INSERT INTO public.user_roles (user_id, role) VALUES (uid, _role);
    RETURN 'granted';
  END IF;
  INSERT INTO public.team_invites (email, role, invited_by) VALUES (e, _role, auth.uid())
    ON CONFLICT (email) DO UPDATE SET role = EXCLUDED.role;
  RETURN 'invited';
END $$;

CREATE OR REPLACE FUNCTION public.admin_set_member_role(_user_id uuid, _role public.app_role)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin') THEN RAISE EXCEPTION 'forbidden'; END IF;
  IF _user_id = auth.uid() THEN RAISE EXCEPTION 'cannot change own role'; END IF;
  DELETE FROM public.user_roles WHERE user_id = _user_id;
  INSERT INTO public.user_roles (user_id, role) VALUES (_user_id, _role);
END $$;

CREATE OR REPLACE FUNCTION public.admin_remove_member(_user_id uuid)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin') THEN RAISE EXCEPTION 'forbidden'; END IF;
  IF _user_id = auth.uid() THEN RAISE EXCEPTION 'cannot remove self'; END IF;
  DELETE FROM public.user_roles WHERE user_id = _user_id;
  IF NOT EXISTS (SELECT 1 FROM public.user_roles WHERE role = 'admin') THEN RAISE EXCEPTION 'last admin'; END IF;
END $$;

CREATE OR REPLACE FUNCTION public.admin_cancel_invite(_email text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin') THEN RAISE EXCEPTION 'forbidden'; END IF;
  DELETE FROM public.team_invites WHERE email = lower(btrim(_email));
END $$;

REVOKE EXECUTE ON FUNCTION public.admin_list_team() FROM public, anon;
REVOKE EXECUTE ON FUNCTION public.admin_invite_member(text, public.app_role) FROM public, anon;
REVOKE EXECUTE ON FUNCTION public.admin_set_member_role(uuid, public.app_role) FROM public, anon;
REVOKE EXECUTE ON FUNCTION public.admin_remove_member(uuid) FROM public, anon;
REVOKE EXECUTE ON FUNCTION public.admin_cancel_invite(text) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.admin_list_team() TO authenticated;
GRANT EXECUTE ON FUNCTION public.admin_invite_member(text, public.app_role) TO authenticated;
GRANT EXECUTE ON FUNCTION public.admin_set_member_role(uuid, public.app_role) TO authenticated;
GRANT EXECUTE ON FUNCTION public.admin_remove_member(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.admin_cancel_invite(text) TO authenticated;