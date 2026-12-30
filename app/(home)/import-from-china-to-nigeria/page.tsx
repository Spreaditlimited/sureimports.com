import { pageShareMetadata } from '@/lib/seo/share';
import pageStyles from '@/components/home/PublicServicePage.module.css';
import ServiceHero from '@/components/home/ServiceHero';
import ImportMarkets from '@/components/home/ImportMarkets';
import type { Metadata } from 'next';
import Link from 'next/link';
import {
  ArrowRight,
  BookOpen,
  Calculator,
  Factory,
  FileSearch,
  Globe2,
  PackageCheck,
  ShieldCheck,
  Ship,
  ShoppingCart,
  Smartphone,
  Truck,
  ChevronDown,
} from 'lucide-react';

import Navigation from '@/app/(home)/components/Navigation';
import Footer from '@/app/(home)/components/Footer';
import {
  fetchPublishedBlogsLite,
  fetchPublishedBlogSlugs,
} from '@/app/(home)/actions/blogActions';
import { JsonLdScript } from '@/components/seo/JsonLd';
import {
  LINESCOUT_BULK_SOURCING_URL,
  LINESCOUT_MACHINE_SOURCING_URL,
} from '@/lib/linescoutLinks';

const baseUrl = 'https://www.sureimports.com';
const pageUrl = `${baseUrl}/import-from-china-to-nigeria`;

export const dynamic = 'force-dynamic';

export const metadata: Metadata = pageShareMetadata('/import-from-china-to-nigeria', {
  title: 'Import from China to Nigeria: Buying, Sourcing & Shipping',
  description:
    'Plan a China to Nigeria order from product selection to delivery. Compare buying, supplier sourcing and shipping routes, calculate costs and see what to check before paying.',
  keywords: [
    'import from China to Nigeria',
    'how to import from China to Nigeria',
    'China to Nigeria import process',
    'buy from China and ship to Nigeria',
  ],
  alternates: {
    canonical: pageUrl,
  },
  openGraph: {
    title: 'Import from China to Nigeria: Buying, Sourcing & Shipping',
    description:
      'A practical starting point for Nigerian buyers who want to source, buy, ship and plan China imports with fewer mistakes.',
    url: pageUrl,
    siteName: 'Sure Imports',
    type: 'website',
    images: [
      {
        url: `${baseUrl}/images/sure-imports-social-card.png`,
        width: 1200,
        height: 630,
        alt: 'Sure Imports China importation hub for Nigerians',
      },
    ],
  },
});

const featuredGuides = [
  {
    title: 'Import from China to Nigeria: practical 2026 pillar guide',
    text: 'Start here if you want the complete import process explained before choosing a service or calculator.',
    href: '/blog/import-from-china-to-nigeria-practical-2026-pillar-guide',
    icon: BookOpen,
  },
  {
    title: 'China to Nigeria shipping, customs and landed cost',
    text: 'Understand the cost and logistics questions that shape profit before goods leave China.',
    href: '/blog/china-to-nigeria-shipping-customs-and-landed-cost-pillar-guide',
    icon: Ship,
  },
  {
    title: 'Buy from Chinese websites in Nigeria',
    text: 'Compare 1688, Taobao, Alibaba, Pinduoduo and DHgate so you know when each platform makes sense.',
    href: '/blog/how-to-buy-from-chinese-websites-in-nigeria-1688-taobao-alibaba-pinduoduo-dhgate',
    icon: Globe2,
  },
  {
    title: 'Corporate sourcing from China to Nigeria',
    text: 'For banks, large companies and institutions that need a structured procurement process, formal approvals and reporting.',
    href: '/blog/corporate-sourcing-from-china-to-nigeria-pillar-guide-for-business-buyers',
    icon: Factory,
  },
];

