import {
  PhoneGuideOverview,
  PhoneGuideReading,
  PhoneGuideNextStep,
} from '@/components/shop/PhoneGuideLayout';
import type { Metadata } from 'next';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import ProductImage from '@/components/shop/ProductImage';
import { JsonLdScript } from '@/components/seo/JsonLd';
import { prisma } from '@/lib/prisma';
import { resolveMediaUrl } from '@/lib/cloudinary/url';
import { generateBreadcrumbSchema } from '@/lib/seo/schema';
import {
  iphone14ProMaxPath,
  iphone14ProMaxStorage,
  iphone14ProMaxStorageNotes,
  isIphone14ProMax,
} from '@/lib/shop/iphone-14-pro-max';
import { productConditionLabel, shopProductUrl } from '@/lib/shop/discovery';

export const dynamic = 'force-dynamic';

const url = `https://www.sureimports.com${iphone14ProMaxPath}`;
const appleSpecs = 'https://support.apple.com/en-gb/111846';
const appleModels = 'https://support.apple.com/en-gb/108044';

export const metadata: Metadata = {
  title: 'iPhone 14 Pro Max Price in Nigeria | Refurbished Variants',
  description:
    'Compare Sure Imports iPhone 14 Pro Max 128GB, 256GB and 512GB prices in Nigeria. Understand the display, cameras, SIM options and refurbished checks before ordering.',
  alternates: { canonical: url },
  openGraph: {
    title: 'iPhone 14 Pro Max Price in Nigeria | Sure Imports',
    description:
      'Compare current refurbished iPhone 14 Pro Max variants, prices and buying considerations for delivery in Nigeria.',
    url,
    type: 'website',
  },
};

const money = (amount: number) =>
  `₦${amount.toLocaleString('en-NG', { maximumFractionDigits: 0 })}`;

