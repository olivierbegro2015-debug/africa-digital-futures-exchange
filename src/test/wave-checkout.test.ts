import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createWaveCheckout, readWaveCheckout, validatedWaveSession } from '@/lib/wave-checkout.server';
const expected = { reference: 'EDFE-fictitious-order', amount: 5000, currency: 'XOF' as const };
const session = { id: 'cos-fictitious', client_reference: expected.reference, amount: '5000', currency: 'XOF', wave_launch_url: 'https://pay.wave.com/c/cos-fictitious', payment_status: 'processing', checkout_status: 'open' };
const transport = vi.fn<typeof fetch>();
beforeEach(() => {
  vi.stubGlobal('fetch', transport);
  vi.stubEnv('LOVABLE_API_KEY', 'fictitious-gateway');
  vi.stubEnv('UDC_WAVE_BUSINESS_PAYMENTS_API_KEY', 'fictitious-connection');
});
afterEach(() => { vi.unstubAllGlobals(); vi.unstubAllEnvs(); vi.restoreAllMocks(); transport.mockReset(); });
describe('Wave checkout with wholly mocked transport, never a real payment', () => {
  it('creates only the exact server quote with fixed HTTPS return addresses', async () => {
    transport.mockResolvedValue(Response.json(session));
    expect((await createWaveCheckout(expected)).verified).toBe(false);
    const call = transport.mock.calls[0];
    if (!call) throw new Error('Missing request');
    expect(call[0]).toBe('https://connector-gateway.lovable.dev/udc_wave_business_payments/v1/checkout/sessions');
    expect(call[1]?.method).toBe('POST');
    expect(JSON.parse(String(call[1]?.body))).toEqual({ amount: '5000', currency: 'XOF', client_reference: expected.reference,
      success_url: 'https://dfe.legalisafrica1.com/paiements', error_url: 'https://dfe.legalisafrica1.com/paiements' });
    expect(transport).toHaveBeenCalledTimes(1);
  });
  it.each(['LOVABLE_API_KEY', 'UDC_WAVE_BUSINESS_PAYMENTS_API_KEY'])('blocks before fetch when %s is absent', async key => {
    vi.stubEnv(key, ''); await expect(createWaveCheckout(expected)).rejects.toThrow('non configuré'); expect(transport).not.toHaveBeenCalled();
  });
  it.each([0, -1, 0.5])('rejects an invalid amount %s before transport', async amount => {
    await expect(createWaveCheckout({ ...expected, amount })).rejects.toThrow(); expect(transport).not.toHaveBeenCalled();
  });
  it.each([
    { client_reference: 'OTHER' }, { amount: '4999' }, { amount: '5e3' }, { currency: 'XAF' },
    { wave_launch_url: 'https://evil.example/c/cos-fictitious' }, { wave_launch_url: 'https://pay.wave.com/c/OTHER' },
    { wave_launch_url: 'https://user@pay.wave.com/c/cos-fictitious' }, { id: 'cos-other' },
  ])('rejects a mismatched session or unsafe launch URL %j', changes => {
    expect(() => validatedWaveSession({ ...session, ...changes }, expected, session.id)).toThrow();
  });
  it('confirms only complete and succeeded after a provider read', async () => {
    transport.mockResolvedValue(Response.json({ ...session, payment_status: 'succeeded', checkout_status: 'complete' }));
    expect((await readWaveCheckout(expected, session.id))?.verified).toBe(true);
    expect(transport.mock.calls[0]?.[1]?.method).toBe('GET');
  });
  it.each([
    { payment_status: 'succeeded', checkout_status: 'open' }, { payment_status: 'cancelled', checkout_status: 'open' },
    { payment_status: 'succeeded', checkout_status: 'expired' },
  ])('does not confirm waiting/refused/expired sessions %j', changes => expect(validatedWaveSession({ ...session, ...changes }, expected).verified).toBe(false));
  it('recovers a lost session by searching the stored reference, never creates another', async () => {
    transport.mockResolvedValue(Response.json({ result: [session] }));
    expect((await readWaveCheckout(expected, null))?.id).toBe(session.id);
    expect(transport.mock.calls[0]?.[0]).toContain('/search?client_reference=EDFE-fictitious-order');
    expect(transport.mock.calls[0]?.[1]?.method).toBe('GET');
  });
  it('returns null for a missing session and rejects duplicate search results', async () => {
    transport.mockResolvedValueOnce(Response.json({ result: [] })).mockResolvedValueOnce(Response.json({ result: [session, session] }));
    expect(await readWaveCheckout(expected, null)).toBeNull();
    await expect(readWaveCheckout(expected, null)).rejects.toThrow('Plusieurs');
  });
  it('does not retry ambiguous creation after a network error', async () => {
    transport.mockRejectedValue(new Error('network')); await expect(createWaveCheckout(expected)).rejects.toThrow('network'); expect(transport).toHaveBeenCalledTimes(1);
  });
  it('redacts both credentials from provider errors and never retries', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    transport.mockResolvedValue(new Response('fictitious-gateway fictitious-connection', { status: 401 }));
    await expect(createWaveCheckout(expected)).rejects.toThrow('Wave (401): [redacted] [redacted]'); expect(transport).toHaveBeenCalledTimes(1);
  });
});