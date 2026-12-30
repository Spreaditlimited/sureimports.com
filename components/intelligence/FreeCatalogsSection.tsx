'use client';

import { DisclosureSummary } from '@/components/ui/disclosure';
import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowDownToLine, ArrowUpRight } from 'lucide-react';

import WhatsAppButton from '@/components/WhatsAppButton';
import { type FreeCatalog } from '@/lib/intelligence/freeCatalogs';
import { catalogSourcingContent } from '@/lib/intelligence/catalogSourcingContent';

import { catalogSearchContent } from '@/lib/intelligence/catalogSearchContent';
import { filterCatalogs } from '@/lib/intelligence/filterCatalogs.mjs';

import styles from './FreeCatalogsSection.module.css';

export default function FreeCatalogsSection({
  query = '',
}: {
  query?: string;
}) {
  const [catalogs, setCatalogs] = useState<FreeCatalog[]>([]);
  const [loadError, setLoadError] = useState(false);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let active = true;
    fetch('/api/intelligence/free-catalogs', { cache: 'no-store' })
      .then((r) => {
        if (!r.ok) throw new Error();
        return r.json();
      })
      .then((rows) => {
        if (active) setCatalogs(rows);
      })
      .catch(() => {
        if (active) setLoadError(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);
  const filteredCatalogs: FreeCatalog[] = filterCatalogs(
    catalogs,
    query,
    catalogSearchContent,
    catalogSourcingContent,
  );
  const isSearching = query.trim().length > 0;
  const featuredCatalog = filteredCatalogs.find(
    (c) => c.slug === 'futura-premium-wigs',
  );
  const productCatalogs = filteredCatalogs.filter((c) => c !== featuredCatalog);

  const renderProductCatalog = (catalog: FreeCatalog) => (
    <article key={catalog.slug} className={styles.productCard}>
      <div className={styles.productCover}>
        <Image
          unoptimized={catalog.coverImageUrl.startsWith('/api/')}
          src={catalog.coverImageUrl}
          alt={`${catalog.title} catalog cover`}
          fill
          sizes="(max-width: 600px) 38vw, (max-width: 900px) 25vw, 180px"
          className={styles.productCoverImage}
        />
      </div>
      <div className={styles.productContent}>
        <p className={styles.productMeta}>
          Free catalog <span aria-hidden="true">·</span> {catalog.pageCount}{' '}
          pages
        </p>
        <h4>
          <Link href={`/supplier-intelligence/catalogs/${catalog.slug}`}>
            {catalogSourcingContent[catalog.slug]?.heading || catalog.title}
          </Link>
        </h4>
        <p>{catalog.description}</p>
        <div className={styles.productActions}>
          <a href={`/api/intelligence/free-catalogs/${catalog.slug}/download`}>
            Download PDF <ArrowDownToLine aria-hidden="true" size={15} />
          </a>
          <WhatsAppButton
            waID="CUR7YKW3K3RBA1"
            variant="inline"
            triggerLabel="Ask about products"
            triggerClassName={styles.productWhatsApp}
            message={`Hello Sure Imports, I found a product in the ${catalog.title} catalog. Please help me confirm availability and a delivered quote.`}
          />
        </div>
      </div>
    </article>
  );

  return (
    <section
      id="free-catalogs"
      aria-labelledby="free-catalogs-heading"
      className={styles.section}
    >
      <div className={styles.container}>
        <div className="mb-9 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-orange-600">
              {isSearching ? 'Search results' : 'Ready now'}
            </p>
            <h2
              id="free-catalogs-heading"
              className="mt-2 text-3xl font-semibold tracking-tight text-slate-950"
            >
              {isSearching
                ? `${filteredCatalogs.length} matching catalog${filteredCatalogs.length === 1 ? '' : 's'}`
                : 'Free product catalogs'}
            </h2>
          </div>
          {!loading && !loadError && (
            <p role="status" className="text-sm font-semibold text-slate-500">
              {isSearching ? filteredCatalogs.length : catalogs.length} catalogs
              available
            </p>
          )}
        </div>
        {!loading && !loadError && !filteredCatalogs.length && (
          <div className={styles.emptySearch}>
            <h3>
              {isSearching
                ? 'No matching catalogs'
                : 'New catalogs are on the way'}
            </h3>
            <p>
              {isSearching
                ? 'Try another product name or clear your search to browse all catalogs.'
                : 'Please check back soon.'}
            </p>
          </div>
        )}
        {loading && <p role="status">Loading catalogs…</p>}
        {loadError && (
          <p role="alert">
            Catalogs are temporarily unavailable. Please refresh to try again.
          </p>
        )}
        <div className={styles.catalogList}>
          {(featuredCatalog ? [featuredCatalog] : []).map((catalog, index) => (
            <article key={catalog.slug} className={styles.catalog}>
              <div className={styles.coverPanel}>
                <div className={styles.coverTopline}>
                  <span>Catalog {String(index + 1).padStart(2, '0')}</span>
                  <span>Sure Imports</span>
                </div>
                <div className={styles.coverFrame}>
                  <Image
                    unoptimized={catalog.coverImageUrl.startsWith('/api/')}
                    src={catalog.coverImageUrl}
                    alt={`${catalog.title} catalog cover featuring a long brown lace frontal wig`}
                    fill
                    sizes="(max-width: 767px) 72vw, (max-width: 1199px) 32vw, 330px"
                    className={styles.coverImage}
                  />
                </div>
                <p className={styles.coverCaption}>
                  Japanese Futura fibre <span aria-hidden="true">·</span> Lace
                  frontal wigs
                </p>
              </div>

              <div className={styles.content}>
                <div className={styles.catalogMeta}>
                  <span>Free to download</span>
                  <span>{catalog.pageCount}-page PDF</span>
                </div>
                <h3 className={styles.catalogTitle}>
                  <Link
                    href={`/supplier-intelligence/catalogs/${catalog.slug}`}
                  >
                    {catalogSourcingContent[catalog.slug]?.heading ||
                      catalog.title}
                  </Link>
                </h3>
                <p className={styles.description}>{catalog.description}</p>

                <dl className={styles.details}>
                  <div>
                    <dt>Styles</dt>
                    <dd>{catalog.styleCount} with JY codes</dd>
                  </div>
                  <div>
                    <dt>Lace options</dt>
                    <dd>13 × 4 or 13 × 6</dd>
                  </div>
                  <div>
                    <dt>Minimum order</dt>
                    <dd>1 piece</dd>
                  </div>
                </dl>

                <div className={styles.orderGuide}>
                  <p className={styles.guideTitle}>How it works</p>
                  <ol>
                    <li>
                      <span>01</span>
                      <p>Download the catalog and choose a JY style code.</p>
                    </li>
                    <li>
                      <span>02</span>
                      <p>
                        Share your colour, length and lace choice on WhatsApp.
                      </p>
                    </li>
                    <li>
                      <span>03</span>
                      <p>
                        We confirm availability and your final quote before
                        payment.
                      </p>
                    </li>
                  </ol>
                </div>

                <div className={styles.actions}>
                  <a
                    href={`/api/intelligence/free-catalogs/${catalog.slug}/download`}
                    className={styles.downloadButton}
                  >
                    <ArrowDownToLine aria-hidden="true" size={17} />
                    Download catalog
                  </a>
                  <WhatsAppButton
                    waID="CUR7YKW3K3RBA1"
                    variant="inline"
                    triggerLabel="Ask about a style"
                    triggerClassName={styles.whatsAppButton}
                    message={`Hello Sure Imports, I found a style in the ${catalog.title} catalog. Please help me confirm availability and a quote.`}
                  />
                </div>
                <p className={styles.priceNote}>
                  Prices in the PDF are USD product references. We confirm
                  availability, shipping and your final price before you order.
                </p>
              </div>
            </article>
          ))}
        </div>

        {productCatalogs.length > 0 && (
          <div className={styles.collection}>
            <div className={styles.collectionHeading}>
              <div>
                <p className={styles.eyebrow}>The product library</p>
                <h3>Explore by product.</h3>
              </div>
              <p>
                {productCatalogs.length} focused catalogs{' '}
                <span aria-hidden="true">·</span> Free PDFs
              </p>
            </div>
            <p className={styles.collectionIntro}>
              These focused China supplier catalogs show product specifications
              and RMB price references. Each catalog page explains what to check
              before sourcing its products. Tell us the exact variant and
              quantity; we will confirm availability, minimum order, delivery
              and your final price before payment.
            </p>
            <div className={styles.productGrid}>
              {(isSearching
                ? productCatalogs
                : productCatalogs.slice(0, 6)
              ).map(renderProductCatalog)}
            </div>
            {!isSearching && productCatalogs.length > 6 && (
              <details className={styles.moreCatalogs}>
                <DisclosureSummary>
                  View all {productCatalogs.length} product catalogs{' '}
                  <ArrowUpRight aria-hidden="true" size={16} />
                </DisclosureSummary>
                <div className={styles.productGrid}>
                  {productCatalogs.slice(6).map(renderProductCatalog)}
                </div>
              </details>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
