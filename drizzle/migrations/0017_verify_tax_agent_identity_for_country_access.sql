CREATE OR REPLACE FUNCTION public.agent_country(_user_id uuid)
RETURNS text LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public,pg_temp AS $$
 SELECT t.country_code FROM public.tax_agents t JOIN auth.users u ON lower(u.email)=t.email
 WHERE u.id=_user_id AND (_user_id=auth.uid() OR auth.role()='service_role')
 AND public.team_email_is_verified(u.id) LIMIT 1
$$;