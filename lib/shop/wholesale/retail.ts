import research from './retail-research.json';

export type RetailSource = { retailer: string; amountNgn: number; url: string; checkedAt: string };
export type RetailAssessment = {
  status: 'recommended' | 'below_cost' | 'no_match' | 'variant_pending' | 'dispersed';
  marketNgn: number | null;
  recommendedNgn: number | null;
  grossProfitPhoneNgn: number | null;
  grossProfitCartonNgn: number | null;
  sources: RetailSource[];
  checkedAt: string | null;
};

export const MIN_RESELLER_HEADROOM_NGN = 30000;

export function qualifiesForPublicPrice(assessment: RetailAssessment) {
  return assessment.status === 'recommended' &&
    assessment.grossProfitPhoneNgn !== null &&
    assessment.grossProfitPhoneNgn >= MIN_RESELLER_HEADROOM_NGN;
}

export function publicWholesalePrice(
  amounts: { perPhoneNgn: number; cartonNgn: number },
  assessment: RetailAssessment,
  reviewed = false,
) {
  return reviewed && qualifiesForPublicPrice(assessment)
    ? { perPhoneNgn: amounts.perPhoneNgn, cartonNgn: amounts.cartonNgn }
    : { perPhoneNgn: null, cartonNgn: null };
}

function retailerKey(name: string) {
  if (/jumia/i.test(name)) return 'jumia';
  if (/slot/i.test(name)) return 'slot';
  if (/pointek/i.test(name)) return 'pointek';
  if (/konga/i.test(name)) return 'konga';
  return name.toLowerCase().trim();
}

function fresh(date: string, now: Date) {
  const checked = new Date(`${date}T12:00:00Z`);
  const age = now.getTime() - checked.getTime();
  return Number.isFinite(checked.getTime()) && age >= -24 * 60 * 60 * 1000 && age <= 30 * 24 * 60 * 60 * 1000;
}

/** Only exact-variant, current listings from separate retailers can support a suggestion. */
export function assessRetailPrice(
  offerId: string,
  perPhoneNgn: number,
  variantConfirmationRequired: boolean,
  adminBenchmark?: RetailSource | null,
  now = new Date(),
): RetailAssessment {
  const saved = (research.offers as Record<string, Array<Omit<RetailSource, 'checkedAt'>>>)[offerId] ?? [];
  const candidates: RetailSource[] = saved.map(source => ({ ...source, checkedAt: research.checkedAt }));
  if (adminBenchmark) candidates.push(adminBenchmark);
  const byRetailer = new Map<string, RetailSource>();
  for (const source of candidates) {
    if (!fresh(source.checkedAt, now) || !Number.isFinite(source.amountNgn) || source.amountNgn <= 0 ||
      !/^https:\/\//.test(source.url)) continue;
    const key = retailerKey(source.retailer);
    const previous = byRetailer.get(key);
    if (!previous || source.checkedAt >= previous.checkedAt) byRetailer.set(key, source);
  }
  const sources = [...byRetailer.values()];
  const base = { marketNgn: null, recommendedNgn: null, grossProfitPhoneNgn: null,
    grossProfitCartonNgn: null, sources, checkedAt: sources.length ? sources.map(s => s.checkedAt).sort().at(-1)! : null };
  if (variantConfirmationRequired) return { ...base, status: 'variant_pending' };
  if (sources.length < 2) return { ...base, status: 'no_match' };
  const prices = sources.map(s => s.amountNgn).sort((a,b) => a-b);
  if ((prices.at(-1)! - prices[0]) / prices[0] > 0.25)
    return { ...base, status: 'dispersed' };
  const marketNgn = prices[0];
  const recommendedNgn = Math.floor(marketNgn / 1000) * 1000;
  if (recommendedNgn <= perPhoneNgn) return { ...base, status: 'below_cost', marketNgn };
  const grossProfitPhoneNgn = recommendedNgn - perPhoneNgn;
  return { ...base, status: 'recommended', marketNgn, recommendedNgn,
    grossProfitPhoneNgn, grossProfitCartonNgn: grossProfitPhoneNgn * 20 };
}
