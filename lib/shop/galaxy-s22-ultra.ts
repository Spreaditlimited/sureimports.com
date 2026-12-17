import { buyingGuideVariants } from './phone-guide-variants.ts';
export const galaxyS22UltraPath = '/shop/phones/samsung-galaxy-s22-ultra';
export const galaxyS22UltraProductId = 'STORE1743977515337';

export function isGalaxyS22Ultra(name: string | null | undefined) {
  return /^Samsung Galaxy S22 Ultra\s+256GB\b/i.test(name || '');
}

export const galaxyS22UltraGuide = buyingGuideVariants(
  'samsung-galaxy-s22-ultra',
)[256];
