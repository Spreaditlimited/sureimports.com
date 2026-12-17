import { phoneBuyingGuides } from './phone-buying-guides.ts';
import { phoneNetworkAssurance } from './phone-assurance.ts';

/** Existing guide consumers read the same seller copy as the model guide. */
export function buyingGuideVariants(slug: string) {
  const guide = phoneBuyingGuides[slug];
  if (!guide) return {};
  return Object.fromEntries(
    Object.entries(guide.variants).map(([storage, variant]) => [
      Number(storage),
      {
        meta: `Buy our refurbished ${guide.model} ${storage}GB in Nigeria. Fully unlocked, with doorstep delivery included.`,
        summary: variant.summary,
        overview: [
          ...variant.paragraphs,
          ...guide.why,
          phoneNetworkAssurance,
        ].join('\n\n'),
        decision: `${variant.summary} ${variant.paragraphs[0]}`,
        checks: [
          `Choose ${storage}GB for the local file space described above.`,
          'Your phone is supplied fully unlocked and works with Nigerian networks.',
          'Tell our team your colour and physical SIM/eSIM preferences when choosing your order.',
        ],
      },
    ]),
  );
}
