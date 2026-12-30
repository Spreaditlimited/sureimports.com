
import { DisclosureSummary } from '@/components/ui/disclosure';
import { productShareImage, shareSummary } from '@/lib/seo/share';
import { literalKey } from '@/lib/commerce-content/policy';
import { commerceMetadata } from '@/lib/commerce-content/metadata';
import { commerceData } from '@/lib/commerce-content/server';
import {
  CommerceCopy,
  CommerceLiteral,
  CommerceLink,
  CommerceImage,
} from '@/components/commerce/CommerceContent';
import type { Metadata } from 'next';
import Link from 'next/link';
import { cache } from 'react';
import { notFound } from 'next/navigation';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import ProductImage from '@/components/shop/ProductImage';
import { JsonLdScript } from '@/components/seo/JsonLd';
import { generateBreadcrumbSchema } from '@/lib/seo/schema';
import { prisma } from '@/lib/prisma';
import { resolveMediaUrl } from '@/lib/cloudinary/url';
import { shopProductUrl, productConditionLabel } from '@/lib/shop/discovery';
import { phoneBuyingGuides } from '@/lib/shop/phone-buying-guides';
import {
  guideModelProducts,
  guideStorage,
  matchingGuidePrices,
} from '@/lib/shop/phone-guide-products';
import { phoneNetworkAssurance } from '@/lib/shop/phone-assurance';
import { phoneSalesProfiles } from '@/lib/shop/sales-profiles';
import {
  PhoneGuideOverview,
  PhoneGuideReading,
  PhoneGuideNextStep,
} from './PhoneGuideLayout';
const origin = 'https://www.sureimports.com';
const money = (value: number) =>
  `₦${value.toLocaleString('en-NG', { maximumFractionDigits: 2 })}`;
const panel =
  'rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 sm:p-8';
const paragraph = 'mt-4 leading-relaxed text-slate-600 dark:text-slate-300';
const link =
  'font-semibold text-[#48439B] underline underline-offset-4 dark:text-indigo-300';
