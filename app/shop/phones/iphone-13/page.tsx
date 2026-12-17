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
  iphone13Path,
  iphone13Storage,
  iphone13VariantGuides,
  isIphone13,
} from '@/lib/shop/iphone-13';

export const dynamic = 'force-dynamic';
const url = `https://www.sureimports.com${iphone13Path}`;
const money = (value: number) => `₦${value.toLocaleString('en-NG')}`;

export const metadata: Metadata = {
  title: 'iPhone 13 Price in Nigeria | 128GB & 256GB',
  description:
    'Compare current refurbished iPhone 13 128GB and 256GB prices in Nigeria. See the real iPhone 13 versus 14 trade-offs and what to check before ordering.',
  alternates: { canonical: url },
  openGraph: {
    title: 'iPhone 13 Price in Nigeria | Sure Imports',
    description:
      'Current iPhone 13 variants, delivered Naira prices and practical checks for an exact refurbished unit.',
    url,
    type: 'website',
  },
};

export default async function Iphone13Page() {
  const candidates = await prisma.store.findMany({
    where: {
      productVisibility: true,
      productCategory: 'phone',
      productPrice: { gt: 0 },
      OR: [
        { productName: { startsWith: 'iPhone 13' } },
        { productName: { startsWith: 'iPhone 14' } },
      ],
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
  const available = candidates.filter(
    (item) => item.productStatus !== 'unavailable',
  );
  const variants = available
    .filter((item) => isIphone13(item.productName))
    .sort(
      (a, b) => iphone13Storage(a.productName) - iphone13Storage(b.productName),
    );
  const iphone14 = available.filter((item) =>
    /^iPhone 14\s+(?:128|256)GB\b/i.test(item.productName || ''),
  );
  const find = (items: typeof variants, storage: number) =>
    items.find((item) => iphone13Storage(item.productName) === storage);
  const prices = variants.map((item) => item.productPrice || 0);
  const low = prices.length ? Math.min(...prices) : null;
  const high = prices.length ? Math.max(...prices) : null;

  return (
    <>
      <JsonLdScript
        data={[
          {
            '@context': 'https://schema.org',
            '@type': 'CollectionPage',
            '@id': `${url}#webpage`,
            name: 'iPhone 13 price in Nigeria',
            url,
            description:
              'Current iPhone 13 variants and buyer guidance for Nigeria.',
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
            { name: 'iPhone 13', url: iphone13Path },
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
            / iPhone 13
          </nav>
          <header className="max-w-4xl py-12">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#48439B] dark:text-indigo-300">
              Phone model guide
            </p>
            <h1 className="mt-4 text-4xl font-bold tracking-tight sm:text-5xl">
              iPhone 13 price in Nigeria
            </h1>
            <p className="mt-5 text-lg leading-relaxed text-slate-600 dark:text-slate-300">
              The standard iPhone 13 remains a practical 6.1-inch iPhone if its
              current refurbished price and the condition of the actual unit
              make sense. Compare the listed 128GB and 256GB options, then judge
              the iPhone 14 upgrade at the same storage rather than by model
              year alone.
            </p>
            {low !== null && (
              <p className="mt-6 text-2xl font-bold text-[#48439B] dark:text-indigo-300">
                Current listed range: {money(low)}
                {high !== null && high !== low ? ` – ${money(high)}` : ''}
              </p>
            )}
            <PhoneGuideOverview model="iPhone 13" />
          </header>

          <section
            aria-labelledby="iphone-13-variants"
            className="rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 sm:p-8"
          >
            <h2
              id="iphone-13-variants"
              className="scroll-mt-28 text-2xl font-bold"
            >
              Compare the listed iPhone 13 variants
            </h2>
            <p className="mt-3 max-w-3xl leading-relaxed text-slate-600 dark:text-slate-300">
              The storage choice changes how much you can keep locally; it does
              not change the iPhone 13’s screen, chip or cameras. These are Sure
              Imports prices for specific refurbished listings, not a market
              average. Open the product you want for its current price and
              ordering details.
            </p>
            {variants.length ? (
              <div className="mt-6 grid gap-4 md:grid-cols-2">
                {variants.map((item) => {
                  const storage = iphone13Storage(item.productName);
                  return (
                    <article
                      key={item.pidProduct}
                      className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-700"
                    >
                      <div className="relative aspect-[4/3] bg-white">
                        <ProductImage
                          src={resolveMediaUrl(item.productImage) || ''}
                          alt={item.productName || 'iPhone 13'}
                        />
                      </div>
                      <div className="flex flex-1 flex-col p-5">
                        <h3 className="text-lg font-bold">
                          iPhone 13 {storage}GB
                        </h3>
                        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                          {productConditionLabel(item)}
                        </p>
                        <p className="mt-4 text-2xl font-bold text-[#48439B] dark:text-indigo-300">
                          {money(item.productPrice || 0)}
                        </p>
                        <p className="mt-4 flex-1 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                          {iphone13VariantGuides[storage]?.summary}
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
                No iPhone 13 variant is currently listed for ordering.{' '}
                <Link
                  href="/shop/category/phones"
                  className="underline underline-offset-4"
                >
                  Browse listed phones
                </Link>
                .
              </p>
            )}
            <p className="mt-5 text-sm text-slate-500 dark:text-slate-400">
              Supplier availability and exchange rates can change. Confirm the
              exact available device before payment.
            </p>
          </section>

          <PhoneGuideReading
            sections={[
              ['iphone-13-variants', 'Current offers'],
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
                  What the iPhone 13 still gives you
                </h2>
                <p className="mt-4 leading-relaxed text-slate-600 dark:text-slate-300">
                  Apple pairs a 6.1-inch OLED display with the A15 Bionic chip
                  and main and ultra-wide 12MP rear cameras. The main camera has
                  sensor-shift stabilisation, and Cinematic mode records at
                  1080p at 30 frames per second. These are useful everyday
                  capabilities. The standard iPhone 13 does not have the
                  dedicated telephoto lens or ProMotion display of a Pro model,
                  so compare those separately if they are central to how you use
                  a phone.
                </p>
                <p className="mt-4 leading-relaxed text-slate-600 dark:text-slate-300">
                  It also uses Lightning. If you want USB-C to share a charging
                  cable with newer devices, compare the iPhone 15 rather than
                  assuming the iPhone 14 provides that change. Ask about the
                  actual refurbished unit’s condition before treating a model
                  specification as a quality promise.
                </p>
                <a
                  href="https://support.apple.com/en-us/111872"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-5 inline-block text-sm font-semibold text-[#48439B] underline underline-offset-4 dark:text-indigo-300"
                >
                  Check Apple’s iPhone 13 specifications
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
                  A catalogue photo cannot show battery health, display wear,
                  prior repairs or cosmetic grade. Ask for checks of Face ID,
                  both cameras, speakers and Lightning charging. An iPhone with
                  a weak battery or a camera fault may be poor value even when
                  the listed price is lower than an iPhone 14.
                </p>
                <p className="mt-4 leading-relaxed text-slate-600 dark:text-slate-300">
                  Check the regional model’s physical SIM and eSIM setup for
                  your Nigerian network, particularly if you use two lines.
                  Confirm that the actual device is free of Activation Lock and
                  that any repair warnings are disclosed before payment.
                </p>
              </section>
            </div>

            <section
              id="model-comparison"
              className="rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 sm:p-8"
            >
              <h2 className="text-2xl font-bold">
                Is the iPhone 14 worth more?
              </h2>
              <p className="mt-4 leading-relaxed text-slate-600 dark:text-slate-300">
                The standard iPhone 14 keeps the 6.1-inch OLED size and an
                A15-series chip. It adds Apple’s Photonic Engine, autofocus on
                the front camera and Action mode for steadier handheld video.
                Those additions can justify a higher price if you use them. If
                your main needs are messaging, web use and everyday photos, the
                iPhone 13 can give better value when the offered unit is in
                sound condition.
              </p>
              <p className="mt-4 leading-relaxed text-slate-600 dark:text-slate-300">
                Compare like-for-like storage and condition. A 256GB iPhone 13
                and 128GB iPhone 14 answer different storage needs even if their
                prices are close. The table uses current Sure Imports listings
                and changes with the shop; it is not a general Nigeria market
                price claim.
              </p>
              <div className="mt-6 overflow-x-auto">
                <table className="w-full min-w-[480px] border-collapse text-left text-sm">
                  <thead className="bg-[#48439B]/[0.06] dark:bg-[#48439B]/20">
                    <tr>
                      <th className="p-4">Storage</th>
                      <th className="p-4">iPhone 13</th>
                      <th className="p-4">iPhone 14</th>
                      <th className="p-4">Current gap</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[128, 256].map((storage) => {
                      const oldPhone = find(variants, storage);
                      const newerPhone = find(iphone14, storage);
                      const a = oldPhone?.productPrice || 0;
                      const b = newerPhone?.productPrice || 0;
                      return (
                        <tr
                          key={storage}
                          className="border-t border-slate-100 dark:border-slate-800"
                        >
                          <th className="p-4">{storage}GB</th>
                          <td className="p-4">
                            {a > 0 ? money(a) : 'Not listed'}
                          </td>
                          <td className="p-4">
                            {b > 0 ? money(b) : 'Not listed'}
                          </td>
                          <td className="p-4">
                            {a > 0 && b > 0 ? money(Math.abs(b - a)) : '—'}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              <div className="mt-5 flex flex-wrap gap-4 text-sm font-semibold text-[#48439B] dark:text-indigo-300">
                <Link
                  href="/shop/compare-phones#iphone-13-vs-iphone-14"
                  className="underline underline-offset-4"
                >
                  Read the full iPhone 13 vs 14 comparison
                </Link>
                <Link
                  href="/shop/phone-prices#iphone-14"
                  className="underline underline-offset-4"
                >
                  See iPhone 14 listings
                </Link>
              </div>
              <a
                href="https://support.apple.com/en-us/111850"
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-block text-sm text-slate-500 underline underline-offset-4 dark:text-slate-400"
              >
                Check Apple’s iPhone 14 specifications
              </a>
            </section>

            <section
              id="ordering"
              className="rounded-3xl border border-[#48439B]/15 bg-[#48439B]/[0.04] p-6 dark:bg-[#48439B]/10 sm:p-8"
            >
              <h2 className="text-2xl font-bold">
                Ordering through Sure Imports
              </h2>
              <p className="mt-4 leading-relaxed text-slate-600 dark:text-slate-300">
                We source the selected iPhone from China after you order and
                confirm supplier availability and the exact unit. The Naira shop
                price includes delivery to your address in Nigeria, a
                complimentary screen protector and a phone case. Procurement
                depends on stock and when the supplier sends the phone to our
                China office. Shipping estimates cover shipping after
                procurement, not the entire order process.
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
                . If the exact unit or its SIM setup cannot be confirmed,{' '}
                <Link
                  href="/contact-us"
                  className="font-semibold underline underline-offset-4"
                >
                  ask our team
                </Link>{' '}
                before paying.
              </p>
            </section>
          </PhoneGuideReading>
          <PhoneGuideNextStep
            model="iPhone 13"
            variantsAnchor="iphone-13-variants"
            hasOffers={variants.length > 0}
          />
        </div>
      </main>
      <Footer />
    </>
  );
}
