import { buyingGuideVariants } from './phone-guide-variants.ts';
export const iphone14ProMaxPath = '/shop/phones/iphone-14-pro-max';

export function isIphone14ProMax(name: string | null | undefined) {
  return /^iPhone 14 Pro Max\s+(?:128|256|512)GB\b/i.test(name || '');
}

export function iphone14ProMaxStorage(name: string | null | undefined) {
  return Number(name?.match(/\b(128|256|512)GB\b/i)?.[1] || 0);
}

type VariantGuide = {
  meta: string;
  summary: string;
  overview: string;
  decision: string;
  checks: string[];
};

export const iphone14ProMaxVariantGuides: Record<number, VariantGuide> =
  buyingGuideVariants('iphone-14-pro-max');

export const iphone14ProMaxStorageNotes: Record<number, string> =
  Object.fromEntries(
    Object.entries(iphone14ProMaxVariantGuides).map(([storage, guide]) => [
      Number(storage),
      guide.summary,
    ]),
  );
