'use client';

import { DisclosureSummary } from '@/components/ui/disclosure';
import { createContext, useContext, useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import styles from './AboutCompany.module.css';

type Review = {
  id: string;
  text: string;
  author: string;
  authorUrl?: string;
  rating: number;
  url?: string;
  date?: string;
};
type Reviews = {
  reviews: Review[];
  attributions?: { provider: string; providerUri?: string }[];
};
const Context = createContext<Reviews | null>(null);
const maps = 'https://www.google.com/maps?cid=12434003460925322644';
function safeUrl(value?: string) {
  try {
    const u = new URL(value || '');
    return u.protocol === 'https:' ? u.href : maps;
  } catch {
    return maps;
  }
}

/** One request shared by the quotes in this story; no saved review copies. */
export function StoryReviews({ children }: { children: ReactNode }) {
  const [data, setData] = useState<Reviews | null>(null);
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const abort = new AbortController();
    const load = async () => {
      try {
        const response = await fetch('/api/google-reviews', {
          signal: abort.signal,
          cache: 'no-store',
        });
        if (!response.ok) return;
        const body = await response.json();
        if (Array.isArray(body.reviews)) setData(body);
      } catch {
        /* The story remains readable when Google is unavailable. */
      }
    };
    // Begin when the reader reaches the first quotation, rather than on page load.
    const target = root.current?.querySelector('[data-story-review]');
    if (!target || !('IntersectionObserver' in window)) {
      void load();
      return () => abort.abort();
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          observer.disconnect();
          void load();
        }
      },
      { rootMargin: '200px' },
    );
    observer.observe(target);
    return () => {
      observer.disconnect();
      abort.abort();
    };
  }, []);
  return (
    <Context.Provider value={data}>
      <div ref={root}>{children}</div>
    </Context.Provider>
  );
}

export function StoryReview({ topic }: { topic: 'sourcing' | 'gadgets' }) {
  const data = useContext(Context);
  const review = data?.reviews.find(
    (r) =>
      typeof r.text === 'string' &&
      (topic === 'sourcing'
        ? /importation|consolidation|supplier/i
        : /laptop/i
      ).test(r.text),
  );
  const excerpt =
    review?.text.split(/\n\s*\n/)[
      topic === 'gadgets' && review.text.startsWith('5/5 Stars') ? 1 : 0
    ] || review?.text;
  return (
    <aside
      className={styles.storyReview}
      data-story-review
      aria-label="Customer experience on Google"
    >
      <p className={styles.reviewSource}>Google Maps · Customer experience</p>
      {review ? (
        <>
          <blockquote>{excerpt}</blockquote>
          <div className={styles.reviewByline}>
            <a
              href={safeUrl(review.authorUrl || review.url)}
              target="_blank"
              rel="noopener noreferrer"
            >
              {review.author}
            </a>
            <span aria-label={`${review.rating} out of 5 stars`}>
              {'★'.repeat(Math.max(0, Math.min(5, Math.round(review.rating))))}
            </span>
          </div>
          {review.date && <p className={styles.reviewDate}>{review.date}</p>}
          {excerpt !== review.text && (
            <details>
              <DisclosureSummary>Read the full review</DisclosureSummary>
              <p className={styles.fullReview}>{review.text}</p>
            </details>
          )}
          <a
            href={safeUrl(review.url)}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.reviewLink}
          >
            Read on Google Maps ↗
          </a>
          {data?.attributions?.map((a) => (
            <p key={a.provider} className={styles.reviewDate}>
              <a href={safeUrl(a.providerUri)}>{a.provider}</a>
            </p>
          ))}
        </>
      ) : (
        <p>
          Read our customers’ experiences{' '}
          <a href={maps} target="_blank" rel="noopener noreferrer">
            on Google Maps ↗
          </a>
        </p>
      )}
    </aside>
  );
}
