import { createFileRoute, Link } from '@tanstack/react-router';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useRef, useState } from 'react';
import { ArrowUpRight, RefreshCw, Wallet } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { waveOffers, waveOrderLabels, wavePricingRevisionPending } from '@/lib/wave-offers';
import { formatFcfa } from '@/lib/pricing';
import { listWaveOrders, requestWaveOrder, actOnWaveOrder } from '@/lib/wave-orders.functions';

export const Route = createFileRoute('/_authenticated/paiements')({
  head: () => ({ meta: [
    { title: 'Mes paiements Wave — E-DFE AFRICA' }, { name: 'description', content: 'Commandes privées et suivi des paiements Wave E-DFE après confirmation du périmètre par l’équipe.' },
    { property: 'og:title', content: 'Mes paiements Wave — E-DFE AFRICA' }, { property: 'og:description', content: 'Suivi sécurisé des commandes et honoraires privés.' },
    { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary' }, { name: 'robots', content: 'noindex, nofollow' },
  ] }), component: Payments,
});
function Payments() {
  const qc = useQueryClient();
  const [offerId, setOfferId] = useState(waveOffers[0]?.id ?? '');
  const [consent, setConsent] = useState(false);
  const pending = useRef<{ id: string; offerId: string } | null>(null);
  const orders = useQuery({ queryKey: ['wave-orders'], queryFn: () => listWaveOrders({ data: { team: false } }), retry: false });
  const refresh = () => qc.invalidateQueries({ queryKey: ['wave-orders'] });
  const request = useMutation({ mutationFn: async () => {
    if (!consent) throw new Error('Votre accord est nécessaire');
    if (!pending.current || pending.current.offerId !== offerId) pending.current = { id: crypto.randomUUID(), offerId };
    return requestWaveOrder({ data: { ...pending.current, consent: true } });
  }, onSuccess: () => { pending.current = null; setConsent(false); void refresh(); } });
  const act = useMutation({ mutationFn: (input: { id: string; action: 'pay' | 'check' }) => actOnWaveOrder({ data: input }), onSettled: refresh });
  const offer = waveOffers.find(o => o.id === offerId);
  const error = request.error ?? act.error;
  return <section className="mx-auto max-w-5xl px-5 py-10 sm:px-6">
    <p className="text-sm font-semibold text-muted-foreground">Espace client · Wave Business</p>
    <h1 className="mt-2 text-3xl font-semibold text-primary">Mes commandes et paiements</h1>
    {wavePricingRevisionPending ? <p role="status" className="mt-4 border-l-4 border-accent bg-secondary p-4 text-sm">Une nouvelle grille est en cours de confirmation. Les nouvelles commandes et ouvertures Wave sont suspendues ; la vérification des paiements existants reste disponible.</p> : null}
    <p className="mt-3 max-w-3xl text-sm text-muted-foreground">Honoraires privés en FCFA, hors frais officiels. L’équipe confirme le service réellement disponible et l’absence de doublon SANKOFA avant d’autoriser le paiement. Un paiement n’est jamais une décision de l’administration.</p>
    <div className="mt-7 border-y border-border py-6">
      <h2 className="text-xl font-semibold text-primary">Choisir une offre</h2>
      <label id="offer-label" className="mt-4 block text-sm font-medium">Prestation ou abonnement</label>
      <Select value={offerId} onValueChange={setOfferId} disabled={request.isPending}>
        <SelectTrigger aria-labelledby="offer-label" className="mt-2 h-auto min-h-11 w-full whitespace-normal [&>span]:line-clamp-none [&>span]:whitespace-normal [&>span]:text-left"><SelectValue /></SelectTrigger>
        <SelectContent>{waveOffers.map(o => <SelectItem key={o.id} value={o.id}>{o.name} · {formatFcfa(o.amount)} · {o.period === 'annual' ? 'par an' : o.period === 'monthly' ? 'par mois' : 'à l’acte'}</SelectItem>)}</SelectContent>
      </Select>
      {offer ? <p className="mt-3 text-lg font-semibold text-primary" translate="no">{formatFcfa(offer.amount)}</p> : null}
      <p className="mt-2 text-sm text-muted-foreground">Abonnements : règlement d’une seule période, sans renouvellement ni prélèvement automatique. Les capacités proposées, API et offres institutionnelles nécessitent un périmètre confirmé par l’équipe ; aucun accès supplémentaire n’est activé automatiquement.</p>
      <label className="mt-4 flex items-start gap-3 text-sm"><Checkbox checked={consent} onCheckedChange={v => setConsent(v === true)} className="mt-0.5" /><span>Je demande la confirmation du périmètre et du prix avant de payer. Si cette prestation est déjà incluse chez SANKOFA ONE, je le signale à l’équipe.</span></label>
      <Button className="mt-4" disabled={wavePricingRevisionPending || !consent || request.isPending} onClick={() => request.mutate()}><Wallet className="h-4 w-4" />{request.isPending ? 'Enregistrement…' : 'Demander la confirmation'}</Button>
    </div>
    {error ? <p role="alert" className="mt-5 break-words text-sm text-destructive">{error.message}</p> : null}
    <div className="mt-7 flex flex-wrap items-center justify-between gap-3"><h2 className="text-2xl font-semibold text-primary">Mes commandes</h2><Button variant="outline" disabled={orders.isFetching} onClick={() => orders.refetch()}><RefreshCw className="h-4 w-4" />Actualiser</Button></div>
    {orders.isError ? <p role="alert" className="mt-4 text-destructive">Impossible de charger vos commandes. Réessayez avec Actualiser.</p> : orders.isPending ? <p className="mt-4">Chargement…</p> : orders.data.length === 0 ? <p className="mt-5 text-muted-foreground">Aucune commande.</p> : <ul className="mt-5 space-y-4">{orders.data.map(o => <li key={o.id} className="rounded-md border border-border bg-card p-5">
      <div className="flex flex-wrap justify-between gap-3"><h3 className="min-w-0 break-words font-semibold text-primary" translate="no">{o.offer_name}</h3><p className="font-semibold" translate="no">{formatFcfa(o.amount)}</p></div>
      <p className="mt-2 text-sm font-medium" aria-live="polite">{waveOrderLabels[o.status]}</p>
      <p className="mt-1 text-xs text-muted-foreground">{o.period === 'annual' ? 'Une année' : o.period === 'monthly' ? 'Un mois' : 'Une prestation'} · {new Date(o.created_at).toLocaleDateString('fr-FR')}</p>
      {o.review_note ? <p className="mt-3 whitespace-pre-wrap break-words text-sm" translate="no">{o.review_note}</p> : null}
      {o.status === 'paid' ? <p className="mt-3 text-sm text-muted-foreground">Paiement enregistré. Le suivi du service reste assuré par l’équipe, sans modification de votre statut fiscal.</p> : null}
      <div className="mt-4 flex flex-wrap gap-2">
        {o.status === 'ready' ? <Button disabled={wavePricingRevisionPending || act.isPending} onClick={() => act.mutate({ id: o.id, action: 'pay' })}>Préparer mon paiement Wave</Button> : null}
        {o.status === 'pending' && o.launch_url ? <Button asChild><a href={o.launch_url} target="_blank" rel="noopener noreferrer">Ouvrir Wave · paiement réel<ArrowUpRight className="h-4 w-4" /></a></Button> : null}
        {['creating', 'pending'].includes(o.status) ? <Button variant="outline" disabled={act.isPending} onClick={() => act.mutate({ id: o.id, action: 'check' })}><RefreshCw className="h-4 w-4" />Vérifier le paiement</Button> : null}
      </div>
      {['creating', 'pending'].includes(o.status) ? <p className="mt-3 text-xs text-muted-foreground">Après votre retour de Wave ou un refus, vérifiez l’état avant de réessayer. La même demande est conservée ; un retour « succès » seul ne confirme jamais le paiement.</p> : null}
    </li>)}</ul>}
    <div className="mt-8 flex flex-wrap gap-3"><Button asChild variant="outline"><Link to="/espace">Mes dossiers</Link></Button><Button asChild variant="outline"><Link to="/tarifs">Tous les tarifs</Link></Button></div>
  </section>;
}