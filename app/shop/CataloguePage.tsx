import { commerceMetadata } from '@/lib/commerce-content/metadata';
import { commerceData } from '@/lib/commerce-content/server';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getShopListing, getShopMerchandising } from '@/lib/shop/catalogue';
import {
  shopCategories,
  shopListingHref,
  SHOP_ORIGIN,
  SHOP_PAGE_SIZE,
  type ShopQuery,
} from '@/lib/shop/discovery';
import { JsonLdScript } from '@/components/seo/JsonLd';
import { generateBreadcrumbSchema } from '@/lib/seo/schema';
import ShopContent from './ShopContent';
import NccShopTrust from '@/components/shop/NccShopTrust';
export async function catalogueMetadata(query: ShopQuery): Promise<Metadata> {
  const categories = await commerceData('retail.categories', shopCategories);
  const category = categories.find((c) => c.value === query.category);
  const title = `${category ? `${category.name} from China to Nigeria` : 'Shop Phones, Laptops and Watches'}${query.page > 1 ? ` — Page ${query.page}` : ''}`;
  const description =
    category?.description ||
    'Shop phones, laptops and watches sourced from China on order for delivery in Nigeria. Compare specifications, condition and prices in Naira for Nigerian buyers.';
  const url = `${SHOP_ORIGIN}${shopListingHref(query)}`;
  const image = `${SHOP_ORIGIN}/images/sure-imports-social-card.png`;
  return commerceMetadata(
    'seo.retail' + (query.category ? '.' + query.category : ''),
    {
      title,
      description,
      alternates: { canonical: url },
      robots: {
        index: !query.q && (!query.category || Boolean(category)),
        follow: true,
      },
      openGraph: { title, description, url, images: [image] },
      twitter: {
        card: 'summary_large_image',
        title,
        description,
        images: [image],
      },
    },
  );
}
export default async function CataloguePage({ query }: { query: ShopQuery }) {
  // Reject unreasonable offsets before they reach the database's integer limit.
  if (query.page > 100000) notFound();
  const categories = await commerceData('retail.categories', shopCategories);
  const isStorefront = !query.q && !query.category && query.page === 1;
  const [data, merchandising] = await Promise.all([
    getShopListing(query),
    isStorefront ? getShopMerchandising() : Promise.resolve(undefined),
  ]);
  if (query.page > Math.max(1, Math.ceil(data.totalCount / SHOP_PAGE_SIZE)))
    notFound();
  const category = categories.find((c) => c.value === query.category);
  if (query.category && !data.categories.includes(query.category)) notFound();
  const url = `${SHOP_ORIGIN}${shopListingHref(query)}`;
  return (
    <>
      <JsonLdScript
        data={[
          {
            '@context': 'https://schema.org',
            '@type': 'CollectionPage',
            '@id': `${url}#collection`,
            name: category?.name || 'Sure Imports gadget shop',
            url,
            mainEntity: {
              '@type': 'ItemList',
              itemListElement: data.products.map((p, i) => ({
                '@type': 'ListItem',
                position: (query.page - 1) * SHOP_PAGE_SIZE + i + 1,
                name: p.productName,
                url: `${SHOP_ORIGIN}/shop/${encodeURIComponent(p.pidProduct)}`,
              })),
            },
          },
          generateBreadcrumbSchema([
            { name: 'Home', url: '/' },
            { name: 'Shop', url: '/shop' },
            ...(category
              ? [
                  {
                    name: category.name,
                    url: `/shop/category/${category.slug}`,
                  },
                ]
              : []),
          ]),
        ]}
      />
      <ShopContent
        key={shopListingHref(query)}
        initialData={data}
        query={query}
        merchandising={merchandising}
        trustNotice={isStorefront ? <NccShopTrust /> : undefined}
      />
    </>
  );
}