export default async function Iphone14ProMaxPage() {
  const candidates = await prisma.store.findMany({
    where: {
      productVisibility: true,
      productCategory: 'phone',
      productName: { startsWith: 'iPhone 14 Pro Max' },
      productPrice: { gt: 0 },
    },
    select: {
      pidProduct: true,
      productName: true,
      productPrice: true,
      productImage: true,
      productCondition: true,
      productStatus: true,
    },
  });
  const variants = candidates
    .filter(
      (item) =>
        isIphone14ProMax(item.productName) &&
        item.productStatus !== 'unavailable',
    )
    .sort(
      (a, b) =>
        iphone14ProMaxStorage(a.productName) -
        iphone14ProMaxStorage(b.productName),
    );
  const prices = variants.map((item) => item.productPrice || 0);
  const lowest = prices.length ? Math.min(...prices) : null;
  const highest = prices.length ? Math.max(...prices) : null;

  return (
    <>
      <JsonLdScript
        data={[
          {
            '@context': 'https://schema.org',
            '@type': 'CollectionPage',
            '@id': `${url}#webpage`,
            name: 'iPhone 14 Pro Max price in Nigeria',
            url,
            description:
              'Current Sure Imports iPhone 14 Pro Max variants and practical buying guidance for Nigeria.',
            mainEntity: {
              '@type': 'ItemList',
              itemListElement: variants.map((item, index) => ({
                '@type': 'ListItem',
                position: index + 1,
                name: item.productName,
                url: shopProductUrl(item.pidProduct),
              })),
            },
          },
          generateBreadcrumbSchema([
            { name: 'Home', url: '/' },
            { name: 'Shop', url: '/shop' },
            { name: 'Phone prices', url: '/shop/phone-prices' },
            { name: 'iPhone 14 Pro Max', url: iphone14ProMaxPath },
          ]),
        ]}
      />
      <Navbar />
      <main className="min-h-screen bg-[#fcfcfd] px-4 pb-20 pt-28 text-slate-900 dark:bg-slate-950 dark:text-white sm:px-6 lg:px-8">
        <div className="si-public-inner">
          <nav
            className="text-sm text-slate-500 dark:text-slate-400"
            aria-label="Breadcrumb"
          >
            <Link href="/shop" className="underline underline-offset-4">
              Shop
            </Link>{' '}
            /{' '}
            <Link
              href="/shop/phone-prices"
              className="underline underline-offset-4"
            >
              Phone prices
            </Link>{' '}
            / iPhone 14 Pro Max
          </nav>

          <header className="max-w-4xl py-12">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#48439B] dark:text-indigo-300">
              Phone model guide
            </p>
            <h1 className="mt-4 text-4xl font-bold tracking-tight sm:text-5xl">
              iPhone 14 Pro Max price in Nigeria
            </h1>
            <p className="mt-5 text-lg leading-relaxed text-slate-600 dark:text-slate-300">
              Compare the refurbished iPhone 14 Pro Max variants currently
              listed by Sure Imports. The prices below are for the exact storage
              options shown and include delivery to your address in Nigeria. We
              source each phone from China after you order and confirm the
              available supplier unit before fulfilment.
            </p>
            {lowest !== null && (
              <p className="mt-6 text-2xl font-bold text-[#48439B] dark:text-indigo-300">
                Current listed range: {money(lowest)}
                {highest !== null && highest !== lowest
                  ? ` – ${money(highest)}`
                  : ''}
              </p>
            )}
            <PhoneGuideOverview model="iPhone 14 Pro Max" />
          </header>

          <section
            aria-labelledby="variants"
            className="rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 sm:p-8"
          >
            <h2 id="variants" className="scroll-mt-28 text-2xl font-bold">
              Choose the storage that fits your use
            </h2>
            <p className="mt-3 max-w-3xl leading-relaxed text-slate-600 dark:text-slate-300">
              The model name alone is not a price quote. Storage, condition and
              the confirmed supplier unit matter. These are Sure Imports prices,
              not a survey of all Nigerian retailers; the current amount for
              each variant is shown on its own product page.
            </p>
            {variants.length ? (
              <div className="mt-6 grid gap-4 md:grid-cols-3">
                {variants.map((item) => {
                  const storage = iphone14ProMaxStorage(item.productName);
                  return (
                    <article
                      key={item.pidProduct}
                      className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-700"
                    >
                      <div className="relative aspect-[4/3] bg-white">
                        <ProductImage
                          src={resolveMediaUrl(item.productImage) || ''}
                          alt={item.productName || 'iPhone 14 Pro Max'}
                        />
                      </div>
                      <div className="flex flex-1 flex-col p-5">
                        <h3 className="text-lg font-bold">
                          {storage}GB iPhone 14 Pro Max
                        </h3>
                        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                          {productConditionLabel(item)}
                        </p>
                        <p className="mt-4 text-2xl font-bold text-[#48439B] dark:text-indigo-300">
                          {money(item.productPrice || 0)}
                        </p>
                        <p className="mt-4 flex-1 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                          {iphone14ProMaxStorageNotes[storage]}
                        </p>
                        <Link
                          href={`/shop/${item.pidProduct}`}
                          className="mt-6 inline-flex justify-center rounded-full bg-[#48439B] px-5 py-3 text-sm font-semibold text-white hover:bg-[#38337c]"
                        >
                          View {storage}GB phone
                        </Link>
                      </div>
                    </article>
                  );
                })}
              </div>
            ) : (
              <p className="mt-6 text-slate-600 dark:text-slate-300">
                No iPhone 14 Pro Max variant is currently listed for ordering.{' '}
                <Link
                  href="/shop/category/phones"
                  className="underline underline-offset-4"
                >
                  Browse available phones
                </Link>
                .
              </p>
            )}
            <p className="mt-5 text-sm text-slate-500 dark:text-slate-400">
              Prices can change with supplier offers and exchange rates. Confirm
              the current product page and the specific unit before payment.
            </p>
          </section>

          <PhoneGuideReading
            sections={[
              ['variants', 'Current offers'],
              ['model-features', 'Model highlights'],
              ['unit-checks', 'Check the unit'],
              ['model-comparison', 'Compare models'],
              ['ordering', 'Sourcing and delivery'],
            ]}
          >
            <div className="grid gap-8">
              <section
                id="model-features"
                className="rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 sm:p-8"
              >
                <h2 className="text-2xl font-bold">
                  What the iPhone 14 Pro Max gives you
                </h2>
                <p className="mt-4 leading-relaxed text-slate-600 dark:text-slate-300">
                  Apple introduced this model in 2022. It has a 6.7-inch OLED
                  display, ProMotion with an adaptive refresh rate up to 120Hz,
                  Dynamic Island and an A16 Bionic chip. The size makes reading,
                  video and editing more comfortable, but it is a large 240g
                  phone. Handle one if you are unsure about its weight.
                </p>
                <p className="mt-4 leading-relaxed text-slate-600 dark:text-slate-300">
                  Its camera system includes a 48MP main camera, ultrawide
                  camera and a dedicated 3x telephoto camera. Those options give
                  more framing choices than the standard iPhone 14. They do not
                  mean every refurbished unit will take identical photos:
                  inspect the lenses, focus, stabilisation and display condition
                  on the actual device.
                </p>
                <a
                  href={appleSpecs}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-5 inline-block text-sm font-semibold text-[#48439B] underline underline-offset-4 dark:text-indigo-300"
                >
                  Check Apple’s technical specifications
                </a>
              </section>
              <section
                id="unit-checks"
                className="rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 sm:p-8"
              >
                <h2 className="text-2xl font-bold">
                  What to verify on a refurbished unit
                </h2>
                <ul className="mt-4 list-disc space-y-3 pl-5 leading-relaxed text-slate-600 dark:text-slate-300">
                  <li>
                    <strong>Battery and display:</strong> ask for the available
                    unit’s battery health, screen condition, touch response and
                    whether parts or repair warnings appear in settings.
                  </li>
                  <li>
                    <strong>SIM configuration:</strong> iPhone 14 Pro Max
                    variants differ by sales region. US models use eSIM without
                    a physical SIM tray; other regions may have a physical
                    nano-SIM tray. Confirm the model number and the arrangement
                    you need for your Nigerian network before paying.
                  </li>
                  <li>
                    <strong>Locks and functions:</strong> confirm that Find My
                    and Activation Lock are off, then check Face ID, cameras,
                    speakers, charging, Wi-Fi and mobile connectivity.
                  </li>
                  <li>
                    <strong>Cosmetic grade and colour:</strong> request
                    confirmation of the actual supplier unit. A catalogue image
                    describes the model; it does not document the condition of
                    the unit you will receive.
                  </li>
                </ul>
                <a
                  href={appleModels}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-5 inline-block text-sm font-semibold text-[#48439B] underline underline-offset-4 dark:text-indigo-300"
                >
                  See Apple’s regional model identifiers
                </a>
              </section>
            </div>

            <section id="model-comparison" className="scroll-mt-28">
              <h2 className="text-2xl font-bold">
                14 Pro Max, 14 Pro or a later iPhone?
              </h2>
              <p className="mt-4 leading-relaxed text-slate-600 dark:text-slate-300">
                The 14 Pro offers the same generation of Pro features in a
                smaller 6.1-inch format. Choose the Pro Max when its larger
                screen is worth the extra size and price to you. If you are also
                considering an iPhone 15, compare equal storage and the exact
                refurbished condition, then decide whether the 15’s USB-C
                connector matters more than the 14 Pro Max’s larger Pro display
                and telephoto camera. A later model is not automatically the
                better value at a different condition or price.
              </p>
              <div className="mt-5 flex flex-wrap gap-4 text-sm font-semibold text-[#48439B] dark:text-indigo-300">
                <Link
                  href="/shop/compare-phones"
                  className="underline underline-offset-4"
                >
                  Compare phone models
                </Link>
                <Link
                  href="/shop/phone-prices#iphone-14-pro"
                  className="underline underline-offset-4"
                >
                  See iPhone 14 Pro prices
                </Link>
                <Link
                  href="/shop/phone-prices#iphone-15"
                  className="underline underline-offset-4"
                >
                  See iPhone 15 prices
                </Link>
              </div>
            </section>

            <section
              id="ordering"
              className="rounded-3xl border border-[#48439B]/15 bg-[#48439B]/[0.04] p-6 dark:bg-[#48439B]/10 sm:p-8"
            >
              <h2 className="text-2xl font-bold">
                Ordering through Sure Imports
              </h2>
              <p className="mt-4 leading-relaxed text-slate-600 dark:text-slate-300">
                Sure Imports sources the selected phone from China on order. The
                displayed Naira price includes delivery to your address in
                Nigeria; a complimentary screen protector and phone case are
                included. We confirm supplier availability and the unit’s
                condition, colour and SIM arrangement. Shipping estimates
                describe shipping, not the time required to procure the phone.
                Procurement depends on supplier availability and when the
                supplier sends the confirmed unit to our China office.
              </p>
              <p className="mt-4 leading-relaxed text-slate-600 dark:text-slate-300">
                Read the{' '}
                <Link
                  href="/shipping-policy"
                  className="font-semibold underline underline-offset-4"
                >
                  shipping policy
                </Link>{' '}
                and{' '}
                <Link
                  href="/warranty-policy"
                  className="font-semibold underline underline-offset-4"
                >
                  warranty policy
                </Link>{' '}
                for the full terms. If the exact variant is not available,
                contact{' '}
                <Link
                  href="/contact-us"
                  className="font-semibold underline underline-offset-4"
                >
                  Sure Imports support
                </Link>{' '}
                before choosing a substitute.
              </p>
            </section>
          </PhoneGuideReading>
          <PhoneGuideNextStep
            model="iPhone 14 Pro Max"
            variantsAnchor="variants"
            hasOffers={variants.length > 0}
          />
        </div>
      </main>
      <Footer />
    </>
  );
}
