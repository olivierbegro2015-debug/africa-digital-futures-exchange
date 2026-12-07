import { z } from 'zod';
import { expectedPayment, isVerifiedWavePayment, type ExpectedPayment } from './payment-verification';

const sessionSchema = z.object({
  id: z.string().regex(/^cos-[a-zA-Z0-9-]+$/), client_reference: z.string(), amount: z.string(), currency: z.string(),
  wave_launch_url: z.string().url(), checkout_status: z.enum(['open', 'complete', 'expired']),
  payment_status: z.enum(['processing', 'cancelled', 'succeeded']),
});
export function validatedWaveSession(raw: unknown, expected: ExpectedPayment, sessionId?: string) {
  const e = expectedPayment.parse(expected), s = sessionSchema.parse(raw);
  const url = new URL(s.wave_launch_url);
  if (s.client_reference !== e.reference || s.currency !== e.currency || !/^\d+$/.test(s.amount) || Number(s.amount) !== e.amount
    || (sessionId && s.id !== sessionId) || url.origin !== 'https://pay.wave.com' || url.username || url.password
    || url.pathname !== `/c/${s.id}`) throw new Error('Réponse Wave incohérente : aucune confirmation');
  return { ...s, verified: isVerifiedWavePayment(s, e) };
}

async function request(path: string, body?: object): Promise<unknown> {
  const gateway = process.env['LOVABLE_API_KEY'], connection = process.env['UDC_WAVE_BUSINESS_PAYMENTS_API_KEY'];
  if (!gateway || !connection) throw new Error('Wave Business non configuré');
  const response = await fetch(`https://connector-gateway.lovable.dev/udc_wave_business_payments${path}`, {
    method: body ? 'POST' : 'GET', headers: { Authorization: `Bearer ${gateway}`, 'X-Connection-Api-Key': connection, 'Content-Type': 'application/json' },
    ...(body ? { body: JSON.stringify(body) } : {}), redirect: 'manual', cache: 'no-store', signal: AbortSignal.timeout(10000),
  });
  if (!response.ok) {
    const message = (await response.text()).replaceAll(gateway, '[redacted]').replaceAll(connection, '[redacted]').slice(0, 1000);
    console.error(`Wave (${response.status}): ${message}`);
    throw new Error(`Wave (${response.status}): ${message}`);
  }
  return response.json();
}

export async function createWaveCheckout(expected: ExpectedPayment) {
  const e = expectedPayment.parse(expected);
  const returnUrl = 'https://dfe.legalisafrica1.com/paiements';
  return validatedWaveSession(await request('/v1/checkout/sessions', {
    amount: String(e.amount), currency: e.currency, client_reference: e.reference,
    success_url: returnUrl, error_url: returnUrl,
  }), e);
}

export async function readWaveCheckout(expected: ExpectedPayment, sessionId: string | null) {
  const e = expectedPayment.parse(expected);
  if (sessionId) {
    if (!/^cos-[a-zA-Z0-9-]+$/.test(sessionId)) throw new Error('Référence Wave incorrecte');
    return validatedWaveSession(await request(`/v1/checkout/sessions/${encodeURIComponent(sessionId)}`), e, sessionId);
  }
  const raw = await request(`/v1/checkout/sessions/search?client_reference=${encodeURIComponent(e.reference)}`);
  const result = z.object({ result: z.array(z.unknown()) }).parse(raw).result;
  if (result.length === 0) return null;
  if (result.length !== 1) throw new Error('Plusieurs demandes Wave : contrôle par l’équipe nécessaire');
  return validatedWaveSession(result[0], e);
}