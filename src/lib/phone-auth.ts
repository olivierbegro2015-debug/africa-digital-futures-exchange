import { getCountries, parsePhoneNumberFromString } from 'libphonenumber-js';
import type { SupabaseClient } from '@supabase/supabase-js';
export type PhoneAuthClient = Pick<SupabaseClient['auth'], 'signInWithOtp' | 'verifyOtp'>;
export function normalizePhone(input: string, country: string | null): string | null {
  if (input.length > 60) return null;
  const code = getCountries().find(c => c === country?.toUpperCase());
  const parsed = code ? parsePhoneNumberFromString(input, code) : parsePhoneNumberFromString(input);
  return parsed?.isValid() ? parsed.number : null;
}
export function phoneProviderEnabled(value: unknown): boolean {
  if (!value || typeof value !== 'object') return false;
  const external = Reflect.get(value, 'external');
  return Boolean(external && typeof external === 'object' && Reflect.get(external, 'phone') === true);
}
export async function requestPhoneCode(auth: PhoneAuthClient, input: string, country: string | null, signup: boolean, enabled: boolean): Promise<string> {
  if (!enabled) throw new Error('Le service de vérification SMS n’est pas encore activé.');
  const phone = normalizePhone(input, country);
  if (!phone) throw new Error('Indiquez un numéro de téléphone valide avec son indicatif pays.');
  const { error } = await auth.signInWithOtp({ phone, options: { channel: 'sms', shouldCreateUser: signup } });
  if (error) throw new Error('Le code SMS n’a pas pu être demandé. Réessayez.');
  return phone;
}
export async function confirmPhoneCode(auth: PhoneAuthClient, phone: string, input: string): Promise<void> {
  const token = input.trim();
  if (!/^\d{1,10}$/.test(token)) throw new Error('Saisissez le code reçu par SMS.');
  const { data, error } = await auth.verifyOtp({ phone, token, type: 'sms' });
  if (error || !data.session || !data.user) throw new Error('Code incorrect ou expiré. Demandez un nouveau code.');
}