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
import { resolveMediaUrl } from '@/lib/cloudinary/url';
import { prisma } from '@/lib/prisma';
import { generateBreadcrumbSchema } from '@/lib/seo/schema';
import { productConditionLabel, shopProductUrl } from '@/lib/shop/discovery';
import {
  isPixel9Pro,
  pixel9ProDuplicate256Id,
  pixel9ProPath,
  pixel9ProStorage,
  pixel9ProVariantGuides,
} from '@/lib/shop/pixel-9-pro';

export const dynamic = 'force-dynamic';

const url = `https://www.sureimports.com${pixel9ProPath}`;
const googleSpecs =
  'https://support.google.com/pixelphone/answer/7158570?hl=en-GB';
const money = (amount: number) =>
  `₦${amount.toLocaleString('en-NG', { maximumFractionDigits: 0 })}`;

export const metadata: Metadata = {
  title: 'Google Pixel 9 Pro Price in Nigeria | 128GB & 256GB',
  description:
    'Compare current refurbished Google Pixel 9 Pro 128GB and 256GB prices in Nigeria, the compact Pro camera, storage choices and unit checks before ordering.',
  alternates: { canonical: url },
  openGraph: {
    title: 'Google Pixel 9 Pro Price in Nigeria | Sure Imports',
    description:
      'See current Pixel 9 Pro variants, delivered Naira prices and practical checks for a refurbished unit.',
    url,
    type: 'website',
  },
};

