CREATE OR REPLACE FUNCTION public.team_email_is_verified(_user_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public, pg_temp AS $$
 SELECT EXISTS (
  SELECT 1 FROM auth.users u JOIN auth.identities i ON i.user_id = u.id
  WHERE u.id = _user_id AND u.email_confirmed_at IS NOT NULL
    AND lower(btrim(i.identity_data->>'email')) = lower(btrim(u.email))
    AND (i.provider = 'email' OR i.identity_data->>'email_verified' = 'true')
 );
$$;
REVOKE ALL ON FUNCTION public.team_email_is_verified(uuid) FROM public, anon, authenticated;

CREATE OR REPLACE FUNCTION public.grant_first_admin()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE inv public.team_invites;
BEGIN
 IF NOT public.team_email_is_verified(NEW.id) THEN RETURN NEW; END IF;
 IF lower(btrim(NEW.email)) = 'olivier.begro@legalisafrica1.com' THEN
  INSERT INTO public.user_roles (user_id, role) VALUES (NEW.id, 'admin') ON CONFLICT DO NOTHING;
 END IF;
 SELECT * INTO inv FROM public.team_invites WHERE email = lower(btrim(NEW.email)) FOR UPDATE;
 IF FOUND AND inv.invited_by IS NOT NULL AND public.has_role(inv.invited_by, 'admin') THEN
  INSERT INTO public.user_roles (user_id, role) VALUES (NEW.id, inv.role) ON CONFLICT DO NOTHING;
  DELETE FROM public.team_invites WHERE id = inv.id;
 END IF;
 RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public.grant_first_admin() FROM public, anon, authenticated;
CREATE TRIGGER on_auth_user_confirm_team_access AFTER UPDATE OF email_confirmed_at, email, last_sign_in_at ON auth.users
 FOR EACH ROW EXECUTE FUNCTION public.grant_first_admin();

CREATE OR REPLACE FUNCTION public.admin_invite_member(_email text, _role public.app_role)
RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE e text := lower(btrim(_email)); uid uuid;
BEGIN
 IF NOT public.has_role(auth.uid(), 'admin') THEN RAISE EXCEPTION 'forbidden'; END IF;
 IF e !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' THEN RAISE EXCEPTION 'invalid email'; END IF;
 SELECT id INTO uid FROM auth.users WHERE lower(email) = e AND public.team_email_is_verified(id);
 IF uid IS NOT NULL THEN
  IF uid = auth.uid() THEN RAISE EXCEPTION 'cannot change own role'; END IF;
  IF EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = uid AND role='admin')
     AND _role <> 'admin' AND (SELECT count(*) FROM public.user_roles WHERE role='admin') <= 1 THEN RAISE EXCEPTION 'last admin'; END IF;
  DELETE FROM public.user_roles WHERE user_id = uid;
  INSERT INTO public.user_roles (user_id, role) VALUES (uid, _role);
  DELETE FROM public.team_invites WHERE email = e;
  RETURN 'granted';
 END IF;
 INSERT INTO public.team_invites (email, role, invited_by) VALUES (e, _role, auth.uid())
 ON CONFLICT (email) DO UPDATE SET role = EXCLUDED.role, invited_by = EXCLUDED.invited_by;
 RETURN 'invited';
END $$;
REVOKE EXECUTE ON FUNCTION public.admin_invite_member(text, public.app_role) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.admin_invite_member(text, public.app_role) TO authenticated;

CREATE OR REPLACE FUNCTION public.admin_set_member_role(_user_id uuid, _role public.app_role)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
BEGIN
 IF NOT public.has_role(auth.uid(), 'admin') THEN RAISE EXCEPTION 'forbidden'; END IF;
 IF _user_id = auth.uid() THEN RAISE EXCEPTION 'cannot change own role'; END IF;
 IF NOT public.team_email_is_verified(_user_id) THEN RAISE EXCEPTION 'email verification required'; END IF;
 IF EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role='admin')
    AND _role <> 'admin' AND (SELECT count(*) FROM public.user_roles WHERE role='admin') <= 1 THEN RAISE EXCEPTION 'last admin'; END IF;
 DELETE FROM public.user_roles WHERE user_id = _user_id;
 INSERT INTO public.user_roles (user_id, role) VALUES (_user_id, _role);
END $$;
REVOKE EXECUTE ON FUNCTION public.admin_set_member_role(uuid, public.app_role) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.admin_set_member_role(uuid, public.app_role) TO authenticated;