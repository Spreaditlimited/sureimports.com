import type { Metadata } from 'next';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import ServiceHero from '@/components/home/ServiceHero';
import { JsonLdScript } from '@/components/seo/JsonLd';
import { generateBreadcrumbSchema } from '@/lib/seo/schema';
import { getWholesaleCatalogue } from '@/lib/shop/wholesale/catalogue';
import WholesaleCatalogue from './WholesaleCatalogue';
import ShopSectionNav from '../ShopSectionNav';
import WholesaleBuyingGuide from './WholesaleBuyingGuide';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = {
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
};
export default async function WholesalePage() {
  const { offers } = await getWholesaleCatalogue();
  return (
    <>
      <Navbar />
      <main
        className="min-h-screen bg-[var(--si-canvas)]"
        data-si-page-theme="service"
      >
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
        <ServiceHero
          eyebrow="For Nigerian phone resellers"
          title="Wholesale phones from China, by the carton."
          description="Build a 20-phone carton with different models and colours, subject to supplier availability. Compare individual offers, then ask us to confirm your mix and final quote before payment."
          primary={{
            href: '/shop/wholesale/build-carton',
            label: 'Build a mixed carton',
          }}
          secondary={{ href: '#wholesale-offers', label: 'Explore phones' }}
          summaryTitle="A clearer way to plan your next stock order."
          steps={[
            {
              title: 'Compare offers',
              description:
                'Filter phones by model, memory and published carton price.',
            },
            {
              title: 'Choose your mix',
              description:
                'Tell us the models, quantities and colours you want in your 20-phone carton.',
            },
            {
              title: 'Confirm before payment',
              description:
                'We verify supplier stock and send the final itemised quote.',
            },
          ]}
        />
        <ShopSectionNav current="wholesale" />
        <nav
          aria-label="Wholesale buying guidance"
          className="mx-auto flex max-w-[1440px] flex-wrap gap-x-6 gap-y-2 px-4 pt-6 text-sm font-semibold text-[var(--si-accent)] sm:px-6 lg:px-8"
        >
          <a
            href="#mixed-phone-cartons"
            className="inline-flex min-h-11 items-center underline underline-offset-4"
          >
            Mixing a carton
          </a>
          <a
            href="#wholesale-phone-prices"
            className="inline-flex min-h-11 items-center underline underline-offset-4"
          >
            Understanding prices
          </a>
          <a
            href="#wholesale-order-process"
            className="inline-flex min-h-11 items-center underline underline-offset-4"
          >
            Quotes and ordering
          </a>
          <a
            href="#wholesale-delivery"
            className="inline-flex min-h-11 items-center underline underline-offset-4"
          >
            Delivery
          </a>
        </nav>
        <WholesaleCatalogue offers={offers} />
        <WholesaleBuyingGuide offers={offers} />
      </main>
      <Footer />
    </>
  );
}
