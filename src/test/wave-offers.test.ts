import { describe, expect, it } from 'vitest';
import { waveOffers, authorizedWaveOffer } from '@/lib/wave-offers';
import { actGroups, packs, subscriptionPlans, partnerPlans, whiteLabelPlan, apiPlans, apiServices, institutionPlans } from '@/lib/pricing';

describe('All owner-authorized Wave amounts, unchanged', () => {
  it('authorizes every nonfree act and excludes every free act', () => {
    actGroups.forEach((g, gi) => g.items.forEach((p, i) => {
      if (p.price === 0) expect(() => authorizedWaveOffer(`act-${gi}-${i}`)).toThrow();
      else expect(authorizedWaveOffer(`act-${gi}-${i}`).amount).toBe(p.price);
    }));
  });
  it('preserves every pack amount', () => packs.forEach((p, i) => expect(authorizedWaveOffer(`pack-${i}`).amount).toBe(p.price)));
  it('preserves both periods for every subscription, partner and white label plan', () => {
    [...subscriptionPlans, ...partnerPlans, whiteLabelPlan].filter(p => p.monthly > 0).forEach(p => {
      expect(authorizedWaveOffer(`${p.name}-monthly`)).toMatchObject({ amount: p.monthly, period: 'monthly' });
      expect(authorizedWaveOffer(`${p.name}-annual`)).toMatchObject({ amount: p.annual, period: 'annual' });
    });
    expect(authorizedWaveOffer('BUSINESS-monthly').amount).toBe(5000);
    expect(authorizedWaveOffer('BUSINESS-annual').amount).toBe(50000);
    expect(() => authorizedWaveOffer('FREE-monthly')).toThrow();
  });
  it('preserves every API price and monthly plan', () => {
    apiServices.forEach((p, i) => expect(authorizedWaveOffer(`api-unit-${i}`).amount).toBe(p.price));
    apiPlans.forEach((p, i) => expect(authorizedWaveOffer(`api-plan-${i}`)).toMatchObject({ amount: p.monthly, period: 'monthly' }));
  });
  it('preserves all institutional totals, not unit prices', () => institutionPlans.forEach(p => expect(authorizedWaveOffer(`institution-${p.beneficiaries}`).amount).toBe(p.total)));
  it('uses unique offers and rejects unknown offers', () => {
    expect(new Set(waveOffers.map(o => o.id)).size).toBe(waveOffers.length);
    expect(() => authorizedWaveOffer('invented')).toThrow();
  });
});