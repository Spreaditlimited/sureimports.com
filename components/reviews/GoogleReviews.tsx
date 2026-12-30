'use client';

import { DisclosureSummary } from '@/components/ui/disclosure';
import { useEffect, useId, useRef, useState } from 'react';
import { useCommerceData } from '@/components/commerce/CommerceContent';
import {
  phonePurchaseReviews,
  phoneReviewsCopy,
  phoneReviewsDocument,
} from '@/lib/reviews/phone-reviews';
import styles from './GoogleReviews.module.css';

type Review = {
  id: string;
  rating: number;
  text: string;
  date: string;
  author: string;
  authorUrl?: string;
  avatar?: string;
  url?: string;
};
type Reviews = {
  name: string;
  rating: number;
  count: number;
  url?: string;
  reviews: Review[];
  attributions: { provider: string; providerUri?: string }[];
};
const listingUrl = 'https://www.google.com/maps?cid=12434003460925322644';
const httpsUrl = (value?: string) => {
  try {
    const url = new URL(value || '');
    return url.protocol === 'https:' ? url.href : undefined;
  } catch {
    return undefined;
  }
};

function ReviewText({ text }: { text: string }) {
  const [expanded, setExpanded] = useState(false);
  return (
    <details
      className={styles.quote}
      onToggle={(event) => setExpanded(event.currentTarget.open)}
    >
      <DisclosureSummary>
        <span>{text}</span>
        <span className={styles.readMore}>
          {expanded ? 'Show less' : 'Read review'}
        </span>
      </DisclosureSummary>
      <p>{text}</p>
    </details>
  );
}