const getProducts = cache(() =>
  prisma.store.findMany({
    where: {
      productVisibility: true,
      productCategory: 'phone',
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
  }),
);
export async function phoneBuyingGuideMetadata(
  slug: string,
): Promise<Metadata> {
  const guide = await commerceData('guide.' + slug, phoneBuyingGuides[slug]);
  if (!guide) notFound();
  const products = guideModelProducts(await getProducts(), guide.model);
  const rawImage = resolveMediaUrl(products[0]?.productImage);
  const images = productShareImage(rawImage, guide.model);
  const title = `${guide.model} Price in Nigeria | ${Object.keys(guide.variants)
    .map((n) => `${n}GB`)
    .join(' & ')}`;
  const description = `Buy a pre-owned ${guide.model} from Sure Imports. Fully unlocked for Nigerian networks. See live storage prices, features and included doorstep delivery.`;
  const socialDescription = shareSummary(guide.intro || description);
  const url = `${origin}/shop/phones/${slug}`;
  return commerceMetadata('seo.guide.' + slug, {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description: socialDescription,
      url,
      type: 'website',
      images,
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description: socialDescription,
      images,
    },
  });
}
export default async function PhoneBuyingGuide({ slug }: { slug: string }) {
  const guide = await commerceData('guide.' + slug, phoneBuyingGuides[slug]);
  if (!guide) notFound();
  const products = await getProducts();
  const variants = guideModelProducts(products, guide.model).filter(
    (p) => guide.variants[guideStorage(p.productName)],
  );
  const alternatives = guideModelProducts(products, guide.otherModel);
  const comparison = matchingGuidePrices(variants, alternatives);
  const prices = variants.map((p) => p.productPrice!);
  const url = `${origin}/shop/phones/${slug}`;
  const uiCopy = await commerceData<Record<string, string>>(
    'ui.components.shop.PhoneBuyingGuide',
    {},
  );
  const faqs = [
    ...guide.faqs,
    {
      question: `What is included when I order my ${guide.model}?`,
      answer:
        'Your displayed Naira price includes delivery to your address in Nigeria, plus a complimentary phone case and screen protector. We source your phone from China after you order. Estimated gadget-shop delivery is 10–15 business days under our shipping policy.',
    },
    {
      question: `What warranty comes with our pre-owned ${guide.model}?`,
      answer:
        'Our phones have a 12-month limited warranty from delivery under our warranty policy. Contact us for after-sales support. Eligible returns may go to China for assessment, repair or replacement; return shipping and applicable fees may be payable by you.',
    },
  ].map((faq) => ({
    ...faq,
    question: uiCopy[literalKey(faq.question)] ?? faq.question,
    answer: uiCopy[literalKey(faq.answer)] ?? faq.answer,
  }));
  const specifications =
    (
      await commerceData(
        'specs.' + guide.model,
        phoneSalesProfiles[guide.model],
      )
    )?.specifications || [];
  return (
    <>
      <JsonLdScript
        data={[
          {
            '@context': 'https://schema.org',
            '@type': 'CollectionPage',
            '@id': `${url}#webpage`,
            name: `${guide.model} price in Nigeria`,
            description: guide.intro,
            url,
            mainEntity: {
              '@type': 'ItemList',
              itemListElement: variants.map((p, i) => ({
                '@type': 'ListItem',
                position: i + 1,
                name: p.productName,
                url: shopProductUrl(p.pidProduct),
              })),
            },
          },
          generateBreadcrumbSchema([
            { name: 'Home', url: '/' },
            { name: 'Shop', url: '/shop' },
            { name: 'Phone prices', url: '/shop/phone-prices' },
            { name: guide.model, url: `/shop/phones/${slug}` },
          ]),
          {
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: faqs.map((f) => ({
              '@type': 'Question',
              name: f.question,
              acceptedAnswer: { '@type': 'Answer', text: f.answer },
            })),
          },
        ]}
      />
      <Navbar />
      <main className="min-h-screen bg-[#fcfcfd] px-4 pb-20 pt-28 text-slate-900 dark:bg-slate-950 dark:text-white sm:px-6 lg:px-8">
        <div className="si-public-inner">
          <nav
            aria-label="Breadcrumb"
            className="text-sm text-slate-500 dark:text-slate-400"
          >
            <CommerceLink
              href="/shop"
              className={link}
              document="ui.components.shop.PhoneBuyingGuide"
            >
              <CommerceCopy
                document="ui.components.shop.PhoneBuyingGuide"
                field="text_28742cc9"
                fallback="Shop"
              />
            </CommerceLink>{' '}
            /{' '}
            <CommerceLink
              href="/shop/phone-prices"
              className={link}
              document="ui.components.shop.PhoneBuyingGuide"
            >
              <CommerceCopy
                document="ui.components.shop.PhoneBuyingGuide"
                field="text_32bffd03"
                fallback="Phone prices"
              />
            </CommerceLink>{' '}
            / {guide.model}
          </nav>
          <header className="max-w-4xl py-12">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#48439B] dark:text-indigo-300">
              <CommerceCopy
                document="ui.components.shop.PhoneBuyingGuide"
                field="text_69ce10cf"
                fallback="Choose your next phone with Sure Imports"
              />
            </p>
            <h1 className="mt-4 text-4xl font-bold tracking-tight sm:text-5xl">
              <CommerceCopy
                document="ui.components.shop.PhoneBuyingGuide"
                field="text_6d95141f"
                fallback="{s0} price in Nigeria"
                slots={{
                  s0: guide.model,
                }}
              />
            </h1>
            <p className="mt-5 text-lg leading-relaxed text-slate-600 dark:text-slate-300">
              {
                <CommerceLiteral
                  document="ui.components.shop.PhoneBuyingGuide"
                  value={guide.intro}
                />
              }
            </p>
            {prices.length > 0 && (
              <p className="mt-6 text-2xl font-bold text-[#48439B] dark:text-indigo-300">
                <CommerceCopy
                  document="ui.components.shop.PhoneBuyingGuide"
                  field="text_68e462bc"
                  fallback="Current price: {s0}{s1}"
                  slots={{
                    s0: money(Math.min(...prices)),
                    s1:
                      Math.max(...prices) !== Math.min(...prices)
                        ? ` – ${money(Math.max(...prices))}`
                        : '',
                  }}
                />
              </p>
            )}
            <p className="mt-4 font-semibold text-slate-700 dark:text-slate-200">
              <CommerceCopy
                document="ui.components.shop.PhoneBuyingGuide"
                field="text_fbc09399"
                fallback="Fully unlocked · Works with Nigerian networks · Nigeria doorstep delivery included"
              />
            </p>
            <PhoneGuideOverview model={guide.model} />
          </header>
          <section className={panel} aria-labelledby={guide.variantsAnchor}>
            <h2
              id={guide.variantsAnchor}
              className="scroll-mt-28 text-2xl font-bold"
            >
              <CommerceCopy
                document="ui.components.shop.PhoneBuyingGuide"
                field="text_f25e7598"
                fallback="Choose your {s0}"
                slots={{
                  s0: guide.model,
                }}
              />
            </h2>
            <p className={paragraph}>
              <CommerceCopy
                document="ui.components.shop.PhoneBuyingGuide"
                field="text_2ff27724"
                fallback="These are our current offers, with delivery to your address in Nigeria included. Select your capacity to see the product details and place your order."
              />
            </p>
            {variants.length ? (
              <div
                className={`mt-6 grid gap-4 ${variants.length === 3 ? 'md:grid-cols-3' : 'md:grid-cols-2'}`}
              >
                {variants.map((p) => {
                  const storage = guideStorage(p.productName);
                  return (
                    <article
                      key={p.pidProduct}
                      className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-700"
                    >
                      <div className="relative aspect-[4/3] bg-white">
                        <ProductImage
                          phone
                          src={resolveMediaUrl(p.productImage) || ''}
                          alt={p.productName || guide.model}
                        />
                      </div>
                      <div className="flex flex-1 flex-col p-5">
                        <h3 className="text-lg font-bold">
                          <CommerceCopy
                            document="ui.components.shop.PhoneBuyingGuide"
                            field="text_e2db1759"
                            fallback="{s0} {s1}GB"
                            slots={{
                              s0: guide.model,
                              s1: storage,
                            }}
                          />
                        </h3>
                        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                          <CommerceCopy
                            document="ui.components.shop.PhoneBuyingGuide"
                            field="text_f2e345a6"
                            fallback="{s0} · Fully unlocked"
                            slots={{
                              s0: productConditionLabel(p),
                            }}
                          />
                        </p>
                        <p className="mt-4 text-2xl font-bold text-[#48439B] dark:text-indigo-300">
                          {money(p.productPrice!)}
                        </p>
                        <p className="mt-4 flex-1 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                          {
                            <CommerceLiteral
                              document="ui.components.shop.PhoneBuyingGuide"
                              value={guide.variants[storage].summary}
                            />
                          }
                        </p>
                        <Link
                          href={`/shop/${p.pidProduct}`}
                          className="mt-6 inline-flex min-h-11 justify-center rounded-full bg-[#48439B] px-5 py-3 text-sm font-semibold text-white hover:bg-[#38337c]"
                        >
                          <CommerceCopy
                            document="ui.components.shop.PhoneBuyingGuide"
                            field="text_8691fca4"
                            fallback="Choose {s0}GB"
                            slots={{
                              s0: storage,
                            }}
                          />
                        </Link>
                      </div>
                    </article>
                  );
                })}
              </div>
            ) : (
              <p className={paragraph}>
                <CommerceCopy
                  document="ui.components.shop.PhoneBuyingGuide"
                  field="text_d3207b8f"
                  fallback="This model is not currently available to order. {s0} or contact us for help with another choice."
                  slots={{
                    s0: (
                      <CommerceLink
                        className={link}
                        href="/shop/category/phones"
                        document="ui.components.shop.PhoneBuyingGuide"
                      >
                        <CommerceCopy
                          document="ui.components.shop.PhoneBuyingGuide"
                          field="text_3077b67a"
                          fallback="Explore our available phones"
                        />
                      </CommerceLink>
                    ),
                  }}
                />
              </p>
            )}
            <p className="mt-5 text-sm text-slate-500 dark:text-slate-400">
              <CommerceCopy
                document="ui.components.shop.PhoneBuyingGuide"
                field="text_7e5763fe"
                fallback="Prices update with our catalogue. Your selected product page shows the current price for that offer."
              />
            </p>
          </section>
          <PhoneGuideReading
            sections={[
              [guide.variantsAnchor, 'Choose your phone'],
              ['model-features', 'Why this model'],
              ['storage-options', 'Choose storage'],
              ['model-comparison', 'Compare models'],
              ['unit-checks', 'Unlocked for Nigeria'],
              ['ordering', 'Delivery and support'],
              ['model-faqs', 'Your questions'],
            ]}
          >
            <section id="model-features" className={panel}>
              <span id="buying-decision-0" className="scroll-mt-28" />
              <h2 className="text-2xl font-bold">{guide.whyHeading}</h2>
              {guide.why.map((p) => (
                <p key={p} className={paragraph}>
                  {
                    <CommerceLiteral
                      document="ui.components.shop.PhoneBuyingGuide"
                      value={p}
                    />
                  }
                </p>
              ))}
              <h3
                id="model-specifications"
                className="mt-7 scroll-mt-28 text-lg font-bold"
              >
                <CommerceCopy
                  document="ui.components.shop.PhoneBuyingGuide"
                  field="text_7eb38f5a"
                  fallback="{s0} at a glance"
                  slots={{
                    s0: guide.model,
                  }}
                />
              </h3>
              <dl className="mt-4 divide-y divide-slate-200 dark:divide-slate-700">
                {specifications.map((s) => {
                  const [label, ...value] = s.split(':');
                  return (
                    <div
                      key={s}
                      className="grid gap-1 py-3 sm:grid-cols-[150px_1fr]"
                    >
                      <dt className="text-sm font-semibold">
                        {
                          <CommerceLiteral
                            document="ui.components.shop.PhoneBuyingGuide"
                            value={label}
                          />
                        }
                      </dt>
                      <dd className="text-sm text-slate-600 dark:text-slate-300">
                        {value.join(':').trim()}
                      </dd>
                    </div>
                  );
                })}
              </dl>
              <a
                className={`mt-5 inline-block ${link}`}
                href={guide.source}
                target="_blank"
                rel="noopener noreferrer"
              >
                <CommerceCopy
                  document="ui.components.shop.PhoneBuyingGuide"
                  field="text_340db742"
                  fallback="Manufacturer specifications"
                />
              </a>
            </section>
            <section id="buying-decision-1" className={panel}>
              <h2 className="text-2xl font-bold">{guide.everydayHeading}</h2>
              {guide.everyday.map((p) => (
                <p key={p} className={paragraph}>
                  {
                    <CommerceLiteral
                      document="ui.components.shop.PhoneBuyingGuide"
                      value={p}
                    />
                  }
                </p>
              ))}
            </section>
            <section id="storage-options" className={panel}>
              <span id="buying-decision-2" className="scroll-mt-28" />
              <h2 className="text-2xl font-bold">
                <CommerceCopy
                  document="ui.components.shop.PhoneBuyingGuide"
                  field="text_9043d5e4"
                  fallback="Which {s0} storage suits you?"
                  slots={{
                    s0: guide.model,
                  }}
                />
              </h2>
              {Object.entries(guide.variants).map(([storage, v]) => (
                <div key={storage} className="mt-6">
                  <h3 className="text-lg font-bold">
                    <CommerceCopy
                      document="ui.components.shop.PhoneBuyingGuide"
                      field="text_f5204277"
                      fallback="{s0}GB: {s1}"
                      slots={{
                        s0: storage,
                        s1: (
                          <CommerceLiteral
                            document="ui.components.shop.PhoneBuyingGuide"
                            value={v.summary}
                          />
                        ),
                      }}
                    />
                  </h3>
                  {v.paragraphs.map((p) => (
                    <p key={p} className={paragraph}>
                      {
                        <CommerceLiteral
                          document="ui.components.shop.PhoneBuyingGuide"
                          value={p}
                        />
                      }
                    </p>
                  ))}
                </div>
              ))}
            </section>
            <section id="model-comparison" className={panel}>
              <span id="buying-decision-3" className="scroll-mt-28" />
              <h2 className="text-2xl font-bold">{guide.comparisonHeading}</h2>
              {guide.comparison.map((p) => (
                <p key={p} className={paragraph}>
                  {
                    <CommerceLiteral
                      document="ui.components.shop.PhoneBuyingGuide"
                      value={p}
                    />
                  }
                </p>
              ))}
              <h3
                id="matching-storage"
                className="mt-7 scroll-mt-28 text-lg font-bold"
              >
                <CommerceCopy
                  document="ui.components.shop.PhoneBuyingGuide"
                  field="text_ac57290"
                  fallback="Compare current prices at matching storage"
                />
              </h3>
              <div className="mt-4 overflow-x-auto">
                <table className="w-full min-w-[520px] text-left text-sm">
                  <caption className="sr-only">
                    <CommerceCopy
                      document="ui.components.shop.PhoneBuyingGuide"
                      field="text_9ca274e8"
                      fallback="Live matching-storage {s0} and {s1} prices in Nigeria"
                      slots={{
                        s0: guide.model,
                        s1: guide.otherModel,
                      }}
                    />
                  </caption>
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-700">
                      <th scope="col" className="p-3">
                        <CommerceCopy
                          document="ui.components.shop.PhoneBuyingGuide"
                          field="text_34eddf06"
                          fallback="Storage"
                        />
                      </th>
                      <th scope="col" className="p-3">
                        {guide.model}
                      </th>
                      <th scope="col" className="p-3">
                        {guide.otherModel}
                      </th>
                      <th scope="col" className="p-3">
                        <CommerceCopy
                          document="ui.components.shop.PhoneBuyingGuide"
                          field="text_4be415cd"
                          fallback="Price difference"
                        />
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {comparison.map((row) => (
                      <tr
                        key={row.storage}
                        className="border-b border-slate-100 dark:border-slate-800"
                      >
                        <th scope="row" className="p-3">
                          <CommerceCopy
                            document="ui.components.shop.PhoneBuyingGuide"
                            field="text_9929431"
                            fallback="{s0}GB"
                            slots={{
                              s0: row.storage,
                            }}
                          />
                        </th>
                        <td className="p-3">
                          <Link
                            className={link}
                            href={`/shop/${row.selected.pidProduct}`}
                          >
                            {money(row.selected.productPrice!)}
                          </Link>
                        </td>
                        <td className="p-3">
                          {row.alternative ? (
                            <Link
                              className={link}
                              href={`/shop/${row.alternative.pidProduct}`}
                            >
                              {money(row.alternative.productPrice!)}
                            </Link>
                          ) : (
                            'No current offer'
                          )}
                        </td>
                        <td className="p-3">
                          {row.difference === null
                            ? '—'
                            : row.difference === 0
                              ? 'Same price'
                              : `${money(Math.abs(row.difference))} ${row.difference > 0 ? 'more' : 'less'} for ${guide.otherModel}`}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <Link
                className={`mt-5 inline-block ${link}`}
                href={guide.otherPath}
              >
                <CommerceCopy
                  document="ui.components.shop.PhoneBuyingGuide"
                  field="text_9bdb3f5e"
                  fallback="Explore our {s0} offers"
                  slots={{
                    s0: guide.otherModel,
                  }}
                />
              </Link>
            </section>
            <section id="unit-checks" className={panel}>
              <h2 className="text-2xl font-bold">
                <CommerceCopy
                  document="ui.components.shop.PhoneBuyingGuide"
                  field="text_5bb7f9f3"
                  fallback="Our {s0}, fully unlocked for Nigeria"
                  slots={{
                    s0: guide.model,
                  }}
                />
              </h2>
              <p className={paragraph}>
                <CommerceCopy
                  document="ui.components.shop.PhoneBuyingGuide"
                  field="text_a69f3c04"
                  fallback="{s0} Your phone is supplied ready for use with Nigerian networks, with no overseas carrier unlock for you to arrange."
                  slots={{
                    s0: phoneNetworkAssurance,
                  }}
                />
              </p>
              <p className={paragraph}>
                <CommerceCopy
                  document="ui.components.shop.PhoneBuyingGuide"
                  field="text_8874df2c"
                  fallback="We sell pre-owned phones directly and handle sourcing from China for your order. If you prefer a particular colour or physical SIM/eSIM setup, tell our team so we can help you select the configuration you want. That choice is separate from our assurance that the phone is unlocked and works in Nigeria."
                />
              </p>
            </section>
            <section
              id="ordering"
              className="rounded-3xl border border-[#48439B]/15 bg-[#48439B]/[0.04] p-6 dark:bg-[#48439B]/10 sm:p-8"
            >
              <h2 className="text-2xl font-bold">
                <CommerceCopy
                  document="ui.components.shop.PhoneBuyingGuide"
                  field="text_a48ae08e"
                  fallback="Your phone, delivered by Sure Imports"
                />
              </h2>
              <p className={paragraph}>
                <CommerceCopy
                  document="ui.components.shop.PhoneBuyingGuide"
                  field="text_86d15671"
                  fallback="Choose your storage, open the offer and place your order in our shop. We source your phone from China after you order and deliver to your address in Nigeria. Nationwide doorstep delivery is included in the displayed Naira price. Your phone also comes with a complimentary case and screen protector."
                />
              </p>
              <p className={paragraph}>
                <CommerceCopy
                  document="ui.components.shop.PhoneBuyingGuide"
                  field="text_9eabe12"
                  fallback="Estimated gadget-shop delivery is 10–15 business days under our {s0}. We handle the sourcing and shipping for your import order. Our team is your point of contact for order support."
                  slots={{
                    s0: (
                      <CommerceLink
                        href="/shipping-policy"
                        className={link}
                        document="ui.components.shop.PhoneBuyingGuide"
                      >
                        <CommerceCopy
                          document="ui.components.shop.PhoneBuyingGuide"
                          field="text_b3ccb893"
                          fallback="shipping policy"
                        />
                      </CommerceLink>
                    ),
                  }}
                />
              </p>
              <p className={paragraph}>
                <CommerceCopy
                  document="ui.components.shop.PhoneBuyingGuide"
                  field="text_35986734"
                  fallback="Your phone has a 12-month limited warranty from delivery under our {s0}. Contact us first for after-sales help. Eligible returns can go to China for assessment, repair or replacement; return shipping and applicable fees may be payable by you."
                  slots={{
                    s0: (
                      <CommerceLink
                        href="/warranty-policy"
                        className={link}
                        document="ui.components.shop.PhoneBuyingGuide"
                      >
                        <CommerceCopy
                          document="ui.components.shop.PhoneBuyingGuide"
                          field="text_e02e3ac9"
                          fallback="warranty policy"
                        />
                      </CommerceLink>
                    ),
                  }}
                />
              </p>
              <CommerceLink
                href="/contact-us"
                className={`mt-5 inline-block ${link}`}
                document="ui.components.shop.PhoneBuyingGuide"
              >
                <CommerceCopy
                  document="ui.components.shop.PhoneBuyingGuide"
                  field="text_f39995bc"
                  fallback="Talk to us about your order"
                />
              </CommerceLink>
            </section>
            <section id="model-faqs" className={panel}>
              <h2 className="text-2xl font-bold">
                <CommerceCopy
                  document="ui.components.shop.PhoneBuyingGuide"
                  field="text_377891ca"
                  fallback="Questions about our {s0}"
                  slots={{
                    s0: guide.model,
                  }}
                />
              </h2>
              <div className="mt-5 divide-y divide-slate-200 dark:divide-slate-700">
                {faqs.map((f) => (
                  <details key={f.question} className="py-4">
                    <DisclosureSummary className="cursor-pointer font-semibold">
                      {
                        <CommerceLiteral
                          document="ui.components.shop.PhoneBuyingGuide"
                          value={f.question}
                        />
                      }
                    </DisclosureSummary>
                    <p className={paragraph}>
                      {
                        <CommerceLiteral
                          document="ui.components.shop.PhoneBuyingGuide"
                          value={f.answer}
                        />
                      }
                    </p>
                  </details>
                ))}
              </div>
            </section>
            <p className="text-sm leading-7 text-slate-500 dark:text-slate-400">
              <CommerceCopy
                document="ui.components.shop.PhoneBuyingGuide"
                field="text_37f630e9"
                fallback="{s0} · {s1} · {s2}"
                slots={{
                  s0: (
                    <CommerceLink
                      href="/shop/phone-prices"
                      className={link}
                      document="ui.components.shop.PhoneBuyingGuide"
                    >
                      <CommerceCopy
                        document="ui.components.shop.PhoneBuyingGuide"
                        field="text_236da9f7"
                        fallback="See all phone prices"
                      />
                    </CommerceLink>
                  ),
                  s1: (
                    <CommerceLink
                      href="/shop/compare-phones"
                      className={link}
                      document="ui.components.shop.PhoneBuyingGuide"
                    >
                      <CommerceCopy
                        document="ui.components.shop.PhoneBuyingGuide"
                        field="text_6ce36a14"
                        fallback="Compare our phone models"
                      />
                    </CommerceLink>
                  ),
                  s2: (
                    <CommerceLink
                      href="/shop/category/phones"
                      className={link}
                      document="ui.components.shop.PhoneBuyingGuide"
                    >
                      <CommerceCopy
                        document="ui.components.shop.PhoneBuyingGuide"
                        field="text_ad04c0de"
                        fallback="Shop phones"
                      />
                    </CommerceLink>
                  ),
                }}
              />
            </p>
          </PhoneGuideReading>
          <PhoneGuideNextStep
            model={guide.model}
            variantsAnchor={guide.variantsAnchor}
            hasOffers={variants.length > 0}
          />
        </div>
      </main>
      <Footer />
    </>
  );
}
