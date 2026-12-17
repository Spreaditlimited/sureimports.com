import {
  PhoneGuideOverview,
  PhoneGuideReading,
  PhoneGuideNextStep,
} from '@/components/shop/PhoneGuideLayout';
import type { Metadata } from 'next';
import { cache } from 'react';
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
  iphone12ProGuides,
  iphone12ProListedVariants,
  iphone12ProPath,
  iphone12ProStorage,
  iphone12ProComparisonAnchor,
  iphone12ProPriceData,
} from '@/lib/shop/iphone-12-pro';

const origin = 'https://www.sureimports.com';
const money = (value: number) => `₦${value.toLocaleString('en-NG')}`;
const cameraSource =
  'https://www.apple.com/newsroom/2020/10/apple-introduces-iphone-12-pro-and-iphone-12-pro-max-with-5g/';

const getProducts = cache(async () =>
  prisma.store.findMany({
    where: {
      productVisibility: true,
      productCategory: 'phone',
      productName: { startsWith: 'iPhone 12 Pro ' },
    },
    select: {
      pidProduct: true,
      productName: true,
      productPrice: true,
      productImage: true,
      productCondition: true,
      productStatus: true,
    },
  }),
);

export async function iphone12ProMetadata(slug: string): Promise<Metadata> {
  const guide = iphone12ProGuides[slug];
  const variants = iphone12ProListedVariants(await getProducts(), slug);
  const image = resolveMediaUrl(variants[0]?.productImage);
  const images = image
    ? [
        {
          url: new URL(image, origin).href,
          alt: `${guide.model} refurbished phone`,
        },
      ]
    : [];
  const title = `${guide.model} Price in Nigeria | 128GB, 256GB & 512GB`;
  const description = `Compare current refurbished ${guide.model} prices in Nigeria. Choose storage, understand the Pro versus Pro Max differences and check the exact unit.`;
  return {
    title,
    description,
    alternates: { canonical: `${origin}${iphone12ProPath(slug)}` },
    openGraph: {
      title,
      description,
      url: `${origin}${iphone12ProPath(slug)}`,
      type: 'website',
      images,
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: images.map((item) => item.url),
    },
  };
}

