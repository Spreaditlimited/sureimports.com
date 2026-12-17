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
import {
  galaxyS22UltraGuide,
  galaxyS22UltraPath,
  galaxyS22UltraProductId,
} from '@/lib/shop/galaxy-s22-ultra';
import { productConditionLabel, shopProductUrl } from '@/lib/shop/discovery';

export const dynamic = 'force-dynamic';
const url = `https://www.sureimports.com${galaxyS22UltraPath}`;

export const metadata: Metadata = {
  title: 'Samsung Galaxy S22 Ultra Price in Nigeria | 256GB',
  description:
    'Check the current refurbished Samsung Galaxy S22 Ultra 256GB price in Nigeria. Understand its S Pen, zoom cameras, two SIMs and unit checks before ordering.',
  alternates: { canonical: url },
  openGraph: {
    title: 'Samsung Galaxy S22 Ultra 256GB Price in Nigeria | Sure Imports',
    description: galaxyS22UltraGuide.meta,
    url,
    type: 'website',
  },
};

export default async function GalaxyS22UltraPage() {
  const product = await prisma.store.findUnique({
    where: { pidProduct: galaxyS22UltraProductId },
    select: {
      pidProduct: true,
      productName: true,
      productPrice: true,
      productImage: true,
      productCondition: true,
      productStatus: true,
      productVisibility: true,
    },
  });
  const listed =
    product?.productVisibility && product.productStatus !== 'unavailable';
  const price =
    listed && product.productPrice
      ? `₦${product.productPrice.toLocaleString('en-NG')}`
      : null;

  return (
    <>
      <JsonLdScript
        data={[
          {
            '@context': 'https://schema.org',
            '@type': 'CollectionPage',
            '@id': `${url}#webpage`,
            name: 'Samsung Galaxy S22 Ultra 256GB price in Nigeria',
            url,
            description: galaxyS22UltraGuide.meta,
            mainEntity: {
              '@type': 'ItemList',
              itemListElement:
                listed && product
                  ? [
                      {
                        '@type': 'ListItem',
                        position: 1,
                        name: product.productName,
                        url: shopProductUrl(product.pidProduct),
                      },
                    ]
                  : [],
            },
          },
          generateBreadcrumbSchema([
            { name: 'Home', url: '/' },
            { name: 'Shop', url: '/shop' },
            { name: 'Phone prices', url: '/shop/phone-prices' },
            { name: 'Samsung Galaxy S22 Ultra', url: galaxyS22UltraPath },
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
            / Galaxy S22 Ultra
          </nav>
          <header className="max-w-4xl py-12">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#48439B] dark:text-indigo-300">
              Phone model guide
            </p>
            <h1 className="mt-4 text-4xl font-bold tracking-tight sm:text-5xl">
              Samsung Galaxy S22 Ultra 256GB price in Nigeria
            </h1>
            <p className="mt-5 text-lg leading-relaxed text-slate-600 dark:text-slate-300">
              A refurbished Ultra with a built-in S Pen, large screen and two
              dedicated zoom cameras can still be a useful buy. The deciding
              questions are the current delivered price and the condition of the
              particular unit available from our supplier.
            </p>
            {price && (
              <p className="mt-6 text-2xl font-bold text-[#48439B] dark:text-indigo-300">
                Current listed price: {price}
              </p>
            )}
            <PhoneGuideOverview model="Samsung Galaxy S22 Ultra" />
          </header>

          <section
            className="grid gap-8 rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 sm:p-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]"
            aria-labelledby="s22-listing"
          >
            {listed && product && (
              <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-white">
                <ProductImage
                  src={resolveMediaUrl(product.productImage) || ''}
                  alt={product.productName || 'Samsung Galaxy S22 Ultra 256GB'}
                />
              </div>
            )}
            <div className="flex flex-col justify-center">
              <h2 id="s22-listing" className="scroll-mt-28 text-2xl font-bold">
                The phone currently listed
              </h2>
              <p className="mt-4 leading-relaxed text-slate-600 dark:text-slate-300">
                {galaxyS22UltraGuide.summary}
              </p>
              {listed && product ? (
                <>
                  <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">
                    {productConditionLabel(product)} · 256GB · two SIMs as
                    listed, subject to unit confirmation
                  </p>
                  <p className="mt-4 text-3xl font-bold text-[#48439B] dark:text-indigo-300">
                    {price}
                  </p>
                  <Link
                    href={`/shop/${product.pidProduct}`}
                    className="mt-6 inline-flex w-fit rounded-full bg-[#48439B] px-6 py-3 font-semibold text-white hover:bg-[#38337c]"
                  >
                    View this phone
                  </Link>
                </>
              ) : (
                <p className="mt-5 leading-relaxed text-slate-600 dark:text-slate-300">
                  This model is not currently listed for ordering.{' '}
                  <Link
                    href="/shop/category/phones"
                    className="underline underline-offset-4"
                  >
                    Browse listed phones
                  </Link>{' '}
                  or ask us about sourcing it.
                </p>
              )}
              <p className="mt-5 text-sm text-slate-500 dark:text-slate-400">
                The displayed Naira price includes doorstep delivery in Nigeria.
                Supplier availability and exchange rates can change before an
                order is confirmed.
              </p>
            </div>
          </section>

          <PhoneGuideReading
            sections={[
              ['s22-listing', 'Current offers'],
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
                  What makes the S22 Ultra useful?
                </h2>
                <p className="mt-4 leading-relaxed text-slate-600 dark:text-slate-300">
                  The 6.8-inch screen gives you room for documents, maps and
                  video, while the S Pen stores inside the phone. If you use
                  handwritten notes or mark up files, test the pen and screen
                  together rather than judging only by the body’s appearance.
                  The 256GB storage matters if you keep video and photos
                  locally; it is less important if your current phone still has
                  plenty of free space.
                </p>
                <p className="mt-4 leading-relaxed text-slate-600 dark:text-slate-300">
                  The 108MP main camera is joined by 3x and 10x optical
                  telephoto cameras. That range is useful for portraits and
                  distant subjects, but a camera specification cannot reveal
                  damage or poor focus on a refurbished unit. Ask for the actual
                  lenses to be checked.
                </p>
                <a
                  href="https://www.samsung.com/hk_en/news/product/galaxy-s22-ultra-hk-launch/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-5 inline-block text-sm font-semibold text-[#48439B] underline underline-offset-4 dark:text-indigo-300"
                >
                  Read Samsung’s S22 Ultra specifications
                </a>
              </section>
              <section
                id="unit-checks"
                className="rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 sm:p-8"
              >
                <h2 className="text-2xl font-bold">
                  What to check on the exact refurbished unit
                </h2>
                <p className="mt-4 leading-relaxed text-slate-600 dark:text-slate-300">
                  The listing says two SIMs, but Samsung’s regional versions
                  differ. Confirm the model code, SIM arrangement and Nigerian
                  network support of the unit offered before paying. Do not
                  assume that every S22 Ultra sold internationally has the same
                  processor, bands or SIM tray.
                </p>
                <ul className="mt-5 list-disc space-y-3 pl-5 leading-relaxed text-slate-600 dark:text-slate-300">
                  {galaxyS22UltraGuide.checks.map((check) => (
                    <li key={check}>{check}</li>
                  ))}
                </ul>
                <p className="mt-5 leading-relaxed text-slate-600 dark:text-slate-300">
                  Also ask about screen wear, cosmetic grade, previous repairs
                  and account locks. A product photo illustrates the model and
                  does not prove the offered device’s condition.
                </p>
              </section>
            </div>

            <section id="model-comparison" className="scroll-mt-28">
              <h2 className="text-2xl font-bold">S22 Ultra or S23 Ultra?</h2>
              <p className="mt-4 leading-relaxed text-slate-600 dark:text-slate-300">
                Both offer a large display and built-in S Pen. The S23 Ultra
                moves to a newer processor and 200MP main camera; the S22 Ultra
                keeps the 108MP main camera and separate 3x and 10x zoom lenses.
                Compare the current prices of the same storage size and similar
                refurbished grade. A newer model is worth more only when its
                improvements matter to you and the actual unit is in acceptable
                condition.
              </p>
              <div className="mt-5 flex flex-wrap gap-4 text-sm font-semibold text-[#48439B] dark:text-indigo-300">
                <Link
                  href="/shop/compare-phones#galaxy-s22-ultra-vs-galaxy-s23-ultra-vs-galaxy-s24-ultra"
                  className="underline underline-offset-4"
                >
                  Compare S22 and S23 Ultra
                </Link>
                <Link
                  href="/shop/phone-prices#samsung-galaxy-s23-ultra"
                  className="underline underline-offset-4"
                >
                  See S23 Ultra prices
                </Link>
              </div>
            </section>

            <section
              id="ordering"
              className="rounded-3xl border border-[#48439B]/15 bg-[#48439B]/[0.04] p-6 dark:bg-[#48439B]/10 sm:p-8"
            >
              <h2 className="text-2xl font-bold">
                Ordering from China through Sure Imports
              </h2>
              <p className="mt-4 leading-relaxed text-slate-600 dark:text-slate-300">
                Sure Imports sources the phone from China after you order. We
                confirm supplier availability and the exact unit, then arrange
                delivery to your address in Nigeria. The Naira shop price
                includes doorstep delivery, a complimentary screen protector and
                a phone case. Procurement time depends on stock and how quickly
                the supplier sends the phone to our China office. Shipping
                estimates cover shipping after procurement, not the whole order
                process.
              </p>
              <p className="mt-4 leading-relaxed text-slate-600 dark:text-slate-300">
                Review the{' '}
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
                . If a supplier cannot confirm the listed variant,{' '}
                <Link
                  href="/contact-us"
                  className="font-semibold underline underline-offset-4"
                >
                  contact our team
                </Link>{' '}
                before payment.
              </p>
            </section>
          </PhoneGuideReading>
          <PhoneGuideNextStep
            model="Samsung Galaxy S22 Ultra"
            variantsAnchor="s22-listing"
            hasOffers={price !== null}
          />
        </div>
      </main>
      <Footer />
    </>
  );
}