export default function GoogleReviews({ focus }: { focus?: 'phones' } = {}) {
  const phoneOnly = focus === 'phones';
  const copy = useCommerceData(phoneReviewsDocument, phoneReviewsCopy);
  const headingId = useId();
  const root = useRef<HTMLElement>(null);
  const reviewGrid = useRef<HTMLDivElement>(null);
  const scrollReviews = (direction: number) => {
    const grid = reviewGrid.current;
    if (!grid) return;
    const card = grid.firstElementChild as HTMLElement | null;
    grid.scrollBy({
      left: direction * ((card?.offsetWidth || grid.clientWidth) + 16),
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
        ? 'auto'
        : 'smooth',
    });
  };
  const [data, setData] = useState<Reviews | null>(null);
  const [status, setStatus] = useState<
    'waiting' | 'loading' | 'ready' | 'unavailable'
  >('waiting');
  useEffect(() => {
    const controller = new AbortController();
    let started = false;
    const load = async () => {
      if (started) return;
      started = true;
      setStatus('loading');
      try {
        const response = await fetch('/api/google-reviews', {
          cache: 'no-store',
          signal: controller.signal,
        });
        if (!response.ok) throw new Error('Unavailable');
        const result: Reviews = await response.json();
        if (
          !Number.isFinite(result.rating) ||
          !Number.isFinite(result.count) ||
          !Array.isArray(result.reviews)
        )
          throw new Error('Invalid response');
        setData(result);
        setStatus('ready');
      } catch {
        if (!controller.signal.aborted) setStatus('unavailable');
      }
    };
    if (!('IntersectionObserver' in window)) {
      void load();
      return () => controller.abort();
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          observer.disconnect();
          void load();
        }
      },
      { rootMargin: phoneOnly ? '200px' : '0px' },
    );
    if (root.current) observer.observe(root.current);
    return () => {
      observer.disconnect();
      controller.abort();
    };
  }, [phoneOnly]);
  const reviews = data
    ? phoneOnly
      ? phonePurchaseReviews(data.reviews)
      : data.reviews.slice(0, 4)
    : [];
  return (
    <section
      ref={root}
      className={`${styles.section} ${phoneOnly ? styles.phones : ''}`}
      aria-labelledby={headingId}
      data-review-focus={focus}
    >
      <div className={styles.heading}>
        <div>
          <p className={styles.source} translate="no">
            Google Maps
          </p>
          <h2 id={headingId}>
            {phoneOnly ? copy.heading : 'More customer experiences'}
          </h2>
          {phoneOnly && (
            <p className={styles.description}>{copy.description}</p>
          )}
          {phoneOnly && data && (
            <p className={styles.ratingScope}>{copy.overallRatingLabel}</p>
          )}
          {data ? (
            <p className={styles.rating}>
              <strong>{data.rating.toFixed(1)} / 5</strong>
              <span aria-hidden="true">★</span>From{' '}
              {data.count.toLocaleString()} Google reviews
            </p>
          ) : (
            <p className={styles.notice} role="status">
              {status === 'unavailable'
                ? phoneOnly
                  ? copy.emptyMessage
                  : 'Read our customer reviews directly on Google.'
                : 'Loading customer reviews from Google…'}
            </p>
          )}
        </div>
        <a
          className={styles.allReviews}
          href={httpsUrl(data?.url) || listingUrl}
          target="_blank"
          rel="noopener noreferrer"
        >
          Read all reviews on Google <span aria-hidden="true">↗</span>
        </a>
      </div>
      {data && (
        <>
          {!phoneOnly && (
            <p className={styles.notice}>
              Showing up to four reviews in Google's relevance order. Review
              text is shown in its original language.
            </p>
          )}
          {phoneOnly && reviews.length === 0 && (
            <p className={styles.notice}>{copy.emptyMessage}</p>
          )}
          <div
            ref={reviewGrid}
            className={styles.grid}
            tabIndex={phoneOnly && reviews.length ? 0 : undefined}
            role={phoneOnly ? 'region' : undefined}
            aria-label={phoneOnly ? 'Phone customer reviews' : undefined}
          >
            {reviews.map((review) => (
              <article className={styles.card} key={review.id}>
                <div className={styles.author}>
                  {httpsUrl(review.avatar) && (
                    <img
                      src={httpsUrl(review.avatar)}
                      width={40}
                      height={40}
                      alt=""
                      loading="lazy"
                      referrerPolicy="no-referrer"
                    />
                  )}
                  <div>
                    <a
                      href={
                        httpsUrl(review.authorUrl) ||
                        httpsUrl(review.url) ||
                        listingUrl
                      }
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {review.author}
                    </a>
                    <p>{review.date}</p>
                  </div>
                </div>
                <p
                  className={styles.stars}
                  aria-label={`${review.rating} out of 5 stars`}
                >
                  {'★'.repeat(
                    Math.max(0, Math.min(5, Math.round(review.rating))),
                  )}
                  <span aria-hidden="true">
                    {'☆'.repeat(
                      5 - Math.max(0, Math.min(5, Math.round(review.rating))),
                    )}
                  </span>
                </p>
                {review.text && <ReviewText text={review.text} />}
                <a
                  className={styles.reviewLink}
                  href={httpsUrl(review.url) || listingUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  View on Google Maps ↗
                </a>
              </article>
            ))}
          </div>
          {phoneOnly && reviews.length > 1 && (
            <div className={styles.reviewControls}>
              <button
                type="button"
                aria-label="Previous review"
                onClick={() => scrollReviews(-1)}
              >
                <span aria-hidden="true">←</span>
              </button>
              <button
                type="button"
                aria-label="Next review"
                onClick={() => scrollReviews(1)}
              >
                <span aria-hidden="true">→</span>
              </button>
            </div>
          )}
          {data.attributions.map((item) => (
            <p key={item.provider} className={styles.notice}>
              <a href={httpsUrl(item.providerUri)}>{item.provider}</a>
            </p>
          ))}
        </>
      )}
      {phoneOnly && (status === 'waiting' || status === 'loading') && (
        <div className={styles.skeletons} aria-hidden="true">
          <span />
          <span />
          <span />
        </div>
      )}
      <p className={styles.terms}>
        Google reviews are provided through Google Maps.{' '}
        <a
          href="https://www.google.com/intl/en_us/help/terms_maps/"
          target="_blank"
          rel="noopener noreferrer"
        >
          Google Maps terms
        </a>{' '}
        ·{' '}
        <a
          href="https://policies.google.com/privacy"
          target="_blank"
          rel="noopener noreferrer"
        >
          Google Privacy Policy
        </a>
      </p>
    </section>
  );
}
