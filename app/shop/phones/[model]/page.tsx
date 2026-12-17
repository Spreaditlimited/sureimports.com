import {
  PhoneGuideOverview,
  PhoneGuideReading,
  PhoneGuideNextStep,
} from '@/components/shop/PhoneGuideLayout';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import ProductImage from '@/components/shop/ProductImage';
import { JsonLdScript } from '@/components/seo/JsonLd';
import { resolveMediaUrl } from '@/lib/cloudinary/url';
import { prisma } from '@/lib/prisma';
import { generateBreadcrumbSchema } from '@/lib/seo/schema';
import { productConditionLabel, shopProductUrl } from '@/lib/shop/discovery';
import {
  priorityTwoGuides,
  priorityTwoGuideForName,
  priorityTwoPath,
  priorityTwoStorage,
} from '@/lib/shop/priority-two-guides';

export const dynamic = 'force-dynamic';
type Props = { params: Promise<{ model: string }> };
const money = (value: number) => `₦${value.toLocaleString('en-NG')}`;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { model } = await params;
  const guide = priorityTwoGuides[model];
  if (!guide) notFound();
  const url = `https://www.sureimports.com${priorityTwoPath(model)}`;
  const title = `${guide.model} Price in Nigeria | 128GB & 256GB`;
  const description = `Compare current refurbished ${guide.model} 128GB and 256GB prices in Nigeria, the real upgrade differences and checks to make before ordering.`;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url, type: 'website' },
  };
}

