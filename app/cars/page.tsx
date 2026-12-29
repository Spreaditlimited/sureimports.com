import { commerceMetadata } from '@/lib/commerce-content/metadata';
import {
  CommerceCopy,
  CommerceLiteral,
  CommerceLink,
  CommerceImage,
} from '@/components/commerce/CommerceContent';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import { unstable_cache } from 'next/cache';
import VehicleStorefront from './VehicleStorefront';
import styles from './VehicleStorefront.module.css';
import { ChevronDown } from 'lucide-react';
import type { PublicVehicle } from '@/lib/vehicles/data';
import {
  vehicleCatalogue,
  vehicleRates,
  publicVehicle,
} from '@/lib/vehicles/data';
import Catalogue from './Catalogue';
import { emptyFilters } from '@/lib/vehicles/search';
import { carsSocialImage } from '@/lib/vehicles/social';
const catalogueMetadata: Metadata = {
  title: 'Electric Cars from China to Nigeria | Prices & Models',
  description:
    'Compare Chinese electric cars and commercial EVs for Nigeria. See model specifications and estimated landed prices in Naira, then request a confirmed quote for import from China.',
  alternates: { canonical: 'https://www.sureimports.com/cars' },
  openGraph: {
    title: 'Electric Cars from China to Nigeria | Sure Imports',
    description:
      'Explore Chinese electric cars, vans and trucks with estimated landed prices in Naira and a clear ordering process.',
    url: 'https://www.sureimports.com/cars',
    type: 'website',
    siteName: 'Sure Imports',
    images: [carsSocialImage],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Electric Cars from China to Nigeria | Sure Imports',
    description:
      'Explore Chinese electric cars, vans and trucks with estimated landed prices in Naira and a clear ordering process.',
    images: [{ url: carsSocialImage.url, alt: carsSocialImage.alt }],
  },
};
export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}): Promise<Metadata> {
  const query = await searchParams;
  const filtered = Object.keys(emptyFilters).some((key) => Boolean(query[key]));
  return commerceMetadata('seo.cars', {
    ...catalogueMetadata,
    robots: { index: !filtered, follow: true },
  });
}
export const dynamic = 'force-dynamic';
async function loadPublicCatalogue() {
  const [models, rates] = await Promise.all([
    vehicleCatalogue(),
    vehicleRates(),
  ]);
  return models
    .filter((model) => model.published)
    .map((model) => publicVehicle(model, rates));
}
// Share the public browsing snapshot briefly across visitors. The model-detail,
// quotation and order paths continue to read fresh data through their existing
// loaders; this cache contains only public catalogue data and estimated prices.
// This app uses the Data Cache API until Cache Components is enabled.
const publicCatalogueSnapshot = unstable_cache(
  loadPublicCatalogue,
  ['public-vehicle-catalogue-v2-shipping'],
  { revalidate: 60, tags: ['public-vehicle-catalogue'] },
);
type CatalogueData = {
  modelsPromise: Promise<PublicVehicle[]>;
};
async function HeroModels({ modelsPromise }: CatalogueData) {
  return <VehicleStorefront models={await modelsPromise} />;
}
async function CatalogueResults({ modelsPromise }: CatalogueData) {
  const models = await modelsPromise;
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'Electric cars from China to Nigeria',
    description:
      'Electric cars and commercial vehicles sourced from China on order, with estimated landed prices in Naira for Nigeria.',
    url: 'https://www.sureimports.com/cars',
    mainEntity: {
      '@type': 'ItemList',
      itemListElement: models.map((m, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: m.name,
        url: `https://www.sureimports.com/cars/models/${m.slug}`,
      })),
    },
  };
  return (
    <>
      {' '}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(schema).replace(/</g, '\\u003c'),
        }}
      />
      <Catalogue models={models} />
    </>
  );
}
export default function CarsPage() {
  const modelsPromise = publicCatalogueSnapshot();
  return (
    <main className="vehicle-catalogue vehicle-storefront-page">
      <Suspense
        fallback={
          <div className={styles.loading} role="status">
            Loading vehicles and current estimates…
          </div>
        }
      >
        <HeroModels modelsPromise={modelsPromise} />
      </Suspense>
      <details className={styles.buyingInformation}>
        <summary>
          <span>
            <CommerceCopy
              document="ui.app.cars.page"
              field="text_9c37ac27"
              fallback="Before you choose{s0}"
              slots={{
                s0: (
                  <strong>
                    <CommerceCopy
                      document="ui.app.cars.page"
                      field="text_38ddd343"
                      fallback="What the landed estimate includes"
                    />
                  </strong>
                ),
              }}
            />
          </span>
          <ChevronDown size={19} aria-hidden="true" />
        </summary>
        <section
          className="vehicle-intro"
          aria-labelledby="vehicle-intro-title"
        >
          <div>
            <p className="vehicle-eyebrow">
              <CommerceCopy
                document="ui.app.cars.page"
                field="text_4b720f85"
                fallback="CHOOSE WITH THE FULL COST IN VIEW"
              />
            </p>
            <h2 id="vehicle-intro-title">
              <CommerceCopy
                document="ui.app.cars.page"
                field="text_f20afaf8"
                fallback="Buying an electric car from China for Nigeria"
              />
            </h2>
          </div>
          <div className="vehicle-intro-copy">
            <p>
              <CommerceCopy
                document="ui.app.cars.page"
                field="text_f90ae8db"
                fallback="If you are comparing electric cars in Nigeria, start with the exact model and configuration, then check the estimated landed price. The Naira figures here combine the vehicle estimate with shipping and clearing to Lagos, including estimated duties and taxes. They are for Nigerian buyers only and can change with the supplier quote, exchange rate and configuration."
              />
            </p>
            <p>
              <CommerceCopy
                document="ui.app.cars.page"
                field="text_6146c4e6"
                fallback="These Chinese electric cars and commercial vehicles are sourced after an order; they are not local showroom stock. Select a model below to compare its battery, stated range and available variants. Tell us the specification you need and we will confirm supplier availability, final price and delivery terms in a quotation before payment. Collection and onward delivery from Lagos, registration and insurance need separate arrangements."
              />
            </p>
            <p>
              <CommerceCopy
                document="ui.app.cars.page"
                field="text_4b600112"
                fallback="Planning how to import an electric car from China? Read the {s0} and our {s1} before choosing a model."
                slots={{
                  s0: (
                    <CommerceLink href="/cars#faqs" document="ui.app.cars.page">
                      <CommerceCopy
                        document="ui.app.cars.page"
                        field="text_e5ce666d"
                        fallback="vehicle importing FAQs"
                      />
                    </CommerceLink>
                  ),
                  s1: (
                    <CommerceLink
                      href="/blog/ev-home-charging-nigeria"
                      document="ui.app.cars.page"
                    >
                      <CommerceCopy
                        document="ui.app.cars.page"
                        field="text_238f5807"
                        fallback="guide to charging an EV in Nigeria"
                      />
                    </CommerceLink>
                  ),
                }}
              />
            </p>
          </div>
        </section>
      </details>
      <Suspense
        fallback={
          <section id="range" className="vehicle-range">
            <p role="status">
              <CommerceCopy
                document="ui.app.cars.page"
                field="text_51387e8c"
                fallback="Loading vehicles and current prices…"
              />
            </p>
          </section>
        }
      >
        <CatalogueResults modelsPromise={modelsPromise} />
      </Suspense>
    </main>
  );
}
