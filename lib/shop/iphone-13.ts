import { buyingGuideVariants } from './phone-guide-variants.ts';
export const iphone13Path = '/shop/phones/iphone-13';

export function isIphone13(name: string | null | undefined) {
  return /^iPhone 13\s+(?:128|256)GB\b/i.test(name || '');
}

export function iphone13Storage(name: string | null | undefined) {
  return Number(name?.match(/\b(128|256)GB\b/i)?.[1] || 0);
}

type VariantGuide = {
  meta: string;
  summary: string;
  overview: string;
  decision: string;
  checks: string[];
};

export const iphone13VariantGuides: Record<number, VariantGuide> =
  buyingGuideVariants('iphone-13');