export default async function Pixel9ProPage() {
  const candidates = await prisma.store.findMany({
    where: {
      productVisibility: true,
      productCategory: 'phone',
      productName: { startsWith: 'Google Pixel 9 Pro' },
      productPrice: { gt: 0 },
      pidProduct: { not: pixel9ProDuplicate256Id },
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
        isPixel9Pro(item.productName) && item.productStatus !== 'unavailable',
    )
    .sort(
      (a, b) =>
        pixel9ProStorage(a.productName) - pixel9ProStorage(b.productName),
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
            name: 'Google Pixel 9 Pro price in Nigeria',
            url,
            description:
              'Current Sure Imports Pixel 9 Pro variants and buyer guidance for Nigeria.',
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
            { name: 'Google Pixel 9 Pro', url: pixel9ProPath },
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
            / Google Pixel 9 Pro
          </nav>

          <header className="max-w-4xl py-12">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#48439B] dark:text-indigo-300">
              Phone model guide
            </p>
            <h1 className="mt-4 text-4xl font-bold tracking-tight sm:text-5xl">
              Google Pixel 9 Pro price in Nigeria
            </h1>
            <p className="mt-5 text-lg leading-relaxed text-slate-600 dark:text-slate-300">
              The Pixel 9 Pro is the smaller of Google’s ninth-generation Pro
              phones. Compare the refurbished 128GB and 256GB listings below,
              then check the exact unit before ordering. Sure Imports sources
              these phones from China on order; the displayed Naira prices
              include delivery to your address in Nigeria.
            </p>
            {lowest !== null && (
              <p className="mt-6 text-2xl font-bold text-[#48439B] dark:text-indigo-300">
                Current listed range: {money(lowest)}
                {highest !== null && highest !== lowest
                  ? ` – ${money(highest)}`
                  : ''}
              </p>
            )}
            <PhoneGuideOverview model="Google Pixel 9 Pro" />
          </header>

          <section
            aria-labelledby="pixel-variants"
            className="rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 sm:p-8"
          >
            <h2 id="pixel-variants" className="scroll-mt-28 text-2xl font-bold">
              Compare the listed Pixel 9 Pro variants
            </h2>
            <p className="mt-3 max-w-3xl leading-relaxed text-slate-600 dark:text-slate-300">
              The storage difference affects how many photos, apps and downloads
              you can keep locally. It does not change the Pixel 9 Pro’s camera
              hardware or 16GB of RAM. These are current Sure Imports listings,
              not a market average; open a product page for its live price and
              ordering details.
            </p>
            {variants.length ? (
              <div className="mt-6 grid gap-4 md:grid-cols-2">
                {variants.map((item) => {
                  const storage = pixel9ProStorage(item.productName);
                  return (
                    <article
                      key={item.pidProduct}
                      className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-700"
                    >
                      <div className="relative aspect-[4/3] bg-white">
                        <ProductImage
                          src={resolveMediaUrl(item.productImage) || ''}
                          alt={item.productName || 'Google Pixel 9 Pro'}
                        />
                      </div>
                      <div className="flex flex-1 flex-col p-5">
                        <h3 className="text-lg font-bold">
                          Google Pixel 9 Pro {storage}GB
                        </h3>
                        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                          {productConditionLabel(item)}
                        </p>
                        <p className="mt-4 text-2xl font-bold text-[#48439B] dark:text-indigo-300">
                          {money(item.productPrice || 0)}
                        </p>
                        <p className="mt-4 flex-1 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                          {pixel9ProVariantGuides[storage]?.summary}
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
                No Pixel 9 Pro variant is currently listed for ordering.{' '}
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
              Supplier offers and exchange rates can change. Confirm the current
              product page and the available unit before payment.
            </p>
          </section>

          <PhoneGuideReading
            sections={[
              ['pixel-variants', 'Current offers'],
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
                  Why choose the smaller Pro?
                </h2>
                <p className="mt-4 leading-relaxed text-slate-600 dark:text-slate-300">
                  Google pairs a 6.3-inch LTPO OLED display with Tensor G4 and
                  16GB RAM in the Pixel 9 Pro. Its 1–120Hz refresh rate helps
                  scrolling feel smooth, while the smaller body is easier to
                  handle than the Pro XL. If you want a larger canvas for
                  reading or editing, compare the XL; if you prefer a compact
                  phone, do not assume the XL is the better Pro.
                </p>
                <p className="mt-4 leading-relaxed text-slate-600 dark:text-slate-300">
                  The Pro has a triple rear camera system with a dedicated 5x
                  telephoto lens. That extra lens is the clearest hardware
                  distinction to check against the standard Pixel 9 when you
                  often photograph subjects from a distance. Camera
                  specifications describe the model; a refurbished unit still
                  needs its lenses, focus and stabilisation checked.
                </p>
                <a
                  href={googleSpecs}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-5 inline-block text-sm font-semibold text-[#48439B] underline underline-offset-4 dark:text-indigo-300"
                >
                  Check Google’s Pixel 9 Pro specifications
                </a>
              </section>
              <section
                id="unit-checks"
                className="rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 sm:p-8"
              >
                <h2 className="text-2xl font-bold">
                  Check the actual refurbished phone
                </h2>
                <p className="mt-4 leading-relaxed text-slate-600 dark:text-slate-300">
                  A model name and stock photo cannot tell you the battery
                  condition or cosmetic grade of the device a supplier offers.
                  Ask for confirmation of the display, cameras, charging,
                  speakers, biometric unlock and any account or repair warnings.
                  A sound body and clear lenses matter more in daily use than a
                  long feature list.
                </p>
                <p className="mt-4 leading-relaxed text-slate-600 dark:text-slate-300">
                  Pixel 9 Pro models can differ by region. Confirm the exact
                  model, physical SIM and eSIM arrangement, and compatibility
                  with your Nigerian carrier before paying, especially if you
                  use two lines. The 128GB and 256GB listings have the same
                  stated 16GB RAM, but the available supplier unit must still
                  match the listing you choose.
                </p>
              </section>
            </div>

            <section id="model-comparison" className="scroll-mt-28">
              <h2 className="text-2xl font-bold">
                Pixel 9, Pixel 9 Pro or Pro XL?
              </h2>
              <p className="mt-4 leading-relaxed text-slate-600 dark:text-slate-300">
                Start with the difference you will notice. Choose the standard
                Pixel 9 if its cameras meet your needs and its current price is
                more useful to you than a telephoto lens. Choose the Pixel 9 Pro
                if you want the Pro camera range without a larger phone. The Pro
                XL offers more screen space, but that also changes how the phone
                feels in your hand and pocket. Compare like-for-like storage and
                the confirmed condition of each available unit; a different
                grade can change the value of a price comparison.
              </p>
              <div className="mt-5 flex flex-wrap gap-4 text-sm font-semibold text-[#48439B] dark:text-indigo-300">
                <Link
                  href="/shop/phone-prices#google-pixel-9"
                  className="underline underline-offset-4"
                >
                  See Pixel 9 prices
                </Link>
                <Link
                  href="/shop/phone-prices#google-pixel-9-pro-xl"
                  className="underline underline-offset-4"
                >
                  See Pro XL prices
                </Link>
                <Link
                  href="/shop/compare-phones"
                  className="underline underline-offset-4"
                >
                  Compare phone models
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
                We source the selected Pixel from China after you order and
                confirm supplier availability and the exact unit. The displayed
                Naira price includes delivery to your address in Nigeria, plus a
                complimentary screen protector and phone case. Procurement
                depends on stock and when the supplier sends the phone to our
                China office; shipping estimates describe shipping and should
                not be read as the time for the entire order process.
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
                </Link>
                . If the exact storage or regional variant cannot be confirmed,{' '}
                <Link
                  href="/contact-us"
                  className="font-semibold underline underline-offset-4"
                >
                  ask our team
                </Link>{' '}
                about an alternative before paying.
              </p>
            </section>
          </PhoneGuideReading>
          <PhoneGuideNextStep
            model="Google Pixel 9 Pro"
            variantsAnchor="pixel-variants"
            hasOffers={variants.length > 0}
          />
        </div>
      </main>
      <Footer />
    </>
  );
}