export default async function PriorityTwoModelPage({ params }: Props) {
  const { model } = await params;
  const guide = priorityTwoGuides[model];
  if (!guide) notFound();
  const url = `https://www.sureimports.com${priorityTwoPath(model)}`;
  const candidates = await prisma.store.findMany({
    where: {
      productVisibility: true,
      productCategory: 'phone',
      productName: { startsWith: guide.model },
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
        priorityTwoGuideForName(item.productName)?.slug === guide.slug &&
        item.productStatus !== 'unavailable',
    )
    .sort(
      (a, b) =>
        priorityTwoStorage(a.productName) - priorityTwoStorage(b.productName),
    );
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
            name: `${guide.model} price in Nigeria`,
            url,
            description: guide.intro,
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
            { name: guide.model, url: priorityTwoPath(model) },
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
            / {guide.model}
          </nav>
          <header className="max-w-4xl py-12">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#48439B] dark:text-indigo-300">
              Phone model guide
            </p>
            <h1 className="mt-4 text-4xl font-bold tracking-tight sm:text-5xl">
              {guide.model} price in Nigeria
            </h1>
            <p className="mt-5 text-lg leading-relaxed text-slate-600 dark:text-slate-300">
              {guide.intro}
            </p>
            {low !== null && (
              <p className="mt-6 text-2xl font-bold text-[#48439B] dark:text-indigo-300">
                Current listed range: {money(low)}
                {high !== null && high !== low ? ` – ${money(high)}` : ''}
              </p>
            )}
            <PhoneGuideOverview model={guide.model} />
          </header>

          <section
            aria-labelledby="model-variants"
            className="rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 sm:p-8"
          >
            <h2 id="model-variants" className="scroll-mt-28 text-2xl font-bold">
              Compare the listed {guide.model} variants
            </h2>
            <p className="mt-3 max-w-3xl leading-relaxed text-slate-600 dark:text-slate-300">
              These are current Sure Imports listings, not a market average.
              Compare the live delivered prices and open the exact product you
              want. Storage changes local capacity; the listed model features
              remain the same.
            </p>
            {variants.length ? (
              <div className="mt-6 grid gap-4 md:grid-cols-2">
                {variants.map((item) => {
                  const storage = priorityTwoStorage(item.productName);
                  return (
                    <article
                      key={item.pidProduct}
                      className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-700"
                    >
                      <div className="relative aspect-[4/3] bg-white">
                        <ProductImage
                          src={resolveMediaUrl(item.productImage) || ''}
                          alt={item.productName || guide.model}
                        />
                      </div>
                      <div className="flex flex-1 flex-col p-5">
                        <h3 className="text-lg font-bold">
                          {guide.model} {storage}GB
                        </h3>
                        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                          {productConditionLabel(item)}
                        </p>
                        <p className="mt-4 text-2xl font-bold text-[#48439B] dark:text-indigo-300">
                          {money(item.productPrice || 0)}
                        </p>
                        <p className="mt-4 flex-1 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                          {guide.variants[storage]?.summary}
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
                No {guide.model} variant is currently listed for ordering.{' '}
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
              Supplier offers and exchange rates can change. Check the product
              page and confirm the available unit before payment.
            </p>
          </section>

          <PhoneGuideReading
            sections={[
              ['model-variants', 'Current offers'],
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
                <h2 className="text-2xl font-bold">{guide.valueHeading}</h2>
                {guide.value.map((paragraph) => (
                  <p
                    key={paragraph}
                    className="mt-4 leading-relaxed text-slate-600 dark:text-slate-300"
                  >
                    {paragraph}
                  </p>
                ))}
                <a
                  href={guide.source}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-5 inline-block text-sm font-semibold text-[#48439B] underline underline-offset-4 dark:text-indigo-300"
                >
                  Check {guide.brand}’s model specifications
                </a>
              </section>
              <section
                id="unit-checks"
                className="rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 sm:p-8"
              >
                <h2 className="text-2xl font-bold">
                  Check the actual refurbished unit
                </h2>
                <p className="mt-4 leading-relaxed text-slate-600 dark:text-slate-300">
                  A model name and catalogue picture cannot establish battery
                  condition, screen wear, repairs or cosmetic grade. Ask for
                  checks of the display, cameras, charging and biometric unlock
                  on the exact phone the supplier offers. Confirm the regional
                  SIM and eSIM arrangement and compatibility with your Nigerian
                  carrier, especially if you use two lines.
                </p>
                <p className="mt-4 leading-relaxed text-slate-600 dark:text-slate-300">
                  The 128GB and 256GB listings have different storage but should
                  not be treated as a promise that every supplier unit has
                  identical condition or regional features. We confirm the
                  available device before fulfilment.
                </p>
              </section>
            </div>

            <section id="model-comparison" className="scroll-mt-28">
              <h2 className="text-2xl font-bold">{guide.comparisonHeading}</h2>
              {guide.comparison.map((paragraph) => (
                <p
                  key={paragraph}
                  className="mt-4 leading-relaxed text-slate-600 dark:text-slate-300"
                >
                  {paragraph}
                </p>
              ))}
              <Link
                href={`/shop/compare-phones#${guide.compareAnchor}`}
                className="mt-5 inline-block text-sm font-semibold text-[#48439B] underline underline-offset-4 dark:text-indigo-300"
              >
                Read the relevant phone comparison
              </Link>
            </section>

            <section
              id="ordering"
              className="rounded-3xl border border-[#48439B]/15 bg-[#48439B]/[0.04] p-6 dark:bg-[#48439B]/10 sm:p-8"
            >
              <h2 className="text-2xl font-bold">
                Ordering through Sure Imports
              </h2>
              <p className="mt-4 leading-relaxed text-slate-600 dark:text-slate-300">
                We source the selected phone from China after you order and
                confirm supplier availability and the exact unit. The displayed
                Naira price includes delivery to your address in Nigeria, plus a
                complimentary screen protector and phone case. Procurement
                depends on stock and when the supplier sends the phone to our
                China office. Shipping estimates describe shipping after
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
                . If the exact storage or regional version cannot be confirmed,{' '}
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
            model={guide.model}
            variantsAnchor="model-variants"
            hasOffers={variants.length > 0}
          />
        </div>
      </main>
      <Footer />
    </>
  );
}
