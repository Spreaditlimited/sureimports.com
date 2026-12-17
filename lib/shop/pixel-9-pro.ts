import { buyingGuideVariants } from './phone-guide-variants.ts';
export const pixel9ProPath = '/shop/phones/google-pixel-9-pro';
export const pixel9ProPrimary256Id = 'STORE1764421109848';
export const pixel9ProDuplicate256Id = 'STORE1753338854774';

export function isPixel9Pro(name: string | null | undefined) {
  return /^Google Pixel 9 Pro\s+(?:128|256|512)GB\b/i.test(name || '');
}

export function pixel9ProStorage(name: string | null | undefined) {
  return Number(name?.match(/\b(128|256|512)GB\b/i)?.[1] || 0);
}

type VariantGuide = {
  meta: string;
  summary: string;
  overview: string;
  decision: string;
  checks: string[];
};

export const pixel9ProVariantGuides: Record<number, VariantGuide> =
  buyingGuideVariants('google-pixel-9-pro');
