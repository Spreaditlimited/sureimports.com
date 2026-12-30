import { productShareImage, shareSummary } from '@/lib/seo/share';
import { commerceData } from '@/lib/commerce-content/server';
import { applyCommerceSeo } from '@/lib/commerce-content/metadata';
import { emptyListingContent } from '@/lib/commerce-content/listing';
import type { Metadata } from 'next';
import { notFound, permanentRedirect } from 'next/navigation';
import { getShopProduct, getRelatedProducts } from '@/lib/shop/catalogue';
import {
  productDescription,
  shopProductSchema,
  shopProductUrl,
  shopCategories,
  SHOP_ORIGIN,
} from '@/lib/shop/discovery';
import { resolveMediaUrl } from '@/lib/cloudinary/url';
import { JsonLdScript } from '@/components/seo/JsonLd';
import { generateBreadcrumbSchema } from '@/lib/seo/schema';
import ProductDetailsContent from './ProductDetailsContent';
import NccShopTrust from '@/components/shop/NccShopTrust';
import UnavailableProduct from '@/components/shop/UnavailableProduct';
import { unavailableProductMessage } from '@/lib/shop/product-availability';
import {
  pixel9ProDuplicate256Id,
  pixel9ProPrimary256Id,
} from '@/lib/shop/pixel-9-pro';

export const dynamic = 'force-dynamic';
type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const slug = (await params).slug;
  if (slug === pixel9ProDuplicate256Id)
    permanentRedirect(`/shop/${pixel9ProPrimary256Id}`);
  const product = await getShopProduct(slug);
  if (!product) notFound();
  const unavailable = product.productStatus === 'unavailable';
  const title = unavailable
    ? `${product.productName} — ${unavailableProductMessage}`
    : `${product.productName} in Nigeria`;
  const description = productDescription(product);
  const url = shopProductUrl(product.pidProduct);
  const rawImage = resolveMediaUrl(product.productImage);
  const image = rawImage ? new URL(rawImage, SHOP_ORIGIN).href : undefined;
  const listing = await commerceData(
    'listing.retail.' + product.pidProduct,
    emptyListingContent,
  );
  const socialDescription = unavailable
    ? description
    : shareSummary(
        `${product.productName || 'Product'}. ${product.productDescription || listing.body || description}`,
      );
  const socialImages = productShareImage(
    image,
    product.productName || 'Product',
  );
  return applyCommerceSeo(
    {
      title,
      description,
      alternates: { canonical: url },
      ...(unavailable ? { robots: { index: false, follow: true } } : {}),
      openGraph: {
        title,
        description: socialDescription,
        url,
        type: 'website',
        images: socialImages,
      },
      twitter: {
        card: 'summary_large_image',
        title,
        description: socialDescription,
        images: socialImages,
      },
    },
    unavailable ? emptyListingContent.seo : listing.seo,
  );
}
export default async function ProductPage({ params }: Props) {
  const slug = (await params).slug;
  if (slug === pixel9ProDuplicate256Id)
    permanentRedirect(`/shop/${pixel9ProPrimary256Id}`);
  const product = await getShopProduct(slug);
  if (!product) notFound();
  const relatedProducts = await getRelatedProducts(product);
  const rawImage = resolveMediaUrl(product.productImage);
  const image = rawImage ? new URL(rawImage, SHOP_ORIGIN).href : undefined;
  const category = shopCategories.find(
    (c) => c.value === product.productCategory,
  );
  return (
    <>
      <JsonLdScript
        data={[
          {
            '@context': 'https://schema.org',
            ...shopProductSchema(product, image),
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
            {
              name: product.productName || 'Product',
              url: `/shop/${product.pidProduct}`,
            },
          ]),
        ]}
      />
      {product.productStatus === 'unavailable' ? (
        <UnavailableProduct product={product} alternatives={relatedProducts} />
      ) : (
        <ProductDetailsContent
          key={product.pidProduct}
          product={product}
          relatedProducts={relatedProducts}
          trustNotice={
            ['phone', 'phones'].includes(
              (product.productCategory || '').toLowerCase(),
            ) ? (
              <NccShopTrust compact />
            ) : undefined
          }
        />
      )}
    </>
  );
}
