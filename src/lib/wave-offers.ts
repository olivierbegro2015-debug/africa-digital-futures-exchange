import { actGroups, subscriptionPlans, packs, partnerPlans, whiteLabelPlan, apiServices, apiPlans, institutionPlans } from './pricing';

export type WaveOffer = { id: string; name: string; amount: number; period: 'once' | 'monthly' | 'annual'; category: string };
// Owner confirmed the act-price revision and cumulative progression.
export const wavePricingRevisionPending = false;
// Owner authorized every catalog amount; availability still requires a reviewed order.
export const waveOffers: WaveOffer[] = [
  ...actGroups.flatMap((group, g) => group.items.map((item, i) => ({ id: `act-${g}-${i}`, name: item.name, amount: item.price, period: 'once' as const, category: group.name }))),
  ...packs.map((p, i) => ({ id: `pack-${i}`, name: p.name, amount: p.price, period: 'once' as const, category: 'Packs' })),
  ...[...subscriptionPlans, ...partnerPlans, whiteLabelPlan].flatMap(p => [
    { id: `${p.name}-monthly`, name: p.name, amount: p.monthly, period: 'monthly' as const, category: 'Abonnements et partenaires' },
    { id: `${p.name}-annual`, name: p.name, amount: p.annual, period: 'annual' as const, category: 'Abonnements et partenaires' },
  ]),
  ...apiServices.map((p, i) => ({ id: `api-unit-${i}`, name: p.name, amount: p.price, period: 'once' as const, category: 'API · sur contrat' })),
  ...apiPlans.map((p, i) => ({ id: `api-plan-${i}`, name: p.name, amount: p.monthly, period: 'monthly' as const, category: 'API · sur contrat' })),
  ...institutionPlans.map(p => ({ id: `institution-${p.beneficiaries}`, name: `Programme · ${p.beneficiaries} bénéficiaires`, amount: p.total, period: 'once' as const, category: 'Institutions · sur contrat' })),
].filter(p => p.amount > 0);

export function authorizedWaveOffer(id: string): WaveOffer {
  const offer = waveOffers.find(p => p.id === id);
  if (!offer) throw new Error('Offre non reconnue');
  return offer;
}

export const waveOrderLabels: Record<string, string> = {
  review: 'À confirmer par l’équipe', ready: 'Prêt à payer', creating: 'Vérification de la demande Wave',
  pending: 'Paiement en attente', paid: 'Paiement confirmé par Wave', closed: 'Demande close · contacter l’équipe',
};
export function waveReference(id: string) { return `EDFE-${id}`; }