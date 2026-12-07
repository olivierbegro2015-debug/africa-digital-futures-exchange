import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { authorizedWaveOffer, wavePricingRevisionPending, waveReference } from './wave-offers';
import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '@/integrations/supabase/types';

const orderId = z.object({ id: z.string().uuid() });
async function adminCheck(client: SupabaseClient<Database>, userId: string) {
  const { data, error } = await client.rpc('has_role', { _user_id: userId, _role: 'admin' });
  if (error || data !== true) throw new Error('Accès administrateur requis');
}

export const listWaveOrders = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => z.object({ team: z.boolean().default(false) }).parse(input))
  .handler(async ({ data, context }) => {
    if (data.team) await adminCheck(context.supabase, context.userId);
    let query = context.supabase.from('wave_orders').select('*').order('created_at', { ascending: false });
    if (!data.team) query = query.eq('user_id', context.userId);
    const result = await query;
    if (result.error) throw new Error('Commandes indisponibles');
    return result.data;
  });

export const requestWaveOrder = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => z.object({ id: z.string().uuid(), offerId: z.string().max(120), consent: z.literal(true) }).strict().parse(input))
  .handler(async ({ data, context }) => {
    if (wavePricingRevisionPending) throw new Error('Nouvelle grille Wave en attente de confirmation du propriétaire');
    const offer = authorizedWaveOffer(data.offerId);
    const { data: existing, error } = await context.supabase.from('wave_orders').select('*').eq('id', data.id).maybeSingle();
    if (error) throw new Error('Commande indisponible');
    if (existing) {
      if (existing.user_id !== context.userId || existing.offer_id !== offer.id) throw new Error('Commande différente');
      return existing;
    }
    // Privileged insert deliberately pins identity, immutable quote and initial status.
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
    const result = await supabaseAdmin.from('wave_orders').insert({ id: data.id, user_id: context.userId,
      offer_id: offer.id, offer_name: offer.name, amount: offer.amount, period: offer.period, status: 'review' }).select('*').single();
    if (result.error) throw new Error('Enregistrement non confirmé : réessayez la même demande');
    return result.data;
  });

export const reviewWaveOrder = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => z.object({ id: z.string().uuid(), approve: z.boolean(), scopeConfirmed: z.boolean(), noDuplicate: z.boolean(), note: z.string().trim().min(10).max(2000) }).strict()
    .refine(v => !v.approve || (v.scopeConfirmed && v.noDuplicate), 'Confirmez le périmètre et l’absence de double facturation').parse(input))
  .handler(async ({ data, context }) => {
    await adminCheck(context.supabase, context.userId);
    if (data.approve && wavePricingRevisionPending) throw new Error('Nouvelle grille Wave en attente de confirmation du propriétaire');
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
    const result = await supabaseAdmin.from('wave_orders').update({ status: data.approve ? 'ready' : 'closed',
      reviewed_by: context.userId, reviewed_at: new Date().toISOString(), review_note: data.note }).eq('id', data.id).eq('status', 'review').select('id').single();
    if (result.error) throw new Error('Cette commande ne peut plus être validée');
    return result.data;
  });

export const actOnWaveOrder = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => orderId.extend({ action: z.enum(['pay', 'check']) }).strict().parse(input))
  .handler(async ({ data, context }) => {
    if (data.action === 'pay' && wavePricingRevisionPending) throw new Error('Nouvelle grille Wave en attente de confirmation du propriétaire');
    const result = await context.supabase.from('wave_orders').select('*').eq('id', data.id).eq('user_id', context.userId).single();
    const order = result.data;
    if (result.error || !order) throw new Error('Commande introuvable');
    if (order.status === 'paid') return order;
    if (order.status === 'review' || order.status === 'closed') throw new Error('Paiement non autorisé pour cette commande');
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
    const { createWaveCheckout, readWaveCheckout } = await import('./wave-checkout.server');
    const expected = { reference: waveReference(order.id), amount: order.amount, currency: 'XOF' as const };
    let session;
    if (data.action === 'pay' && order.status === 'ready') {
      const claim = await supabaseAdmin.rpc('wave_claim_checkout', { _id: order.id, _owner: context.userId });
      if (claim.error || claim.data !== true) throw new Error('Une demande est déjà en cours : vérifiez son état');
      // Claim remains creating on ambiguity: never repeat a POST after timeout/crash.
      session = await createWaveCheckout(expected);
    } else {
      if (order.status === 'ready') return order;
      session = await readWaveCheckout(expected, order.session_id);
    }
    if (!session) throw new Error('Demande Wave non retrouvée : réessayez la vérification ou contactez l’équipe. Aucun nouveau paiement créé.');
    const status = session.verified ? 'paid' : session.checkout_status === 'expired' ? 'closed' : 'pending';
    const update = await supabaseAdmin.from('wave_orders').update({
      status, session_id: session.id, launch_url: session.wave_launch_url,
      ...(session.verified ? { paid_at: new Date().toISOString() } : {}),
    }).eq('id', order.id).eq('user_id', context.userId).in('status', ['creating', 'pending']).select('*').maybeSingle();
    if (update.error) throw new Error('État non enregistré : vérifiez à nouveau, sans refaire de paiement');
    if (update.data) return update.data;
    // A concurrent reconciliation may already have recorded paid; never downgrade it.
    const latest = await context.supabase.from('wave_orders').select('*').eq('id', order.id).eq('user_id', context.userId).single();
    if (latest.error || !latest.data) throw new Error('État indisponible');
    return latest.data;
  });