const pathways = [
  {
    eyebrow: 'I am new',
    title: 'Learn the process first',
    text: 'Use the beginner guide, product research posts and cost tools before paying any supplier.',
    href: '/blog/the-complete-beginner-s-guide-to-starting-a-mini-importation-business-in-nigeria-2026-edition',
    icon: BookOpen,
  },
  {
    eyebrow: 'I found product links',
    title: 'Buy from Chinese websites',
    text: 'Submit product links from 1688, Alibaba, Taobao, or Pinduoduo for purchase handling.',
    href: '/buy-from-chinese-websites',
    icon: ShoppingCart,
  },
  {
    eyebrow: 'I need sourcing help',
    title: 'Find a China sourcing agent',
    text: 'For Nigerian businesses that need supplier search, comparison, white-label products or wholesale stock before buying.',
    href: '/china-sourcing-agent-nigeria',
    icon: FileSearch,
  },
  {
    eyebrow: 'I have a supplier and invoice',
    title: 'Arrange supplier payment',
    text: 'See the Pay Supplier route when the supplier, goods and payment details are already defined.',
    href: '/china-supplier-payment-service-nigeria',
    icon: ShieldCheck,
  },
  {
    eyebrow: 'I already bought goods',
    title: 'Ship with Sure Imports',
    text: 'Use shipping-only when your supplier will send goods to our China warehouse for support.',
    href: '/ship-with-us',
    icon: Truck,
  },
  {
    eyebrow: 'Machines/equipment',
    title: 'Use LineScout',
    text: 'For industrial sourcing where rigorous specifications and supplier qualification matter.',
    href: LINESCOUT_MACHINE_SOURCING_URL,
    icon: Factory,
  },
  {
    eyebrow: 'Established organisations',
    title: 'Use Corporate Sourcing',
    text: 'For banks, large companies, institutions, government bodies and NGOs with formal procurement requirements.',
    href: '/corporate-sourcing',
    icon: ShieldCheck,
  },
  {
    eyebrow: 'Phones/laptops',
    title: 'Use specific routes',
    text: 'Phones and business laptops need separate checks around condition and deployment needs.',
    href: '/buy-phones-from-china',
    icon: Smartphone,
  },
];

const calculators = [
  ['Landed Cost Estimator', '/tools/landed-cost-estimator'],
  ['Retail Price Builder', '/tools/retail-price-builder'],
  ['Air vs Sea Calculator', '/tools/air-vs-sea-calculator'],
  ['CBM & Volumetric Calculator', '/tools/cbm-volumetric-weight-calculator'],
  ['Carton Optimization', '/tools/carton-optimization'],
];

const faqs = [
  {
    question: 'What information do I need before importing from China to Nigeria?',
    answer:
      'Start with the exact product, quantity, specifications, supplier or listing link if you have one, destination in Nigeria and a target budget. Ask for the packed carton dimensions and weight so shipping can be estimated. Check product-specific import requirements before paying.',
  },
  {
    question: 'Can Sure Imports help pay a supplier I already found?',
    answer:
      'Yes. The Pay Supplier route is for an existing supplier and a defined invoice. If you still need the products sourced or bought from marketplace links, use the sourcing or website-buying route instead.',
  },
  {
    question: 'What is the best way to import from China to Nigeria?',
    answer:
      'The best route depends on your situation. If you already have product links, use "Buy from Chinese Websites". Individuals and small businesses that need supplier search, white-label products, bulk sourcing or machines should use LineScout. Established organisations with formal procurement requirements should use Corporate Sourcing. If goods are already bought, use "Ship With Us".',
  },
  {
    question: 'Can Sure Imports help me calculate landed cost?',
    answer:
      'Yes. Sure Imports provides tools and guides to help Nigerian importers think through product cost, shipping assumptions and selling price. Final costs depend on product details, route, supplier terms and other order specifics.',
  },
  {
    question: 'Which service should I use for machines from China?',
    answer:
      'Use LineScout for machines, equipment and industrial products because those orders require stronger specification review, supplier qualification and inspection planning.',
  },
  {
    question: 'Should beginners start with 1688 or Alibaba?',
    answer:
      'Beginners should first understand platform differences, product risk, minimum order quantity, shipping and landed cost. This hub links to guides that compare 1688, Alibaba, Taobao, Pinduoduo and other Chinese platforms.',
  },
];

const schema = [
  {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: 'Import From China to Nigeria Hub',
    url: pageUrl,
    description:
      'A Sure Imports resource hub for Nigerian buyers who want to learn how to import from China, calculate costs and choose the right buying, sourcing or shipping route.',
    publisher: {
      '@id': `${baseUrl}/#organization`,
    },
  },
  {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  },
];

