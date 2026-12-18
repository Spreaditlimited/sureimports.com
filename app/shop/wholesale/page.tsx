import { commerceMetadata } from '@/lib/commerce-content/metadata';
import type { Metadata } from 'next';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { JsonLdScript } from '@/components/seo/JsonLd';
import { generateBreadcrumbSchema } from '@/lib/seo/schema';
import { getWholesaleCatalogue } from '@/lib/shop/wholesale/catalogue';
import WholesaleCatalogue from './WholesaleCatalogue';
import WholesaleBuyingGuide from './WholesaleBuyingGuide';
import WholesaleNavigation from './WholesaleNavigation';
import WholesaleStorefront from './WholesaleStorefront';
import styles from './WholesaleStorefront.module.css';
export const dynamic = 'force-dynamic';
export async function generateMetadata() {
  return commerceMetadata('seo.wholesale', {
    title: 'Wholesale Phones from China for Resellers in Nigeria',
    description:
      'Explore Redmi, POCO and Xiaomi wholesale phones. Build a 20-phone carton with mixed models and colours, subject to availability, and request a confirmed quote.',
    alternates: { canonical: 'https://www.sureimports.com/shop/wholesale' },
    openGraph: {
      title: 'Wholesale Phones from China for Nigerian Resellers',
      description:
        'Compare phone offers or request a mixed 20-phone carton with your preferred models and colours.',
      url: 'https://www.sureimports.com/shop/wholesale',
      images: ['/images/sure-imports-social-card.png'],
    },
    twitter: {
      card: 'summary_large_image',
      title: 'Wholesale Phones from China for Nigerian Resellers',
      description:
        'Compare offers and request a mixed 20-phone carton. Confirm stock, the exact mix and delivery in an itemised quote before payment.',
      images: ['/images/sure-imports-social-card.png'],
    },
  });
}
export default async function WholesalePage({
  searchParams,
}: {
  searchParams: Promise<{
    brand?: string | string[];
  }>;
}) {
  const requestedBrand = (await searchParams).brand;
  const initialBrand =
    typeof requestedBrand === 'string' &&
    ['Redmi', 'POCO', 'Xiaomi'].includes(requestedBrand)
      ? requestedBrand
      : 'all';
  const { offers } = await getWholesaleCatalogue();
  return (
    <>
      <Navbar />
      <main className={styles.page} data-si-page-theme="service">
        <JsonLdScript
          data={[
            {
              '@context': 'https://schema.org',
              '@type': 'CollectionPage',
              '@id': 'https://www.sureimports.com/shop/wholesale#catalog',
              name: 'Wholesale phones from China for Nigerian resellers',
              url: 'https://www.sureimports.com/shop/wholesale',
              mainEntity: {
                '@type': 'ItemList',
                itemListElement: [
                  ...new Map(offers.map((o) => [o.modelSlug, o])).values(),
                ].map((o, i) => ({
                  '@type': 'ListItem',
                  position: i + 1,
                  name: o.model,
                  url: `https://www.sureimports.com/shop/wholesale/${o.modelSlug}`,
                })),
              },
            },
            generateBreadcrumbSchema([
              { name: 'Home', url: '/' },
              { name: 'Shop', url: '/shop' },
              { name: 'Wholesale phones', url: '/shop/wholesale' },
            ]),
          ]}
        />
        <WholesaleNavigation />
        <WholesaleStorefront offers={offers} />
        <WholesaleCatalogue
          key={initialBrand}
          offers={offers}
          initialBrand={initialBrand}
        />
        <WholesaleBuyingGuide offers={offers} />
      </main>
      <Footer />
    </>
  );
}
