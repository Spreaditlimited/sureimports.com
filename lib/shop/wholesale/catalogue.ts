import { commerceData } from '@/lib/commerce-content/server';
import 'server-only';
import { prisma } from '@/lib/prisma';
import offersSource from './offers.json';
import research from './retail-research.json';
import { wholesaleModels } from './models';
import { calculateWholesalePrice, publicWholesalePrice } from './pricing';
import {
  sortWholesaleOffersByObservedValue,
  type RetailObservation,
} from './merchandising';

type SourceOffer = {
  offerId: string;
  model: string;
  modelSlug: string;
  ramStorage: string;
  colors: string[];
  supplierUsd: string;
  supplierNote: string;
  variantConfirmationRequired: boolean;
  sourceRow: number;
  sourceDate: string;
};
export type WholesaleOffer = {
  offerId: string;
  model: string;
  modelSlug: string;
  ramStorage: string;
  colors: string[];
  supplierNote: string;
  variantConfirmationRequired: boolean;
  image: string | null;
  brand: string;
  perPhoneNgn: number | null;
  cartonNgn: number | null;
  availability: 'ENQUIRY' | 'AVAILABLE' | 'UNAVAILABLE';
  leadTime: string | null;
};
export type WholesalePricing = {
  rateNgnPerUsd: string;
  allowanceNgn: string;
  markupNgn: string;
  publishedAt: string | null;
  reviewed: boolean;
};

function positiveMoney(
  value: string | number | null | undefined,
  fallback: string,
) {
  const text = String(value ?? '').trim();
  return /^\d+(?:\.\d{1,2})?$/.test(text) && Number(text) > 0 ? text : fallback;
}
function nonnegativeMoney(
  value: string | number | null | undefined,
  fallback: string,
) {
  const candidate = String(value ?? '').trim();
  return /^\d+(?:\.\d{1,2})?$/.test(candidate) ? candidate : fallback;
}
export function cartonPriceNgn(supplierUsd: string, pricing: WholesalePricing) {
  return calculateWholesalePrice({
    supplierUsd,
    rateNgnPerUsd: pricing.rateNgnPerUsd,
    allowanceNgn: pricing.allowanceNgn,
    markupNgn: pricing.markupNgn,
  });
}

export async function getWholesalePricing(): Promise<WholesalePricing> {
  try {
    const rows = await prisma.$queryRaw<
      Array<{
        publishedRateNgnPerUsd: string | null;
        publishedAllowanceNgn: string | null;
        publishedMarkupNgn: string | null;
        publishedAt: Date | null;
      }>
    >`SELECT publishedRateNgnPerUsd, publishedAllowanceNgn,
      publishedMarkupNgn, publishedAt FROM wholesale_phone_pricing WHERE id = 1`;
    const row = rows[0];
    if (
      row?.publishedAt &&
      row.publishedRateNgnPerUsd != null &&
      row.publishedAllowanceNgn != null &&
      row.publishedMarkupNgn != null &&
      Number(row.publishedRateNgnPerUsd) > 0 &&
      Number(row.publishedAllowanceNgn) >= 0 &&
      Number(row.publishedMarkupNgn) > 0
    )
      return {
        rateNgnPerUsd: positiveMoney(row.publishedRateNgnPerUsd, '1400'),
        allowanceNgn: nonnegativeMoney(row.publishedAllowanceNgn, '20000'),
        markupNgn: positiveMoney(row.publishedMarkupNgn, '25000'),
        publishedAt: row.publishedAt.toISOString(),
        reviewed: true,
      };
  } catch {
    // A local preview can render before the pricing migration is applied.
  }
  const rate = await prisma.exchange_rate
    .findUnique({ where: { id: 1 }, select: { exNairaToDollar: true } })
    .catch(() => null);
  return {
    rateNgnPerUsd: positiveMoney(rate?.exNairaToDollar, '1400'),
    allowanceNgn: '20000',
    markupNgn: '25000',
    publishedAt: null,
    reviewed: false,
  };
}

export async function getWholesaleCatalogue() {
  const pricing = await getWholesalePricing();
  const models = await getWholesaleModels();
  const managedOffers = await Promise.all(
    (offersSource as SourceOffer[]).map(async (offer) => ({
      ...offer,
      ...(await commerceData('wholesale.offer.' + offer.offerId, {
        model: offer.model,
        ramStorage: offer.ramStorage,
        colors: offer.colors,
        supplierNote: offer.supplierNote,
      })),
    })),
  );
  const [overrides, benchmarks] = await Promise.all([
    prisma.$queryRaw<
      Array<{
        offerId: string;
        publishedSupplierUsdOverride: string | null;
        availability: string;
        leadTime: string | null;
      }>
    >`SELECT offerId,publishedSupplierUsdOverride,availability,leadTime FROM wholesale_phone_offers`.catch(
      () => [],
    ),
    prisma.$queryRaw<
      Array<{
        offerId: string;
        amountNgn: string;
        retailer: string;
        sourceUrl: string;
        checkedAt: Date;
        ramStorage: string;
      }>
    >`SELECT offerId,amountNgn,retailer,sourceUrl,checkedAt,ramStorage FROM wholesale_phone_benchmarks`.catch(
      () => [],
    ),
  ]);
  const byOverride = new Map(overrides.map((row) => [row.offerId, row]));
  const offers: WholesaleOffer[] = managedOffers.map((offer) => {
    const model = models[offer.modelSlug];
    if (!model) throw new Error(`Unknown wholesale model ${offer.modelSlug}`);
    const override = byOverride.get(offer.offerId);
    const supplierUsd =
      override?.publishedSupplierUsdOverride &&
      Number(override.publishedSupplierUsdOverride) > 0
        ? String(override.publishedSupplierUsdOverride)
        : offer.supplierUsd;
    const availability =
      override?.availability === 'AVAILABLE' ||
      override?.availability === 'UNAVAILABLE'
        ? override.availability
        : 'ENQUIRY';
    const amounts = cartonPriceNgn(supplierUsd, pricing);
    const visiblePrice = publicWholesalePrice(amounts, pricing.reviewed);
    return {
      offerId: offer.offerId,
      model: offer.model,
      modelSlug: offer.modelSlug,
      ramStorage: offer.ramStorage,
      colors: offer.colors,
      supplierNote: offer.supplierNote,
      variantConfirmationRequired: offer.variantConfirmationRequired,
      image: model.image,
      brand: model.brand,
      availability,
      leadTime: override?.leadTime || null,
      ...visiblePrice,
    };
  });
  const observations: RetailObservation[] = [
    ...Object.entries(research.offers).flatMap(([offerId, entries]) =>
      entries.map((entry) => ({
        offerId,
        retailer: entry.retailer,
        amountNgn: entry.amountNgn,
        url: entry.url,
        checkedAt: research.checkedAt,
      })),
    ),
    ...benchmarks.map((row) => ({
      offerId: row.offerId,
      retailer: row.retailer,
      amountNgn: Number(row.amountNgn),
      url: row.sourceUrl,
      checkedAt: row.checkedAt.toISOString().slice(0, 10),
      ramStorage: row.ramStorage,
    })),
  ];
  return {
    offers: sortWholesaleOffersByObservedValue(offers, observations),
    pricing,
  };
}

export async function getWholesaleModels() {
  return Object.fromEntries(
    await Promise.all(
      Object.entries(wholesaleModels).map(async ([slug, model]) => [
        slug,
        await commerceData('wholesale.model.' + slug, model),
      ]),
    ),
  ) as typeof wholesaleModels;
}
export async function getWholesaleModel(slug: string) {
  return (await getWholesaleModels())[slug];
}
