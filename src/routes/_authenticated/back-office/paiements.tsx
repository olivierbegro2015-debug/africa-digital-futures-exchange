import { createFileRoute, redirect } from '@tanstack/react-router';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Textarea } from '@/components/ui/textarea';
import { listWaveOrders, reviewWaveOrder } from '@/lib/wave-orders.functions';
import { waveOrderLabels, wavePricingRevisionPending } from '@/lib/wave-offers';
import { formatFcfa } from '@/lib/pricing';
import type { Database } from '@/integrations/supabase/types';

export const Route = createFileRoute('/_authenticated/back-office/paiements')({
  beforeLoad: async () => {
    const { data } = await supabase.auth.getUser();
    if (!data.user) throw redirect({ to: '/auth' });
    const role = await supabase.rpc('has_role', { _user_id: data.user.id, _role: 'admin' });
    if (role.data !== true) throw redirect({ to: '/espace' });
  },
  head: () => ({ meta: [
    { title: 'Contrôle des commandes Wave — E-DFE AFRICA' }, { name: 'description', content: 'Validation du périmètre des commandes privées et contrôle de la double facturation.' },
    { property: 'og:title', content: 'Contrôle des commandes Wave — E-DFE AFRICA' }, { property: 'og:description', content: 'Commandes privées réservées à l’administration E-DFE.' },
    { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary' }, { name: 'robots', content: 'noindex, nofollow' },
  ] }), component: TeamPayments,
});
function TeamPayments() {
  const q = useQuery({ queryKey: ['wave-orders', 'team'], queryFn: () => listWaveOrders({ data: { team: true } }), retry: false });
  return <section className="py-8"><h1 className="text-3xl font-semibold text-primary">Commandes Wave</h1><p className="mt-3 text-sm text-muted-foreground">Ne validez que le périmètre réellement disponible, accepté par le client et non déjà facturé chez SANKOFA ONE. Les prix ne sont pas modifiables ici. Un paiement ne délivre aucun document officiel.</p>
    <Button className="mt-4" variant="outline" onClick={() => q.refetch()}>Actualiser</Button>
    {q.isError ? <p role="alert" className="mt-4 text-destructive">Chargement impossible.</p> : q.isPending ? <p className="mt-4">Chargement…</p> : q.data.length === 0 ? <p className="mt-4">Aucune commande.</p> : <div className="mt-6 space-y-4">{q.data.map(o => <OrderReview key={o.id} order={o} />)}</div>}
  </section>;
}
function OrderReview({ order: o }: { order: Database['public']['Tables']['wave_orders']['Row'] }) {
  const qc = useQueryClient();
  const [note, setNote] = useState('');
  const [scope, setScope] = useState(false), [duplicate, setDuplicate] = useState(false);
  const mutation = useMutation({ mutationFn: (approve: boolean) => reviewWaveOrder({ data: { id: o.id, approve, scopeConfirmed: scope, noDuplicate: duplicate, note } }), onSuccess: () => qc.invalidateQueries({ queryKey: ['wave-orders'] }) });
  return <article className="rounded-md border border-border bg-card p-5"><h2 className="break-words font-semibold text-primary" translate="no">{o.offer_name} · {formatFcfa(o.amount)}</h2><p className="mt-2 text-sm">{waveOrderLabels[o.status]}</p><p className="mt-1 break-all text-xs text-muted-foreground" translate="no">Compte : {o.user_id} · commande : {o.id}</p>
    {o.review_note ? <p className="mt-3 whitespace-pre-wrap break-words text-sm" translate="no">{o.review_note}</p> : null}
    {o.status === 'review' ? <div className="mt-4 space-y-3">
      <label className="flex items-start gap-3 text-sm"><Checkbox checked={scope} onCheckedChange={v => setScope(v === true)} /><span>Service disponible et périmètre accepté par le client, y compris toute condition contractuelle.</span></label>
      <label className="flex items-start gap-3 text-sm"><Checkbox checked={duplicate} onCheckedChange={v => setDuplicate(v === true)} /><span>Absence de double facturation et de prestation déjà incluse chez SANKOFA ONE vérifiée.</span></label>
      <label className="block text-sm">Périmètre confirmé ou motif de clôture<Textarea className="mt-2" value={note} onChange={e => setNote(e.target.value)} maxLength={2000} /></label>
      <div className="flex flex-wrap gap-3"><Button disabled={wavePricingRevisionPending || !scope || !duplicate || note.trim().length < 10 || mutation.isPending} onClick={() => mutation.mutate(true)}>Autoriser le paiement</Button><Button variant="outline" disabled={note.trim().length < 10 || mutation.isPending} onClick={() => mutation.mutate(false)}>Clore sans paiement</Button></div>
      {mutation.isError ? <p role="alert" className="text-sm text-destructive">{mutation.error.message}</p> : null}
    </div> : null}
  </article>;
}