import { phoneBuyingGuides } from './phone-buying-guides.ts';
import { buyingGuideVariants } from './phone-guide-variants.ts';
export type PriorityTwoVariant = {
  summary: string;
  overview: string;
  decision: string;
  checks: string[];
  meta: string;
};

export type PriorityTwoGuide = {
  slug: string;
  model: string;
  brand: 'Apple' | 'Google';
  source: string;
  intro: string;
  valueHeading: string;
  value: string[];
  comparisonHeading: string;
  comparison: string[];
  compareAnchor: string;
  variants: Record<number, PriorityTwoVariant>;
};

const comparisonAnchors: Record<string, string> = {
  'iphone-16': 'iphone-15-vs-iphone-16',
  'iphone-15': 'iphone-14-vs-iphone-15',
  'iphone-14-pro': 'iphone-14-pro-vs-iphone-15',
  'google-pixel-8-pro': 'google-pixel-8-vs-pixel-8-pro',
  'google-pixel-8': 'google-pixel-8-vs-pixel-8-pro',
};
export const priorityTwoGuides: Record<string, PriorityTwoGuide> =
  Object.fromEntries(
    Object.entries(comparisonAnchors).map(([slug, compareAnchor]) => {
      const guide = phoneBuyingGuides[slug];
      return [
        slug,
        {
          slug,
          model: guide.model,
          brand: slug.startsWith('iphone') ? 'Apple' : 'Google',
          source: guide.source,
          intro: guide.intro,
          valueHeading: guide.whyHeading,
          value: guide.why,
          comparisonHeading: guide.comparisonHeading,
          comparison: guide.comparison,
          compareAnchor,
          variants: buyingGuideVariants(slug),
        },
      ];
    }),
  );

export const priorityTwoSlugs = Object.keys(priorityTwoGuides);
export const priorityTwoPath = (slug: string) => `/shop/phones/${slug}`;

export function priorityTwoGuideForName(name: string | null | undefined) {
  return Object.values(priorityTwoGuides).find((guide) =>
    new RegExp(
      `^${guide.model.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s+(?:128|256)GB\\b`,
      'i',
    ).test(name || ''),
  );
}

export function priorityTwoStorage(name: string | null | undefined) {
  return Number(name?.match(/\b(128|256)GB\b/i)?.[1] || 0);
}
