import { beforeEach, describe, expect, it, vi } from 'vitest';
const mocks = vi.hoisted(() => ({ read: vi.fn(), write: vi.fn(), role: vi.fn(), claim: vi.fn(), create: vi.fn(), check: vi.fn(), insert: vi.fn(), update: vi.fn(), eq: vi.fn() }));
const pricing = vi.hoisted(() => ({ pending: false }));
vi.mock('@/lib/wave-offers', async importOriginal => ({ ...await importOriginal<typeof import('@/lib/wave-offers')>(), get wavePricingRevisionPending() { return pricing.pending; } }));
vi.mock('@tanstack/react-start', () => ({ createServerFn: () => {
  let validator: (input: unknown) => unknown = x => x;
  const chain = { middleware: () => chain, inputValidator: (fn: typeof validator) => { validator = fn; return chain; },
    handler: (fn: (args: unknown) => unknown) => async (arg: { data: unknown; context: unknown }) => fn({ ...arg, data: validator(arg.data) }) };
  return chain;
} }));
vi.mock('@/integrations/supabase/auth-middleware', () => ({ requireSupabaseAuth: {} }));
vi.mock('@/integrations/supabase/client.server', () => ({ supabaseAdmin: {
  from: () => writer(), rpc: mocks.claim,
} }));
vi.mock('@/lib/wave-checkout.server', () => ({ createWaveCheckout: mocks.create, readWaveCheckout: mocks.check }));
import { actOnWaveOrder, requestWaveOrder, reviewWaveOrder, listWaveOrders } from '@/lib/wave-orders.functions';
function writer() {
  const b = { insert: mocks.insert, update: mocks.update, select: () => b, eq: () => b, in: () => b, single: mocks.write, maybeSingle: mocks.write };
  mocks.insert.mockReturnValue(b); mocks.update.mockReturnValue(b); return b;
}
function context() {
  const b = { select: () => b, eq: mocks.eq, order: () => b, single: mocks.read, maybeSingle: mocks.read };
  mocks.eq.mockReturnValue(b);
  return { userId: 'fictitious-owner', supabase: { from: () => b, rpc: mocks.role } };
}
const id = 'a0000000-0000-4000-8000-000000000001';
const order = { id, user_id: 'fictitious-owner', offer_id: 'BUSINESS-monthly', offer_name: 'BUSINESS', amount: 5000, currency: 'XOF', period: 'monthly', status: 'ready', session_id: null };
function handler(fn: unknown) { return fn as (arg: unknown) => Promise<unknown>; }
beforeEach(() => { pricing.pending = false; Object.values(mocks).forEach(m => m.mockReset()); mocks.read.mockResolvedValue({ data: order, error: null }); mocks.write.mockResolvedValue({ data: order, error: null }); mocks.claim.mockResolvedValue({ data: true, error: null }); mocks.role.mockResolvedValue({ data: false, error: null }); });
describe('Wave order security and safe recovery', () => {
  it('holds new orders and checkouts while the owner clarifies revised prices', async () => {
    pricing.pending = true;
    await expect(handler(requestWaveOrder)({ data: { id, offerId:'BUSINESS-monthly', consent:true }, context: context() })).rejects.toThrow('attente');
    await expect(handler(actOnWaveOrder)({ data:{ id, action:'pay' }, context:context() })).rejects.toThrow('attente');
    expect(mocks.insert).not.toHaveBeenCalled(); expect(mocks.create).not.toHaveBeenCalled();
  });
  it('still permits confirmation reads for an existing paid order during price clarification', async () => {
    pricing.pending = true; mocks.read.mockResolvedValue({ data:{ ...order,status:'paid' },error:null });
    await expect(handler(actOnWaveOrder)({ data:{id,action:'check'},context:context() })).resolves.toMatchObject({ status:'paid' });
    expect(mocks.create).not.toHaveBeenCalled();
  });
  it('stores an immutable owner-scoped quote in review, never creates payment on request', async () => {
    mocks.read.mockResolvedValue({ data: null, error: null });
    await handler(requestWaveOrder)({ data: { id, offerId: 'BUSINESS-monthly', consent: true }, context: context() });
    expect(mocks.insert).toHaveBeenCalledWith({ id, user_id: 'fictitious-owner', offer_id: 'BUSINESS-monthly', offer_name: 'BUSINESS', amount: 5000, period: 'monthly', status: 'review' });
    expect(mocks.create).not.toHaveBeenCalled();
  });
  it('rejects a browser supplied price and missing consent', async () => {
    await expect(handler(requestWaveOrder)({ data: { id, offerId: 'BUSINESS-monthly', consent: true, amount: 1 }, context: context() })).rejects.toThrow();
    await expect(handler(requestWaveOrder)({ data: { id, offerId: 'BUSINESS-monthly', consent: false }, context: context() })).rejects.toThrow();
    expect(mocks.insert).not.toHaveBeenCalled();
  });
  it('reuses the same request after a lost response and denies another owner', async () => {
    await handler(requestWaveOrder)({ data: { id, offerId: 'BUSINESS-monthly', consent: true }, context: context() });
    expect(mocks.insert).not.toHaveBeenCalled();
    mocks.read.mockResolvedValue({ data: { ...order, user_id: 'other' }, error: null });
    await expect(handler(requestWaveOrder)({ data: { id, offerId: 'BUSINESS-monthly', consent: true }, context: context() })).rejects.toThrow('différente');
  });
  it.each(['review', 'closed'])('does not create checkout for %s orders', async status => {
    mocks.read.mockResolvedValue({ data: { ...order, status }, error: null });
    await expect(handler(actOnWaveOrder)({ data: { id, action: 'pay' }, context: context() })).rejects.toThrow('non autorisé'); expect(mocks.create).not.toHaveBeenCalled();
  });
  it('requires a successful atomic claim before checkout', async () => {
    mocks.claim.mockResolvedValue({ data: false, error: null });
    await expect(handler(actOnWaveOrder)({ data: { id, action: 'pay' }, context: context() })).rejects.toThrow('déjà'); expect(mocks.create).not.toHaveBeenCalled();
  });
  it('uses the stored amount and reference, not browser payment claims', async () => {
    mocks.create.mockResolvedValue({ id: 'cos-test', wave_launch_url: 'https://pay.wave.com/c/cos-test', verified: false, checkout_status: 'open' });
    await handler(actOnWaveOrder)({ data: { id, action: 'pay' }, context: context() });
    expect(mocks.create).toHaveBeenCalledWith({ reference: `EDFE-${id}`, amount: 5000, currency: 'XOF' });
    expect(mocks.update).toHaveBeenCalledWith({ status: 'pending', session_id: 'cos-test', launch_url: 'https://pay.wave.com/c/cos-test' });
  });
  it('recovers an ambiguous creation with GET only, never a second checkout', async () => {
    mocks.create.mockRejectedValue(new Error('timeout'));
    await expect(handler(actOnWaveOrder)({ data: { id, action: 'pay' }, context: context() })).rejects.toThrow('timeout');
    mocks.read.mockResolvedValue({ data: { ...order, status: 'creating' }, error: null }); mocks.check.mockResolvedValue(null);
    await expect(handler(actOnWaveOrder)({ data: { id, action: 'pay' }, context: context() })).rejects.toThrow('non retrouvée');
    expect(mocks.create).toHaveBeenCalledTimes(1); expect(mocks.check).toHaveBeenCalledTimes(1);
  });
  it('does not call a provider or rewrite a previously confirmed payment', async () => {
    mocks.read.mockResolvedValue({ data: { ...order, status: 'paid' }, error: null });
    await handler(actOnWaveOrder)({ data: { id, action: 'check' }, context: context() });
    expect(mocks.create).not.toHaveBeenCalled(); expect(mocks.check).not.toHaveBeenCalled(); expect(mocks.update).not.toHaveBeenCalled();
  });
  it('scopes checkout reads to the caller and rejects an inaccessible order', async () => {
    mocks.read.mockResolvedValue({ data: null, error: new Error('denied') });
    await expect(handler(actOnWaveOrder)({ data: { id, action: 'pay' }, context: context() })).rejects.toThrow('introuvable');
    expect(mocks.eq).toHaveBeenCalledWith('user_id', 'fictitious-owner'); expect(mocks.claim).not.toHaveBeenCalled();
  });
  it('denies team listing and approval before any privileged write for nonadmins', async () => {
    await expect(handler(listWaveOrders)({ data: { team: true }, context: context() })).rejects.toThrow('administrateur');
    await expect(handler(reviewWaveOrder)({ data: { id, approve: true, scopeConfirmed: true, noDuplicate: true, note: 'Périmètre confirmé' }, context: context() })).rejects.toThrow('administrateur');
    expect(mocks.update).not.toHaveBeenCalled();
  });
  it('requires both scope and no-double-billing confirmations', async () => {
    mocks.role.mockResolvedValue({ data: true, error: null });
    for (const changes of [{ scopeConfirmed: false }, { noDuplicate: false }]) await expect(handler(reviewWaveOrder)({ data: { id, approve: true, scopeConfirmed: true, noDuplicate: true, note: 'Périmètre confirmé', ...changes }, context: context() })).rejects.toThrow();
    expect(mocks.update).not.toHaveBeenCalled();
  });
});