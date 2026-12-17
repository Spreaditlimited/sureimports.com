import { phoneBuyingGuides } from './phone-buying-guides.ts';
import { phoneSalesProfiles } from './sales-profiles.ts';
import { buyingGuideVariants } from './phone-guide-variants.ts';
type Variant = {
  meta: string;
  summary: string;
  overview: string;
  decision: string;
  checks: string[];
};

export type Iphone12ProGuide = {
  slug: string;
  model: string;
  source: string;
  intro: string;
  specifications: [string, string][];
  sections: { title: string; paragraphs: string[] }[];
  faqs: { question: string; answer: string }[];
  variants: Record<number, Variant>;
};

export const iphone12ProComparisonAnchor = 'iphone-12-pro-vs-iphone-12-pro-max';
export const iphone12ProPath = (slug: string) => `/shop/phones/${slug}`;

export const iphone12ProGuides: Record<string, Iphone12ProGuide> =
  Object.fromEntries(
    ['iphone-12-pro', 'iphone-12-pro-max'].map((slug) => {
      const guide = phoneBuyingGuides[slug];
      return [
        slug,
        {
          slug,
          model: guide.model,
          source: guide.source,
          intro: guide.intro,
          specifications: phoneSalesProfiles[guide.model].specifications.map(
            (line) => {
              const [label, ...rest] = line.split(':');
              return [label, rest.join(':').trim()] as [string, string];
            },
          ),
          sections: [
            { title: guide.whyHeading, paragraphs: guide.why },
            { title: guide.comparisonHeading, paragraphs: guide.comparison },
            { title: guide.everydayHeading, paragraphs: guide.everyday },
            {
              title: 'Choose your storage',
              paragraphs: Object.values(guide.variants).flatMap(
                (v) => v.paragraphs,
              ),
            },
          ],
          faqs: guide.faqs,
          variants: buyingGuideVariants(slug),
        },
      ];
    }),
  );

export function iphone12ProStorage(name: string | null | undefined) {
  return Number(
    name?.match(/^iPhone 12 Pro(?: Max)?\s+(128|256|512)GB\b/i)?.[1] || 0,
  );
}

export function iphone12ProGuideForName(name: string | null | undefined) {
  if (!iphone12ProStorage(name)) return undefined;
  return iphone12ProGuides[
    /^iPhone 12 Pro Max\s/i.test(name || '')
      ? 'iphone-12-pro-max'
      : 'iphone-12-pro'
  ];
}

type ListedPhone = {
  productName: string | null;
  productPrice: number | null;
  productStatus: string | null;
};

export function iphone12ProListedVariants<T extends ListedPhone>(
  products: T[],
  slug: string,
) {
  return products
    .filter(
      (product) =>
        iphone12ProGuideForName(product.productName)?.slug === slug &&
        Number(product.productPrice) > 0 &&
        ['', 'available'].includes(
          (product.productStatus || '').trim().toLowerCase(),
        ),
    )
    .sort(
      (a, b) =>
        iphone12ProStorage(a.productName) - iphone12ProStorage(b.productName),
    );
}

export function iphone12ProPriceData<T extends ListedPhone>(
  products: T[],
  slug: string,
) {
  const variants = iphone12ProListedVariants(products, slug);
  const prices = variants.map((product) => Number(product.productPrice));
  const pro = iphone12ProListedVariants(products, 'iphone-12-pro');
  const max = iphone12ProListedVariants(products, 'iphone-12-pro-max');
  return {
    variants,
    low: prices.length ? Math.min(...prices) : null,
    high: prices.length ? Math.max(...prices) : null,
    comparison: [128, 256, 512].map((storage) => {
      const proVariant = pro.find(
        (product) => iphone12ProStorage(product.productName) === storage,
      );
      const maxVariant = max.find(
        (product) => iphone12ProStorage(product.productName) === storage,
      );
      return {
        storage,
        pro: proVariant,
        max: maxVariant,
        difference:
          proVariant && maxVariant
            ? maxVariant.productPrice! - proVariant.productPrice!
            : null,
      };
    }),
  };
}