function getBlogSlugFromHref(href: string) {
  if (!href.startsWith('/blog/')) return null;
  return href.replace(/^\/blog\//, '').replace(/\/$/, '');
}

function isPublishedHref(href: string, publishedSlugs: Set<string>) {
  const slug = getBlogSlugFromHref(href);
  return !slug || publishedSlugs.has(slug);
}

function resolvePublicHref(href: string, publishedSlugs: Set<string>) {
  return isPublishedHref(href, publishedSlugs) ? href : '/blog';
}

export default async function ImportFromChinaHubPage() {
  const [publishedBlogSlugs, latestBlogResult] = await Promise.all([
    fetchPublishedBlogSlugs(),
    fetchPublishedBlogsLite(1, 9),
  ]);
  const publishedSlugs = new Set(publishedBlogSlugs);
  const latestPublishedGuides = latestBlogResult.posts;
  const visibleFeaturedGuides = featuredGuides.filter((guide) =>
    isPublishedHref(guide.href, publishedSlugs),
  );
  const visiblePathways = pathways.map((pathway) => ({
    ...pathway,
    href: resolvePublicHref(pathway.href, publishedSlugs),
  }));
  const detailedGuideHref = resolvePublicHref(
    '/blog/import-from-china-to-nigeria-practical-2026-pillar-guide',
    publishedSlugs,
  );

  return (
    <main className={pageStyles.page} data-si-page-theme="service">
      <JsonLdScript data={schema} />
      <Navigation />

      {/* --- HERO SECTION --- */}
      <ServiceHero
        eyebrow="China to Nigeria"
        title="Import from China to Nigeria with a clear plan."
        description="Learn the process, choose the right service, estimate costs and move from research to a practical import plan."
        primary={{ href: '#service-routes', label: 'Choose your route' }}
        secondary={{ href: detailedGuideHref, label: 'Read import guides' }}
        summaryTitle="Know what to check before you buy."
        steps={[
          {
            title: 'Choose your products',
            description:
              'Explore buying and sourcing options for your business.',
          },
          {
            title: 'Calculate your costs',
            description:
              'Use the calculators to plan shipping and selling prices.',
          },
          {
            title: 'Prepare your order',
            description:
              'Check suppliers and product details before committing.',
          },
        ]}
      >
        <ImportMarkets active="ng" />
      </ServiceHero>

      <section className="py-20 md:py-24" aria-labelledby="import-process-heading">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <p className="text-xs font-medium uppercase tracking-widest text-brand-orange-500">The import process</p>
            <h2 id="import-process-heading" className="mt-4 text-3xl text-slate-950 dark:text-white md:text-5xl">From a product idea to a delivered order.</h2>
            <p className="mt-5 text-lg leading-relaxed text-slate-600 dark:text-slate-400">
              Importing from China to Nigeria is a sequence of decisions, not one shipping booking. The right starting point depends on whether you have a product link, a supplier, or only a brief.
            </p>
            <p className="mt-4 leading-relaxed text-slate-600 dark:text-slate-400">
              In practical terms, define the product and quantity, compare or confirm a supplier, agree the invoice and payment terms, plan freight using packed dimensions, then arrange the product-specific import documents and final delivery. If you already have an invoice, you may need payment support; if you have purchased the goods, you may only need shipping. This page helps you choose that route without starting over.
            </p>
          </div>
          <div className="mt-10 grid gap-5 md:grid-cols-2 xl:grid-cols-4">
            {[
              { number: '01', title: 'Define the order', text: 'Record the product, specifications, quantity, destination and target budget. For regulated categories, check the applicable Nigerian requirements before ordering.' },
              { number: '02', title: 'Choose the buying route', text: 'Use product-link buying when the listing is already chosen. Use sourcing when you need suppliers compared, and shipping-only when goods are already purchased.' },
              { number: '03', title: 'Check the full cost', text: 'Compare product price, China-side delivery, payment and inspection costs, packed dimensions, freight, clearing and final delivery. An early estimate is not a final quote.' },
              { number: '04', title: 'Confirm before payment', text: 'Match the supplier, product specification, invoice and recipient details. Agree on inspection and shipping responsibilities, then keep the order and payment records.' },
            ].map((step) => (
              <div key={step.number} className="rounded-2xl border border-slate-200 bg-white p-7 dark:border-slate-800 dark:bg-slate-900">
                <span className="text-sm font-semibold text-brand-orange-500">{step.number}</span>
                <h3 className="mt-5 text-xl text-slate-950 dark:text-white">{step.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{step.text}</p>
              </div>
            ))}
          </div>
          <p className="mt-8 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            For documentation, customs and product-specific checks, read the <Link href={detailedGuideHref} className="font-medium text-brand-orange-600 underline underline-offset-4">detailed China to Nigeria import guides</Link>. Requirements vary by product and shipment; confirm current rules with the relevant Nigerian authorities and your clearance professional.
          </p>
        </div>
      </section>

      <section className="border-y border-slate-200 bg-slate-50 py-20 dark:border-slate-800 dark:bg-slate-900/40 md:py-24" aria-labelledby="import-quote-title">
        <div className="mx-auto grid max-w-[1440px] gap-10 px-4 sm:px-6 lg:grid-cols-2 lg:gap-16 lg:px-8">
          <div>
            <p className="text-xs font-medium uppercase tracking-widest text-brand-orange-500">Before asking for a quote</p>
            <h2 id="import-quote-title" className="mt-4 text-3xl text-slate-950 dark:text-white md:text-4xl">Bring enough detail to price the whole journey.</h2>
            <p className="mt-5 leading-relaxed text-slate-600 dark:text-slate-400">A product screenshot or supplier unit price is only a starting point. The final cost in Nigeria depends on the order terms, carton size and weight, freight mode, applicable import requirements, clearance and delivery destination. Ask for a written breakdown so you can see what is included.</p>
            <p className="mt-4 leading-relaxed text-slate-600 dark:text-slate-400">If your supplier has not packed the order yet, request an estimated carton count and dimensions. Recheck those figures before freight is booked: a larger package can change sea volume or air chargeable weight. Use the <Link href="/tools/cbm-volumetric-weight-calculator" className="font-medium text-brand-orange-600 underline underline-offset-4">CBM and volumetric weight calculator</Link> for the measurement step.</p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-7 dark:border-slate-800 dark:bg-slate-950 sm:p-9">
            <h3 className="text-xl text-slate-950 dark:text-white">The order details to collect</h3>
            <ul className="mt-5 list-disc space-y-3 pl-5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              <li>Product specification, variants, quantity and intended use.</li>
              <li>Supplier or product link, quotation and pro forma invoice if available.</li>
              <li>China pickup point, packed carton count, dimensions and gross weight.</li>
              <li>Nigerian delivery location and whether you need sourcing, payment, inspection, shipping or a combination.</li>
              <li>Any product-specific approval, testing or labelling requirement to confirm before purchase.</li>
            </ul>
            <p className="mt-6 text-sm leading-relaxed text-slate-600 dark:text-slate-400">Need a supplier first? Start with <Link href="/china-sourcing-agent-nigeria" className="font-medium text-brand-orange-600 underline underline-offset-4">China sourcing support</Link>. Have a supplier and invoice? Read the <Link href="/china-supplier-payment-service-nigeria" className="font-medium text-brand-orange-600 underline underline-offset-4">Pay Supplier route</Link>.</p>
          </div>
        </div>
      </section>

      {visibleFeaturedGuides.length > 0 && (
        <section className="py-20 md:py-28">
          <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
            <div className="mb-12 max-w-3xl">
              <span className="text-xs font-medium uppercase tracking-widest text-brand-orange-500">
                Foundation Knowledge
              </span>
              <h2 className="mt-4 text-3xl font-medium tracking-tight text-slate-950 dark:text-white md:text-5xl">
                Start with these core guides.
              </h2>
            </div>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
              {visibleFeaturedGuides.map((guide) => (
                <Link
                  key={guide.href}
                  href={guide.href}
                  className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-white p-8 transition-all hover:border-brand-orange-200 hover:shadow-xl dark:border-slate-800 dark:bg-slate-900/50 dark:hover:border-slate-700"
                >
                  <div>
                    <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-orange-50 text-brand-orange-500 transition-transform group-hover:scale-110 dark:bg-brand-orange-500/10">
                      <guide.icon className="h-6 w-6" />
                    </div>
                    <h3 className="text-xl font-medium leading-tight text-slate-950 transition-colors group-hover:text-brand-orange-600 dark:text-white dark:group-hover:text-brand-orange-400">
                      {guide.title}
                    </h3>
                  </div>
                  <p className="mt-4 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                    {guide.text}
                  </p>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* --- PATHWAYS --- */}
      <section id="service-routes" className="border-y border-slate-200 bg-slate-50 py-20 dark:border-slate-800 dark:bg-slate-900/40 md:py-28">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
          <div className="mx-auto mb-16 max-w-3xl text-center">
            <span className="text-xs font-medium uppercase tracking-widest text-brand-orange-500">
              Service Routes
            </span>
            <h2 className="mt-4 text-3xl font-medium tracking-tight text-slate-950 dark:text-white md:text-5xl">
              Choose the right path for your situation.
            </h2>
            <p className="mt-4 text-lg text-slate-600 dark:text-slate-400">
              Matching your need to the right service saves time and prevents
              costly mistakes.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {visiblePathways.map((pathway) => (
              <Link
                key={pathway.title}
                href={pathway.href}
                className="group rounded-2xl border border-slate-200 bg-white p-8 transition-all hover:border-brand-orange-300 dark:border-slate-800 dark:bg-slate-950/60 dark:hover:border-slate-700"
              >
                <p className="mb-6 text-xs font-medium uppercase tracking-widest text-brand-orange-500">
                  {pathway.eyebrow}
                </p>
                <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-900 dark:bg-slate-800 dark:text-white">
                  <pathway.icon className="h-6 w-6" />
                </div>
                <h3 className="text-xl font-medium text-slate-950 dark:text-white">
                  {pathway.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  {pathway.text}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* --- CALCULATORS --- */}
      <section className="py-20 md:py-28">
        <div className="mx-auto grid max-w-[1440px] gap-12 px-4 sm:px-6 lg:grid-cols-[0.8fr_1.2fr] lg:items-center lg:px-8">
          <div>
            <div className="mb-6 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-brand-orange-50 text-brand-orange-500 dark:bg-brand-orange-500/10">
              <Calculator className="h-6 w-6" />
            </div>
            <h2 className="text-3xl font-medium tracking-tight text-slate-950 dark:text-white md:text-5xl">
              Calculate before you commit.
            </h2>
            <p className="mt-6 text-lg leading-relaxed text-slate-600 dark:text-slate-400">
              Cost mistakes usually happen before payment. Use these tools
              before deciding on product price, order size, shipping method, or
              your final retail selling price.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {calculators.map(([label, href]) => (
              <Link
                key={href}
                href={href}
                className="group flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-6 transition-all hover:border-brand-orange-300 dark:border-slate-800 dark:bg-slate-900"
              >
                <span className="font-medium text-slate-950 transition-colors group-hover:text-brand-orange-600 dark:text-white dark:group-hover:text-brand-orange-400">
                  {label}
                </span>
                <ArrowRight className="h-4 w-4 text-slate-400 transition-transform group-hover:translate-x-1 group-hover:text-brand-orange-500" />
              </Link>
            ))}
          </div>
        </div>
      </section>

      {latestPublishedGuides.length > 0 && (
        <section className="border-y border-slate-200 bg-slate-50 py-20 dark:border-slate-800 dark:bg-slate-900/40 md:py-28">
          <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
            <div className="mb-12 max-w-3xl">
              <span className="text-xs font-medium uppercase tracking-widest text-brand-orange-500">
                Published Import Guides
              </span>
              <h2 className="mt-4 text-3xl font-medium tracking-tight text-slate-950 dark:text-white md:text-5xl">
                Deepen your knowledge.
              </h2>
              <p className="mt-5 text-lg leading-relaxed text-slate-600 dark:text-slate-400">
                Read current Sure Imports guides that are already live on the
                blog.
              </p>
            </div>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {latestPublishedGuides.map((post) => (
                <Link
                  key={post.slug}
                  href={`/blog/${post.slug}`}
                  className="group flex min-h-[260px] flex-col justify-between rounded-2xl border border-slate-200 bg-white p-8 transition-all hover:border-brand-orange-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700"
                >
                  <div>
                    <p className="mb-5 text-xs font-medium uppercase tracking-widest text-brand-orange-500">
                      {post.category || 'Import Guide'}
                    </p>
                    <h3 className="text-xl font-medium leading-tight text-slate-950 transition-colors group-hover:text-brand-orange-600 dark:text-white dark:group-hover:text-brand-orange-400">
                      {post.title}
                    </h3>
                    <p className="mt-4 line-clamp-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                      {post.excerpt}
                    </p>
                  </div>
                  <span className="mt-8 inline-flex items-center gap-2 text-sm font-medium text-slate-900 transition-colors group-hover:text-brand-orange-600 dark:text-white dark:group-hover:text-brand-orange-400">
                    Read guide{' '}
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </span>
                </Link>
              ))}
            </div>

            <div className="mt-10">
              <Link
                href="/blog"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-slate-300 bg-white px-6 text-sm font-medium text-slate-950 transition hover:border-brand-orange-300 hover:text-brand-orange-600 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:hover:border-slate-600 dark:hover:text-brand-orange-400"
              >
                Browse all published guides <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* --- CTA SECTION --- */}
      <section className="py-20 md:py-28">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-[2.5rem] bg-slate-950 px-6 py-16 text-center text-white shadow-2xl sm:px-12 md:py-20 lg:px-16">
            <div className="pointer-events-none absolute left-1/2 top-1/2 h-96 w-96 -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand-orange-500/20 blur-[100px]" />

            <ShieldCheck className="mx-auto mb-6 h-12 w-12 text-brand-orange-400" />
            <h2 className="text-3xl font-medium tracking-tight sm:text-4xl md:text-5xl">
              Not sure which path fits your import?
            </h2>
            <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-slate-300">
              Individuals and small businesses can use LineScout for supplier
              comparison, custom branding, bulk products and machines. Corporate
              Sourcing is reserved for established organisations with formal
              procurement needs.
            </p>

            <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Link
                href={LINESCOUT_BULK_SOURCING_URL}
                className="inline-flex h-14 w-full items-center justify-center gap-2 rounded-full bg-brand-orange-500 px-8 text-sm font-medium text-white transition hover:bg-brand-orange-600 sm:w-auto"
              >
                Start with LineScout <PackageCheck className="h-4 w-4" />
              </Link>
              <Link
                href="/buy-from-chinese-websites"
                className="inline-flex h-14 w-full items-center justify-center gap-2 rounded-full border border-white/20 bg-white/5 px-8 text-sm font-medium text-white transition hover:border-white/30 hover:bg-white/10 sm:w-auto"
              >
                Submit Product Links <ShoppingCart className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* --- NATIVE ACCORDION FAQS --- */}
      <section className="bg-slate-50 py-20 dark:bg-slate-900/30 md:py-28">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <h2 className="mb-12 text-center text-3xl font-medium tracking-tight text-slate-950 dark:text-white md:text-5xl">
            Common Questions
          </h2>
          <div className="space-y-4">
            {faqs.map((faq) => (
              <details
                key={faq.question}
                className="group rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 [&_summary::-webkit-details-marker]:hidden"
              >
                <summary className="flex cursor-pointer items-center justify-between p-6 text-lg font-medium text-slate-950 outline-none transition hover:text-brand-orange-500 dark:text-white dark:hover:text-brand-orange-400">
                  <span>{faq.question}</span>
                  <span className="ml-4 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-50 transition group-open:rotate-180 dark:bg-slate-800">
                    <ChevronDown className="h-4 w-4 text-slate-500" />
                  </span>
                </summary>
                <div className="px-6 pb-6 leading-relaxed text-slate-600 dark:text-slate-400">
                  <p>{faq.answer}</p>
                </div>
              </details>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
