import { createServerFn } from '@tanstack/react-start';
import { queryOptions } from '@tanstack/react-query';
import { phoneProviderEnabled } from './phone-auth';
// Public provider readiness only: no identity, keys, or account information is returned.
export const getAuthMethods = createServerFn({ method: 'GET' }).handler(async () => {
  const url = process.env['SUPABASE_URL'];
  const key = process.env['SUPABASE_PUBLISHABLE_KEY'];
  if (!url || !key) return { phoneEnabled: false };
  try {
    const response = await fetch(`${url}/auth/v1/settings`, { headers: { apikey: key }, signal: AbortSignal.timeout(10000) });
    if (!response.ok) return { phoneEnabled: false };
    return { phoneEnabled: phoneProviderEnabled(await response.json()) };
  } catch { return { phoneEnabled: false }; }
});
export const authMethodsOptions = queryOptions({ queryKey: ['public-auth-methods'], queryFn: () => getAuthMethods(), staleTime: 30000 });