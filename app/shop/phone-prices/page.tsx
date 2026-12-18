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
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { JsonLdScript } from '@/components/seo/JsonLd';
import { prisma } from '@/lib/prisma';
import { phonePriceGroups } from '@/lib/shop/phone-price-groups';
import { productConditionLabel, shopProductUrl } from '@/lib/shop/discovery';
import { iphone14ProMaxPath } from '@/lib/shop/iphone-14-pro-max';
import { pixel9ProDuplicate256Id, pixel9ProPath } from '@/lib/shop/pixel-9-pro';
import { galaxyS22UltraPath } from '@/lib/shop/galaxy-s22-ultra';
import { iphone13Path } from '@/lib/shop/iphone-13';
import { iphone12ProGuides, iphone12ProPath } from '@/lib/shop/iphone-12-pro';
import {
  priorityTwoGuides,
  priorityTwoPath,
} from '@/lib/shop/priority-two-guides';
export const dynamic = 'force-dynamic';
export async function generateMetadata() {
  return commerceMetadata('seo.phone-prices', {
    title: 'Phone Prices in Nigeria | iPhone, Samsung Galaxy and Pixel',
    description:
      'Compare current Naira prices for iPhone, Samsung Galaxy and Google Pixel variants sourced from China by Sure Imports. Check storage, condition and exact product listings.',
    alternates: { canonical: 'https://www.sureimports.com/shop/phone-prices' },
  });
}
const currency = (price: number) =>
  `₦${price.toLocaleString('en-NG', { maximumFractionDigits: 0 })}`;
