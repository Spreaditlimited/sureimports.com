import type { Metadata } from 'next';
import { productShareImage } from '@/lib/seo/share';

const origin = 'https://www.sureimports.com';
export const groupBuyUrl = `${origin}/group-buy`;
export const groupBuyTitle = 'Group Buy from China to Nigeria | Sure Imports';
export const groupBuyDescription =
  'Buy from China with other Nigerian resellers. Meet supplier MOQs together in 50-unit lots, with shipping and clearing included in the confirmed price to Lagos.';

export const groupBuyMetadata: Metadata = {
  title: { absolute: groupBuyTitle },
  description: groupBuyDescription,
  alternates: { canonical: groupBuyUrl },
  robots: { index: true, follow: true },
  openGraph: {
    type: 'website',
    siteName: 'Sure Imports',
    title: groupBuyTitle,
    description: groupBuyDescription,
    url: groupBuyUrl,
  },
  twitter: {
    card: 'summary_large_image',
    title: groupBuyTitle,
    description: groupBuyDescription,
  },
};

type CampaignSeo = {
  slug: string;
  title: string;
  summary: string;
  imageUrl: string;
  visibility?: string;
};

export function campaignMetadata(c: CampaignSeo): Metadata {
  const url = `${groupBuyUrl}/${c.slug}`;
  const title = `${c.title} | Sure Imports Group Buy`;
  // Versioned catalogue URLs already include delivery transforms. Start from
  // the original asset so an inherited f_auto cannot override the share JPEG.
  const imageSource = c.imageUrl.replace(
    /(\/image\/upload\/)(?:[^/]+\/)*?(v\d+\/)/,
    '$1$2',
  );
  const images = productShareImage(imageSource, c.title);
  return {
    title: { absolute: title },
    description: c.summary,
    alternates: { canonical: url },
    robots: { index: c.visibility === 'PUBLIC', follow: true },
    openGraph: {
      type: 'website',
      siteName: 'Sure Imports',
      title,
      description: c.summary,
      url,
      images,
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description: c.summary,
      images,
    },
  };
}

export function groupBuySchema(campaigns: CampaignSeo[]) {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        '@id': `${groupBuyUrl}#webpage`,
        url: groupBuyUrl,
        name: groupBuyTitle,
        description: groupBuyDescription,
        isPartOf: { '@id': `${origin}/#website` },
        publisher: { '@id': `${origin}/#organization` },
        breadcrumb: { '@id': `${groupBuyUrl}#breadcrumb` },
        mainEntity: {
          '@type': 'ItemList',
          numberOfItems: campaigns.length,
          itemListElement: campaigns.map((c, index) => ({
            '@type': 'ListItem',
            position: index + 1,
            item: {
              '@type': 'WebPage',
              url: `${groupBuyUrl}/${c.slug}`,
              name: c.title,
              description: c.summary,
              image: c.imageUrl,
            },
          })),
        },
      },
      breadcrumbSchema(),
    ],
  };
}

export function breadcrumbSchema(c?: CampaignSeo) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    '@id': `${c ? `${groupBuyUrl}/${c.slug}` : groupBuyUrl}#breadcrumb`,
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${origin}/` },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'Group Buy',
        item: groupBuyUrl,
      },
      ...(c
        ? [
            {
              '@type': 'ListItem',
              position: 3,
              name: c.title,
              item: `${groupBuyUrl}/${c.slug}`,
            },
          ]
        : []),
    ],
  };
}

export function schemaJson(value: unknown) {
  return JSON.stringify(value).replace(/</g, '\\u003c');
}
