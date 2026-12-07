import { useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { useCountryContext } from '@/lib/country-context';
import { confirmPhoneCode, requestPhoneCode } from '@/lib/phone-auth';
export function PhoneLogin({ enabled, signup }: { enabled: boolean; signup: boolean }) {
  const country = useCountryContext();
  const navigate = useNavigate();
  const [input, setInput] = useState('');
  const [phone, setPhone] = useState<string | null>(null);
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const send = async () => {
    setBusy(true); setError('');
    try { setPhone(await requestPhoneCode(supabase.auth, input, country, signup, enabled)); setCode(''); }
    catch (e) { setError(e instanceof Error ? e.message : 'Le code SMS n’a pas pu être demandé. Réessayez.'); }
    finally { setBusy(false); }
  };
  const confirm = async () => {
    if (!phone) return;
    setBusy(true); setError('');
    try { await confirmPhoneCode(supabase.auth, phone, code); await navigate({ to: '/espace' }); }
    catch (e) { setError(e instanceof Error ? e.message : 'Code incorrect ou expiré. Demandez un nouveau code.'); }
    finally { setBusy(false); }
  };
  return <form className="mt-4 grid gap-3" onSubmit={e => { e.preventDefault(); void (phone ? confirm() : send()); }}>
    <label className="text-sm">Numéro WhatsApp<input translate="no" autoComplete="tel" type="tel" maxLength={60} required disabled={busy || Boolean(phone)} value={input} onChange={e => setInput(e.target.value)} className="mt-1 h-11 w-full rounded-md border border-input bg-background px-3" /></label>
    {!enabled ? <p role="status" className="text-sm text-muted-foreground">Le service de vérification SMS n’est pas encore activé.</p> : null}
    {phone ? <><p className="text-sm text-muted-foreground">Code demandé par SMS au <span translate="no">{phone}</span>.</p><label className="text-sm">Code SMS<input translate="no" required autoComplete="one-time-code" inputMode="numeric" maxLength={10} disabled={busy} value={code} onChange={e => setCode(e.target.value)} className="mt-1 h-11 w-full rounded-md border border-input bg-background px-3" /></label></> : null}
    <Button type="submit" disabled={busy || !enabled} className="h-11">{phone ? 'Vérifier et se connecter' : 'Recevoir un code SMS'}</Button>
    {phone ? <Button type="button" variant="link" className="h-auto whitespace-normal py-2" disabled={busy} onClick={() => { setPhone(null); setCode(''); setError(''); }}>Changer le numéro ou demander un nouveau code</Button> : null}
    {error ? <p role="alert" className="text-sm text-destructive">{error}</p> : null}
  </form>;
}