const anchor = (model: string) =>
  model
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/-$/, '');
export default async function PhonePricesPage() {
  const products = await prisma.store.findMany({
    where: {
      productVisibility: true,
      productCategory: 'phone',
      productPrice: { gt: 0 },
      pidProduct: { not: pixel9ProDuplicate256Id },
    },
    select: {
      pidProduct: true,
      productName: true,
      productPrice: true,
      productCondition: true,
      productStatus: true,
    },
  });
  const modelNotes = await commerceData(
    'retail.priceNotes',
    Object.fromEntries(phonePriceGroups.map((g) => [g.model, g.note])),
  );
  const sections = phonePriceGroups
    .map((group) => ({
      ...group,
      note: modelNotes[group.model] || group.note,
      products: products
        .filter(
          (product) =>
            group.pattern.test(product.productName || '') &&
            product.productStatus !== 'unavailable',
        )
        .sort((a, b) => (a.productPrice || 0) - (b.productPrice || 0)),
    }))
    .filter((section) => section.products.length > 0);
  const listed = sections.flatMap((section) => section.products);
  return (
    <>
      <JsonLdScript
        data={{
          '@context': 'https://schema.org',
          '@type': 'CollectionPage',
          name: 'Phone prices in Nigeria',
          url: 'https://www.sureimports.com/shop/phone-prices',
          description:
            'Current Sure Imports phone listings in Naira, grouped by model and linked to exact product variants.',
          mainEntity: {
            '@type': 'ItemList',
            itemListElement: listed.map((product, index) => ({
              '@type': 'ListItem',
              position: index + 1,
              name: product.productName,
              url: shopProductUrl(product.pidProduct),
            })),
          },
        }}
      />
      <Navbar />
      <main className="min-h-screen bg-[#fcfcfd] px-4 pb-20 pt-28 text-slate-900 dark:bg-slate-950 dark:text-white sm:px-6 lg:px-8">
        <div className="si-public-inner">
          <nav className="text-sm text-slate-500">
            <CommerceLink
              href="/shop"
              className="underline underline-offset-4"
              document="ui.app.shop.phoneprices.page"
            >
              <CommerceCopy
                document="ui.app.shop.phoneprices.page"
                field="text_28742cc9"
                fallback="Shop"
              />
            </CommerceLink>{' '}
            / Phone prices
          </nav>
          <header className="max-w-4xl py-12">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#48439B] dark:text-indigo-300">
              <CommerceCopy
                document="ui.app.shop.phoneprices.page"
                field="text_455347b5"
                fallback="Nigeria phone price guide"
              />
            </p>
            <h1 className="mt-4 text-4xl font-bold tracking-tight sm:text-5xl">
              <CommerceCopy
                document="ui.app.shop.phoneprices.page"
                field="text_adb4abe"
                fallback="Compare phone prices by model and storage"
              />
            </h1>
            <p className="mt-5 text-lg leading-relaxed text-slate-600 dark:text-slate-300">
              <CommerceCopy
                document="ui.app.shop.phoneprices.page"
                field="text_943aa1a8"
                fallback="These are current Sure Imports shop prices in Naira for phones sourced from China on order. Delivery to your address in Nigeria is included. Choose a model, compare its variants, then open the exact product page for condition, features and ordering details."
              />
            </p>
          </header>
          <aside className="rounded-3xl border border-[#48439B]/15 bg-[#48439B]/[0.04] p-6 dark:bg-[#48439B]/10">
            <h2 className="font-bold">
              <CommerceCopy
                document="ui.app.shop.phoneprices.page"
                field="text_e3fcc8fd"
                fallback="How to read these prices"
              />
            </h2>
            <p className="mt-2 max-w-4xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              <CommerceCopy
                document="ui.app.shop.phoneprices.page"
                field="text_bd0e1a89"
                fallback="Choose a model, then select the storage that suits your photos, applications and downloads. We sell these phones directly and supply them fully unlocked for Nigerian mobile networks. Every phone includes a complimentary screen protector and phone case."
              />
            </p>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              <CommerceCopy
                document="ui.app.shop.phoneprices.page"
                field="text_7befe03c"
                fallback="The displayed amount includes delivery to your Nigerian address. For order and shipping timing, see our {s0}. If you are unsure which phone to choose, use the {s1}."
                slots={{
                  s0: (
                    <CommerceLink
                      href="/shipping-policy"
                      className="font-semibold underline underline-offset-4"
                      document="ui.app.shop.phoneprices.page"
                    >
                      <CommerceCopy
                        document="ui.app.shop.phoneprices.page"
                        field="text_b3ccb893"
                        fallback="shipping policy"
                      />
                    </CommerceLink>
                  ),
                  s1: (
                    <CommerceLink
                      href="/shop/compare-phones"
                      className="font-semibold underline underline-offset-4"
                      document="ui.app.shop.phoneprices.page"
                    >
                      <CommerceCopy
                        document="ui.app.shop.phoneprices.page"
                        field="text_711c9704"
                        fallback="phone comparison guide"
                      />
                    </CommerceLink>
                  ),
                }}
              />
            </p>
          </aside>
          <nav
            aria-label="Jump to phone model"
            className="mt-8 flex flex-wrap gap-2"
          >
            {sections.map((section) => (
              <a
                key={section.model}
                href={`#${anchor(section.model)}`}
                className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:border-[#48439B] hover:text-[#48439B] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
              >
                {section.model}
              </a>
            ))}
          </nav>
          <div className="mt-10 space-y-8">
            {sections.map((section) => {
              const prices = section.products.map(
                (product) => product.productPrice || 0,
              );
              const low = Math.min(...prices);
              const high = Math.max(...prices);
              const priorityGuide = Object.values(priorityTwoGuides).find(
                (guide) => guide.model === section.model,
              );
              const iphone12Guide = Object.values(iphone12ProGuides).find(
                (guide) => guide.model === section.model,
              );
              return (
                <section
                  key={section.model}
                  id={anchor(section.model)}
                  className="scroll-mt-28 overflow-hidden rounded-3xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
                >
                  <div className="p-6 sm:p-8">
                    <p className="text-xs font-bold uppercase tracking-widest text-[#48439B] dark:text-indigo-300">
                      <CommerceCopy
                        document="ui.app.shop.phoneprices.page"
                        field="text_624ee4ed"
                        fallback="{s0} {s1} listed"
                        slots={{
                          s0: section.products.length,
                          s1:
                            section.products.length === 1
                              ? 'variant'
                              : 'variants',
                        }}
                      />
                    </p>
                    <h2 className="mt-2 text-2xl font-bold">
                      <CommerceCopy
                        document="ui.app.shop.phoneprices.page"
                        field="text_6d95141f"
                        fallback="{s0} price in Nigeria"
                        slots={{
                          s0: section.model,
                        }}
                      />
                    </h2>
                    <p className="mt-2 text-lg font-semibold text-[#48439B] dark:text-indigo-300">
                      {low === high
                        ? currency(low)
                        : `${currency(low)} – ${currency(high)}`}
                    </p>
                    <p className="mt-4 max-w-3xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                      {
                        <CommerceLiteral
                          document="ui.app.shop.phoneprices.page"
                          value={section.note}
                        />
                      }
                    </p>
                    {section.model === 'iPhone 14 Pro Max' && (
                      <Link
                        href={iphone14ProMaxPath}
                        className="mt-4 inline-block text-sm font-bold text-[#48439B] underline underline-offset-4 dark:text-indigo-300"
                      >
                        <CommerceCopy
                          document="ui.app.shop.phoneprices.page"
                          field="text_eef5e877"
                          fallback="Read the iPhone 14 Pro Max buying guide"
                        />
                      </Link>
                    )}
                    {iphone12Guide && (
                      <Link
                        href={iphone12ProPath(iphone12Guide.slug)}
                        className="mt-4 inline-block text-sm font-bold text-[#48439B] underline underline-offset-4 dark:text-indigo-300"
                      >
                        <CommerceCopy
                          document="ui.app.shop.phoneprices.page"
                          field="text_86761cc1"
                          fallback="Read the {s0} buying guide"
                          slots={{
                            s0: iphone12Guide.model,
                          }}
                        />
                      </Link>
                    )}
                    {section.model === 'iPhone 13' && (
                      <Link
                        href={iphone13Path}
                        className="mt-4 inline-block text-sm font-bold text-[#48439B] underline underline-offset-4 dark:text-indigo-300"
                      >
                        <CommerceCopy
                          document="ui.app.shop.phoneprices.page"
                          field="text_4bb64b87"
                          fallback="Read the iPhone 13 buying guide"
                        />
                      </Link>
                    )}
                    {section.model === 'Google Pixel 9 Pro' && (
                      <Link
                        href={pixel9ProPath}
                        className="mt-4 inline-block text-sm font-bold text-[#48439B] underline underline-offset-4 dark:text-indigo-300"
                      >
                        <CommerceCopy
                          document="ui.app.shop.phoneprices.page"
                          field="text_5dd18edf"
                          fallback="Read the Google Pixel 9 Pro buying guide"
                        />
                      </Link>
                    )}
                    {section.model === 'Samsung Galaxy S22 Ultra' && (
                      <Link
                        href={galaxyS22UltraPath}
                        className="mt-4 inline-block text-sm font-bold text-[#48439B] underline underline-offset-4 dark:text-indigo-300"
                      >
                        <CommerceCopy
                          document="ui.app.shop.phoneprices.page"
                          field="text_cf065177"
                          fallback="Read the Galaxy S22 Ultra buying guide"
                        />
                      </Link>
                    )}
                    {priorityGuide && (
                      <Link
                        href={priorityTwoPath(priorityGuide.slug)}
                        className="mt-4 inline-block text-sm font-bold text-[#48439B] underline underline-offset-4 dark:text-indigo-300"
                      >
                        <CommerceCopy
                          document="ui.app.shop.phoneprices.page"
                          field="text_86761cc1"
                          fallback="Read the {s0} buying guide"
                          slots={{
                            s0: priorityGuide.model,
                          }}
                        />
                      </Link>
                    )}
                  </div>
                  <div className="border-t border-slate-100 dark:border-slate-800">
                    {section.products.map((product) => (
                      <div
                        key={product.pidProduct}
                        className="flex flex-col gap-3 border-b border-slate-100 px-6 py-4 last:border-b-0 dark:border-slate-800 sm:flex-row sm:items-center sm:justify-between sm:px-8"
                      >
                        <div>
                          <h3 className="font-semibold">
                            {product.productName}
                          </h3>
                          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                            <CommerceCopy
                              document="ui.app.shop.phoneprices.page"
                              field="text_f2e345a6"
                              fallback="{s0} · Fully unlocked"
                              slots={{
                                s0: productConditionLabel(product),
                              }}
                            />
                          </p>
                        </div>
                        <div className="flex items-center gap-4">
                          <span className="whitespace-nowrap font-bold">
                            {currency(product.productPrice || 0)}
                          </span>
                          <Link
                            href={`/shop/${product.pidProduct}`}
                            className="whitespace-nowrap rounded-full bg-[#48439B] px-4 py-2 text-sm font-semibold text-white hover:bg-[#38337c]"
                          >
                            <CommerceCopy
                              document="ui.app.shop.phoneprices.page"
                              field="text_5ef262c4"
                              fallback="View phone"
                            />
                          </Link>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              );
            })}
          </div>
          <p className="mt-8 max-w-4xl text-sm leading-relaxed text-slate-500 dark:text-slate-400">
            <CommerceCopy
              document="ui.app.shop.phoneprices.page"
              field="text_15d2c310"
              fallback="These are our current shop prices, including delivery to your address in Nigeria. Prices update with the catalogue. Models that cannot currently be ordered are kept in the {s0} without an old price. For other models, {s1}."
              slots={{
                s0: (
                  <CommerceLink
                    href="/shop/unavailable-phones"
                    className="underline underline-offset-4"
                    document="ui.app.shop.phoneprices.page"
                  >
                    <CommerceCopy
                      document="ui.app.shop.phoneprices.page"
                      field="text_75ef8a94"
                      fallback="unavailable phone catalogue"
                    />
                  </CommerceLink>
                ),
                s1: (
                  <CommerceLink
                    href="/shop/category/phones"
                    className="underline underline-offset-4"
                    document="ui.app.shop.phoneprices.page"
                  >
                    <CommerceCopy
                      document="ui.app.shop.phoneprices.page"
                      field="text_7ed29857"
                      fallback="browse the full phone shop"
                    />
                  </CommerceLink>
                ),
              }}
            />
          </p>
          <p className="mt-4 max-w-4xl text-sm leading-relaxed text-slate-500 dark:text-slate-400">
            <CommerceCopy
              document="ui.app.shop.phoneprices.page"
              field="text_9069ca46"
              fallback="For model specifications, consult {s0}, {s1} and {s2}. For help choosing storage, colour or a physical SIM/eSIM setup, contact our team. Our phones are fully unlocked and work with Nigerian networks."
              slots={{
                s0: (
                  <CommerceLink
                    href="https://support.apple.com/en-us/111831"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline underline-offset-4"
                    document="ui.app.shop.phoneprices.page"
                    native
                  >
                    <CommerceCopy
                      document="ui.app.shop.phoneprices.page"
                      field="text_b6779c5f"
                      fallback="Apple"
                    />
                  </CommerceLink>
                ),
                s1: (
                  <CommerceLink
                    href="https://www.samsung.com/au/mobile/buying-guide/samsung-s22-ultra-vs-s23-ultra/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline underline-offset-4"
                    document="ui.app.shop.phoneprices.page"
                    native
                  >
                    <CommerceCopy
                      document="ui.app.shop.phoneprices.page"
                      field="text_b39d83df"
                      fallback="Samsung"
                    />
                  </CommerceLink>
                ),
                s2: (
                  <CommerceLink
                    href="https://support.google.com/pixelphone/answer/7157629?hl=en"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline underline-offset-4"
                    document="ui.app.shop.phoneprices.page"
                    native
                  >
                    <CommerceCopy
                      document="ui.app.shop.phoneprices.page"
                      field="text_e3b85fa6"
                      fallback="Google"
                    />
                  </CommerceLink>
                ),
              }}
            />
          </p>
        </div>
      </main>
      <Footer />
    </>
  );
}