export default async function Iphone12ProGuide({ slug }: { slug: string }) {
  const guide = iphone12ProGuides[slug];
  const otherSlug =
    slug === 'iphone-12-pro' ? 'iphone-12-pro-max' : 'iphone-12-pro';
  const otherGuide = iphone12ProGuides[otherSlug];
  const products = await getProducts();
  const { variants, low, high, comparison } = iphone12ProPriceData(
    products,
    slug,
  );
  const otherVariants = iphone12ProListedVariants(products, otherSlug);
  const url = `${origin}${iphone12ProPath(slug)}`;
  const text = 'mt-4 leading-relaxed text-slate-600 dark:text-slate-300';
  const link =
    'font-semibold text-[#48439B] underline underline-offset-4 dark:text-indigo-300';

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
            { name: guide.model, url: iphone12ProPath(slug) },
          ]),
        ]}
      />
      <Navbar />
      <main className="min-h-screen bg-[#fcfcfd] px-4 pb-20 pt-28 text-slate-900 dark:bg-slate-950 dark:text-white sm:px-6 lg:px-8">
        <div className="si-public-inner">
          <nav
            aria-label="Breadcrumb"
            className="text-sm text-slate-500 dark:text-slate-400"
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
                {high !== low ? ` – ${money(high!)}` : ''}
              </p>
            )}
            <PhoneGuideOverview model={guide.model} />
          </header>

          <section
            aria-labelledby="model-variants"
            className="rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 sm:p-8"
          >
            <h2 id="model-variants" className="scroll-mt-28 text-2xl font-bold">
              Current {guide.model} prices and variants
            </h2>
            <p className={`${text} max-w-3xl`}>
              These are Sure Imports’ own retail offers, not a Nigerian market
              average. The displayed price includes Nigeria doorstep delivery.
              The phones are sourced on order; confirm supplier availability and
              the offered refurbished unit before payment.
            </p>
            {variants.length ? (
              <div className="mt-6 grid gap-5 md:grid-cols-3">
                {variants.map((item) => {
                  const storage = iphone12ProStorage(item.productName);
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
                          {productConditionLabel(item)} · sourced on order
                        </p>
                        <p className="mt-4 text-2xl font-bold text-[#48439B] dark:text-indigo-300">
                          {money(item.productPrice!)}
                        </p>
                        <p className="mt-4 flex-1 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                          {guide.variants[storage].summary}
                        </p>
                        <Link
                          href={shopProductUrl(item.pidProduct)}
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
              <p className={text}>
                No {guide.model} variant is currently listed for ordering.{' '}
                <Link href="/shop/category/phones" className={link}>
                  Browse available phone listings
                </Link>
                .
              </p>
            )}
            <p className="mt-5 text-sm text-slate-500 dark:text-slate-400">
              Prices and supplier offers can change. These phones are sourced on
              order; confirm availability before payment.
            </p>
          </section>

          <PhoneGuideReading
            sections={[
              ['model-variants', 'Current offers'],
              ['model-specifications', 'Model highlights'],
              ['buying-decision-0', 'Buying decisions'],
              ['matching-storage', 'Pro versus Pro Max'],
              ['unit-checks', 'Check the unit'],
              ['ordering', 'Sourcing and delivery'],
              ['model-faqs', 'Common questions'],
            ]}
          >
            <section
              aria-labelledby="model-specifications"
              className="scroll-mt-28"
            >
              <h2 id="model-specifications" className="text-2xl font-bold">
                The model specifications that matter
              </h2>
              <dl className="mt-5 divide-y divide-slate-200 rounded-2xl border border-slate-200 p-5 dark:divide-slate-800 dark:border-slate-700 sm:p-6">
                {guide.specifications.map(([label, value]) => (
                  <div
                    key={label}
                    className="grid gap-1 py-3 sm:grid-cols-[180px_1fr]"
                  >
                    <dt className="font-semibold">{label}</dt>
                    <dd className="text-slate-600 dark:text-slate-300">
                      {value}
                    </dd>
                  </div>
                ))}
              </dl>
              <p className={text}>
                Checked against{' '}
                <a
                  href={guide.source}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={link}
                >
                  Apple’s {guide.model} specifications
                </a>{' '}
                and{' '}
                <a
                  href={cameraSource}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={link}
                >
                  Apple’s Pro and Pro Max camera explanation
                </a>
                . Model specifications do not establish the condition or
                regional version of the offered refurbished phone.
              </p>
            </section>

            {guide.sections.map((section, index) => (
              <section
                id={`buying-decision-${index}`}
                key={section.title}
                className="scroll-mt-28"
              >
                <h2 className="text-2xl font-bold">{section.title}</h2>
                {section.paragraphs.map((paragraph) => (
                  <p key={paragraph} className={text}>
                    {paragraph}
                  </p>
                ))}
              </section>
            ))}

            <section
              aria-labelledby="matching-storage"
              className="scroll-mt-28"
            >
              <h2 id="matching-storage" className="text-2xl font-bold">
                Pro and Pro Max at matching storage
              </h2>
              <p className={text}>
                Use the same capacity to see the current model premium.
                Condition is not standardised by this table: compare the exact
                battery, display and cosmetic grade of both units before
                choosing. Missing offers stay unpriced.
              </p>
              <div className="mt-5 overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-700">
                <table className="w-full min-w-[560px] text-left text-sm">
                  <caption className="sr-only">
                    Current iPhone 12 Pro and Pro Max retail prices by storage
                  </caption>
                  <thead className="bg-slate-100 dark:bg-slate-900">
                    <tr>
                      {[
                        'Storage',
                        '12 Pro',
                        '12 Pro Max',
                        'Max price difference',
                      ].map((label) => (
                        <th key={label} scope="col" className="p-4 font-bold">
                          {label}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {comparison.map(
                      ({ storage, pro: a, max: b, difference: delta }) => {
                        return (
                          <tr
                            key={storage}
                            className="border-t border-slate-200 dark:border-slate-800"
                          >
                            <th scope="row" className="p-4">
                              {storage}GB
                            </th>
                            <td className="p-4">
                              {a ? (
                                <Link
                                  href={shopProductUrl(a.pidProduct)}
                                  className={link}
                                >
                                  {money(a.productPrice!)}
                                </Link>
                              ) : (
                                'Not currently listed'
                              )}
                            </td>
                            <td className="p-4">
                              {b ? (
                                <Link
                                  href={shopProductUrl(b.pidProduct)}
                                  className={link}
                                >
                                  {money(b.productPrice!)}
                                </Link>
                              ) : (
                                'Not currently listed'
                              )}
                            </td>
                            <td className="p-4">
                              {delta === null
                                ? '—'
                                : delta > 0
                                  ? `${money(delta)} more`
                                  : delta < 0
                                    ? `${money(-delta)} less`
                                    : 'Same listed price'}
                            </td>
                          </tr>
                        );
                      },
                    )}
                  </tbody>
                </table>
              </div>
              <p className={text}>
                <Link href={iphone12ProPath(otherSlug)} className={link}>
                  Read the {otherGuide.model} guide
                </Link>{' '}
                or use the{' '}
                <Link
                  href={`/shop/compare-phones#${iphone12ProComparisonAnchor}`}
                  className={link}
                >
                  Pro versus Pro Max comparison
                </Link>{' '}
                for the side-by-side feature decision. The{' '}
                <Link href="/shop/phones/iphone-13" className={link}>
                  standard iPhone 13 guide
                </Link>{' '}
                covers that separate model.
              </p>
              {!otherVariants.length && (
                <p className={text}>
                  The other model has no currently orderable listing in this
                  comparison. Ask the team about alternatives rather than
                  relying on a dated price.
                </p>
              )}
            </section>

            <section
              id="unit-checks"
              className="rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 sm:p-8"
            >
              <h2 className="text-2xl font-bold">
                Refurbished condition: check the unit, not the label
              </h2>
              <p className={text}>
                Ask for the battery-health reading, display and touch response,
                Face ID, charging, speakers, microphones and all camera views to
                be checked. Confirm any replaced parts or service warnings and
                whether the device is free of Activation Lock and unwanted
                management restrictions. A percentage or cosmetic grade is
                useful only when it refers to the actual phone being offered.
              </p>
              <p className={text}>
                Confirm the regional model and SIM arrangement, particularly if
                two Nigerian lines or eSIM support matter to you. Sourcing from
                China does not by itself identify the SIM tray or every network
                feature. A clean-looking refurbished phone should not be treated
                as waterproof; repairs, wear and its history require caution
                around liquids.
              </p>
            </section>

            <section
              id="ordering"
              className="rounded-3xl border border-[#48439B]/15 bg-[#48439B]/[0.04] p-6 dark:bg-[#48439B]/10 sm:p-8"
            >
              <h2 className="text-2xl font-bold">
                How sourcing and delivery work
              </h2>
              <ol className="mt-4 list-decimal space-y-3 pl-5 leading-relaxed text-slate-600 dark:text-slate-300">
                <li>
                  Open the exact storage listing, review its current Naira price
                  and tell us any colour, SIM or condition requirements.
                </li>
                <li>
                  Sure Imports confirms the supplier offer and procures the
                  phone in China after ordering. Procurement depends on
                  availability and the supplier sending the device to our China
                  office.
                </li>
                <li>
                  Shipping follows procurement. Read the current estimate and{' '}
                  <Link href="/shipping-policy" className={link}>
                    shipping policy
                  </Link>
                  ; a shipping estimate is not a guarantee of the entire
                  sourcing period.
                </li>
                <li>
                  The displayed retail price includes Nigeria doorstep delivery,
                  a case and screen protector. Check the{' '}
                  <Link href="/warranty-policy" className={link}>
                    published limited warranty and claims process
                  </Link>{' '}
                  for coverage and costs; accessories and a warranty do not
                  establish a new battery or flawless cosmetic grade.
                </li>
              </ol>
              <p className={text}>
                If the required regional version or condition cannot be
                confirmed,{' '}
                <Link href="/contact-us" className={link}>
                  ask our team before payment
                </Link>
                . Keep the exact product ID with your enquiry so that a quote or
                unit check refers to the correct storage variant.
              </p>
            </section>

            <section aria-labelledby="model-faqs" className="scroll-mt-28">
              <h2 id="model-faqs" className="text-2xl font-bold">
                Questions before buying
              </h2>
              <div className="mt-5 space-y-4">
                {guide.faqs.map((faq) => (
                  <details
                    key={faq.question}
                    className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
                  >
                    <summary className="cursor-pointer font-semibold">
                      {faq.question}
                    </summary>
                    <p className={text}>{faq.answer}</p>
                  </details>
                ))}
              </div>
              <p className={text}>
                <Link href="/shop/phone-prices" className={link}>
                  Compare other phone prices
                </Link>{' '}
                or return to the{' '}
                <Link href="/shop/category/phones" className={link}>
                  retail phone shop
                </Link>
                .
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
