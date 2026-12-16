const MAX_RESEARCH_AGE_DAYS = 30;
const MIN_OBSERVED_GAP_NGN = 30_000;

export type RetailObservation = {
  offerId: string;
  retailer: string;
  amountNgn: number;
  url: string;
  checkedAt: string;
  ramStorage?: string;
};

type RankedOffer = {
  offerId: string;
  model: string;
  ramStorage: string;
  perPhoneNgn: number | null;
  variantConfirmationRequired: boolean;
  availability: 'ENQUIRY' | 'AVAILABLE' | 'UNAVAILABLE';
};

function exactProductPage(url: string) {
  try {
    const path = new URL(url).pathname.toLowerCase();
    return /\/products?\/(?!-category\/)/.test(path) || path.endsWith('.html');
  } catch {
    return false;
  }
}

function retailerKey(name: string) {
  if (/jumia/i.test(name)) return 'jumia';
  if (/konga/i.test(name)) return 'konga';
  if (/slot/i.test(name)) return 'slot';
  if (/pointek/i.test(name)) return 'pointek';
  return name.trim().toLowerCase();
}

function recent(date: string, now: Date) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
  const ageDays = (now.getTime() - new Date(`${date}T12:00:00Z`).getTime()) / 86_400_000;
  return Number.isFinite(ageDays) && ageDays >= -1 && ageDays <= MAX_RESEARCH_AGE_DAYS;
}

function observedValue(offer: RankedOffer, observations: RetailObservation[], now: Date) {
  if (offer.perPhoneNgn === null || offer.variantConfirmationRequired || offer.availability === 'UNAVAILABLE') return null;
  const byRetailer = new Map<string, RetailObservation>();
  for (const source of observations) {
    if (source.offerId !== offer.offerId || (source.ramStorage && source.ramStorage !== offer.ramStorage) ||
      !recent(source.checkedAt, now) || !exactProductPage(source.url) ||
      !Number.isFinite(source.amountNgn) || source.amountNgn <= 0) continue;
    const key = retailerKey(source.retailer);
    const previous = byRetailer.get(key);
    if (!previous || source.checkedAt > previous.checkedAt) byRetailer.set(key, source);
  }
  const prices = [...byRetailer.values()].map(source => source.amountNgn).sort((a, b) => a - b);
  if (!prices.length || (prices.length > 1 && prices.at(-1)! / prices[0] > 1.25)) return null;
  const gapNgn = prices[0] - offer.perPhoneNgn;
  if (gapNgn < MIN_OBSERVED_GAP_NGN) return null;
  return { sourceCount: prices.length, gapNgn, gapShare: gapNgn / prices[0] };
}

export function sortWholesaleOffersByObservedValue<T extends RankedOffer>(
  offers: T[], observations: RetailObservation[], now = new Date(),
) {
  const value = new Map(offers.map(offer => [offer.offerId, observedValue(offer, observations, now)]));
  return [...offers].sort((a, b) => {
    const aValue = value.get(a.offerId);
    const bValue = value.get(b.offerId);
    if (aValue && bValue) return bValue.sourceCount - aValue.sourceCount ||
      bValue.gapShare - aValue.gapShare || bValue.gapNgn - aValue.gapNgn;
    if (aValue) return -1;
    if (bValue) return 1;
    if (a.availability === 'UNAVAILABLE' && b.availability !== 'UNAVAILABLE') return 1;
    if (b.availability === 'UNAVAILABLE' && a.availability !== 'UNAVAILABLE') return -1;
    if (a.perPhoneNgn === null) return b.perPhoneNgn === null ? a.model.localeCompare(b.model) : 1;
    if (b.perPhoneNgn === null) return -1;
    return a.perPhoneNgn - b.perPhoneNgn || a.model.localeCompare(b.model) || a.offerId.localeCompare(b.offerId);
  });
}
