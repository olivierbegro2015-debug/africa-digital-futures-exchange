-- Live database regression test. All fictitious rows roll back inside the
-- subtransaction, including the owner-address impersonation probe.
DO $$
DECLARE owner_probe uuid := gen_random_uuid(); member_probe uuid := gen_random_uuid(); invite_probe uuid;
BEGIN
 BEGIN
  IF EXISTS (SELECT 1 FROM auth.users WHERE lower(email)='olivier.begro@legalisafrica1.com') THEN
   RAISE EXCEPTION 'Owner probe requires an isolated empty owner address; do not touch an existing account';
  END IF;
  INSERT INTO auth.users (id, email, aud, role) VALUES (owner_probe, 'olivier.begro@legalisafrica1.com', 'authenticated', 'authenticated');
  IF EXISTS (SELECT 1 FROM public.user_roles WHERE user_id=owner_probe) THEN RAISE EXCEPTION 'RULE 1: unconfirmed owner claim gained admin'; END IF;
  INSERT INTO auth.identities (id, user_id, provider_id, provider, identity_data)
   VALUES (gen_random_uuid(), owner_probe, owner_probe::text, 'lovable', jsonb_build_object('sub',owner_probe,'email','olivier.begro@legalisafrica1.com','email_verified',false));
  UPDATE auth.users SET email_confirmed_at=now() WHERE id=owner_probe;
  IF EXISTS (SELECT 1 FROM public.user_roles WHERE user_id=owner_probe) THEN RAISE EXCEPTION 'RULE 2: OAuth unverified owner claim gained admin'; END IF;
  UPDATE auth.identities SET identity_data=identity_data || '{"email_verified":true}'::jsonb WHERE user_id=owner_probe;
  UPDATE auth.users SET last_sign_in_at=now() WHERE id=owner_probe;
  IF NOT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id=owner_probe AND role='admin') THEN RAISE EXCEPTION 'RULE 3: verified owner could not obtain initial admin'; END IF;

  INSERT INTO public.team_invites (email, role, invited_by) VALUES ('team-security-probe@example.invalid','staff',owner_probe) RETURNING id INTO invite_probe;
  INSERT INTO auth.users (id,email,aud,role,email_confirmed_at) VALUES (member_probe,'team-security-probe@example.invalid','authenticated','authenticated',now());
  INSERT INTO auth.identities (id,user_id,provider_id,provider,identity_data)
   VALUES (gen_random_uuid(),member_probe,member_probe::text,'lovable',jsonb_build_object('sub',member_probe,'email','team-security-probe@example.invalid','email_verified',false));
  UPDATE auth.users SET last_sign_in_at=now() WHERE id=member_probe;
  IF EXISTS (SELECT 1 FROM public.user_roles WHERE user_id=member_probe) OR NOT EXISTS (SELECT 1 FROM public.team_invites WHERE id=invite_probe) THEN
   RAISE EXCEPTION 'RULE 4: unverified invite granted or consumed'; END IF;
  UPDATE auth.identities SET identity_data=identity_data || '{"email_verified":true}'::jsonb WHERE user_id=member_probe;
  UPDATE auth.users SET last_sign_in_at=now() WHERE id=member_probe;
  IF NOT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id=member_probe AND role='staff') OR EXISTS (SELECT 1 FROM public.team_invites WHERE id=invite_probe) THEN
   RAISE EXCEPTION 'RULE 5: verified invite not consumed and granted'; END IF;
  RAISE EXCEPTION USING ERRCODE='P9901', MESSAGE='All five security rules passed; roll back fixtures';
 EXCEPTION WHEN SQLSTATE 'P9901' THEN NULL;
 END;
 IF EXISTS (SELECT 1 FROM auth.users WHERE id IN (owner_probe,member_probe)) THEN RAISE EXCEPTION 'Fictitious users not rolled back'; END IF;
END $$;