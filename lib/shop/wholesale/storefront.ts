import type { WholesaleOffer } from './catalogue';

// Editorial starting points across the range, not a sales ranking.
export const featuredWholesaleIds = [
  'LT-11',
  'LT-05',
  'LT-17',
  'LT-52',
] as const;

export function selectFeaturedWholesaleOffers(
  offers: readonly WholesaleOffer[],
  selected: readonly string[] = featuredWholesaleIds,
) {
  return selected.flatMap((id) => {
    const offer = offers.find((item) => item.offerId === id);
    return offer &&
      offer.image &&
      offer.availability !== 'UNAVAILABLE' &&
      !offer.variantConfirmationRequired
      ? [offer]
      : [];
  });
}

export function wholesaleMemoryLabel(value: string) {
  const [ram, storage] = value.split('+').map((part) => part.trim());
  return storage
    ? `${/^\d+$/.test(ram) ? `${ram}GB` : ram} RAM · ${storage} storage`
    : value;
}

export function wholesaleNaira(value: number) {
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN',
    maximumFractionDigits: 0,
  }).format(value);
}

export function wholesaleStorageGb(value: string) {
  return Number.parseFloat(value) * (/TB$/i.test(value) ? 1024 : 1);
}
