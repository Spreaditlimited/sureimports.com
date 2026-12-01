import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowDownToLine, ArrowLeft, ArrowUpRight } from 'lucide-react';

import Footer from '@/app/(home)/components/Footer';
import Navigation from '@/app/(home)/components/Navigation';
import WhatsAppButton from '@/components/WhatsAppButton';
import { newCatalogContent } from '@/lib/intelligence/newCatalogContent';
import { catalogSearchContent } from '@/lib/intelligence/catalogSearchContent';
import { catalogSourcingContent } from '@/lib/intelligence/catalogSourcingContent';
import {
  freeCatalogBySlug,
  freeCatalogs,
} from '@/lib/intelligence/freeCatalogs';

import styles from './page.module.css';
import { listCatalogs, findCatalog } from '@/lib/intelligence/catalogLibrary';

type Props = { params: Promise<{ slug: string }> };
const baseUrl = 'https://www.sureimports.com';

export function generateStaticParams() {
  return freeCatalogs.map(({ slug }) => ({ slug }));
}

export const dynamicParams = true;
export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const catalog = await findCatalog(slug);
  const content = catalogSearchContent[slug] || (catalog ? {intro:catalog.description,inside:['Product photographs and model references','Specifications and available variants','USD and RMB prices where supplied'],choosing:'Choose the model, specification and quantity you need.'}:null);
  const sourcing = catalogSourcingContent[slug] || (catalog ? {heading:catalog.title,summary:catalog.description,buyingNote:'Send your selected model and quantity to Sure Imports for a confirmed quote.',checks:['Model or page number','Specifications and quantity','Delivery destination']}:null);
  if (!catalog || !content || !sourcing)
    return { title: 'Catalog not found | Sure Imports' };

  const url = `${baseUrl}/supplier-intelligence/catalogs/${slug}`;
  const title = `${sourcing.heading} | Free catalog`;
  const description = `${sourcing.summary.split('. ')[0]}.`;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: 'website',
      url,
      title: `${title} | Sure Imports`,
      description,
      images: [
        { url: catalog.coverImageUrl, alt: `${catalog.title} catalog cover` },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${title} | Sure Imports`,
      description,
      images: [catalog.coverImageUrl],
    },
  };
}

export default async function FreeCatalogPage({ params }: Props) {
  const { slug } = await params;
  const catalog = await findCatalog(slug);
  const content = catalogSearchContent[slug] || (catalog ? {intro:catalog.description,inside:['Product photographs and model references','Specifications and available variants','USD and RMB prices where supplied'],choosing:'Choose the model, specification and quantity you need.'}:null);
  const sourcing = catalogSourcingContent[slug] || (catalog ? {heading:catalog.title,summary:catalog.description,buyingNote:'Send your selected model and quantity to Sure Imports for a confirmed quote.',checks:['Model or page number','Specifications and quantity','Delivery destination']}:null);
  if (!catalog || !content || !sourcing) notFound();

  const url = `${baseUrl}/supplier-intelligence/catalogs/${slug}`;
  const pdfUrl = `/api/intelligence/free-catalogs/${slug}/download`;
  const hasListedPrices = newCatalogContent[slug]?.hasPrices ?? true;
  const priceCurrency = catalog.priceCurrencies || (slug === 'futura-premium-wigs' ? 'USD' : 'RMB');
  const freeCatalogs = await listCatalogs();
  const currentIndex = freeCatalogs.findIndex((item) => item.slug === slug);
  const related = [
    ...freeCatalogs.slice(currentIndex + 1),
    ...freeCatalogs.slice(0, currentIndex),
  ].slice(0, 3);
  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        '@id': `${url}#page`,
        url,
        name: sourcing.heading,
        description: sourcing.summary,
        image: catalog.coverImageUrl,
        mainEntity: { '@id': `${url}#document` },
      },
      {
        '@type': 'DigitalDocument',
        '@id': `${url}#document`,
        name: `${catalog.title} Catalog`,
        description: sourcing.summary,
        encodingFormat: 'application/pdf',
        thumbnailUrl: catalog.coverImageUrl,
        numberOfPages: catalog.pageCount,
        isAccessibleForFree: true,
        publisher: {
          '@type': 'Organization',
          name: 'Sure Imports',
          url: baseUrl,
        },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: 'Supplier reports and catalogs',
            item: `${baseUrl}/supplier-intelligence/reports`,
          },
          { '@type': 'ListItem', position: 2, name: catalog.title, item: url },
        ],
      },
    ],
  };

  return (
    <main className={styles.page}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(schema).replace(/</g, '\\u003c'),
        }}
      />
      <Navigation />
      <div className={styles.container}>
        <nav aria-label="Breadcrumb" className={styles.breadcrumb}>
          <Link href="/supplier-intelligence/reports#free-catalogs">
            <ArrowLeft aria-hidden="true" size={16} /> All free catalogs
          </Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">{catalog.title}</span>
        </nav>

        <article>
          <div className={styles.hero}>
            <div className={styles.coverPanel}>
              <div className={styles.cover}>
                <Image
                  unoptimized={catalog.coverImageUrl.startsWith('/api/')}
                  src={catalog.coverImageUrl}
                  alt={`${catalog.title} catalog cover`}
                  fill
                  priority
                  sizes="(max-width: 720px) 72vw, 380px"
                  className={styles.coverImage}
                />
              </div>
            </div>
            <div className={styles.heroContent}>
              <p className={styles.eyebrow}>Free product catalog</p>
              <h1>{sourcing.heading}</h1>
              <p className={styles.lead}>{sourcing.summary}</p>
              <dl className={styles.facts}>
                <div>
                  <dt>Format</dt>
                  <dd>{catalog.pageCount}-page PDF</dd>
                </div>
                <div>
                  <dt>File size</dt>
                  <dd>{catalog.fileSizeLabel}</dd>
                </div>
                <div>
                  <dt>Pricing</dt>
                  <dd>{hasListedPrices ? priceCurrency : 'Request a quote'}</dd>
                </div>
              </dl>
              <div className={styles.actions}>
                <a href={pdfUrl} className={styles.download}>
                  <ArrowDownToLine aria-hidden="true" size={18} /> Download free
                  catalog
                </a>
                <WhatsAppButton
                  waID="CUR7YKW3K3RBA1"
                  variant="inline"
                  triggerLabel="Ask about a product"
                  triggerClassName={styles.whatsApp}
                  message={`Hello Sure Imports, I found an item in the ${catalog.title} catalog. Please help me confirm its availability, minimum quantity and delivered quote.`}
                />
              </div>
              <p className={styles.disclaimer}>
                {hasListedPrices
                  ? 'Listed prices exclude shipping and clearing. Contact Sure Imports for a quote for your selected products and quantity.'
                  : 'This catalog presents products and specifications without listed prices. Contact Sure Imports for a quote for your selection.'}
              </p>
            </div>
          </div>

          <div className={styles.details}>
            <section aria-labelledby="inside-heading">
              <p className={styles.eyebrow}>What you will find</p>
              <h2 id="inside-heading">Inside the catalog</h2>
              <p className={styles.insideIntro}>{content.intro}</p>
              <ul className={styles.inside}>
                {content.inside.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </section>
            <section aria-labelledby="choose-heading" className={styles.choose}>
              <p className={styles.eyebrow}>Before you order</p>
              <h2 id="choose-heading">Choose the right listing</h2>
              <p>{content.choosing}</p>
              <p>
                Download the PDF, note the product name or page, and send it to
                us on WhatsApp. We will check the supplier details and give you
                a final quote.
              </p>
            </section>
          </div>

          <section
            className={styles.sourcing}
            aria-labelledby="sourcing-heading"
          >
            <div className={styles.sourcingIntro}>
              <p className={styles.eyebrow}>China sourcing guide</p>
              <h2 id="sourcing-heading">
                From a catalog listing to a confirmed order
              </h2>
              <p>{sourcing.buyingNote}</p>
              <p>
                This catalog is a shortlist, not a live stock list. Send us the
                product code or PDF page, your chosen specifications, quantity
                and delivery destination. We will check the supplier&apos;s
                current terms and give you a final quote before you pay.
              </p>
              <p>
                Planning a larger import? Explore our{' '}
                <Link href="/import-hub">China importing hub</Link> for buying,
                shipping and sourcing routes by destination.
              </p>
            </div>
            <div className={styles.checklist}>
              <h3>What to send for a useful quote</h3>
              <ol>
                {sourcing.checks.map((check) => (
                  <li key={check}>{check}</li>
                ))}
              </ol>
              <p>
                {hasListedPrices
                  ? `${priceCurrency} prices in the PDF exclude shipping and clearing. Your quote will detail the selected products, quantity and delivery costs.`
                  : 'Share the model or page references that interest you. Sure Imports will prepare a quote for your selected products or project requirements.'}
              </p>
            </div>
          </section>
        </article>

        <section className={styles.related} aria-labelledby="related-heading">
          <h2 id="related-heading">Explore more free catalogs</h2>
          <div>
            {related.map((item) => (
              <Link
                key={item.slug}
                href={`/supplier-intelligence/catalogs/${item.slug}`}
              >
                {item.title} <ArrowUpRight aria-hidden="true" size={16} />
              </Link>
            ))}
          </div>
        </section>
      </div>
      <Footer />
    </main>
  );
}
