'use client';

import { useEffect, useRef, useState } from 'react';
import { Star } from 'lucide-react';
import styles from './register.module.css';

type GoogleRating = { rating: number; count: number };

export default function HostTrust({ since }: { since: string }) {
  const root = useRef<HTMLDListElement>(null);
  const [google, setGoogle] = useState<GoogleRating | null>(null);
  useEffect(() => {
    const controller = new AbortController();
    let started = false;
    const load = async () => {
      if (started) return;
      started = true;
      try {
        const response = await fetch('/api/google-reviews', {
          cache: 'no-store',
          signal: controller.signal,
        });
        if (!response.ok) return;
        const data = await response.json();
        if (
          typeof data.rating === 'number' &&
          Number.isFinite(data.rating) &&
          data.rating >= 1 &&
          data.rating <= 5 &&
          Number.isInteger(data.count) &&
          data.count > 0
        ) {
          setGoogle({ rating: data.rating, count: data.count });
        }
      } catch {
        // Never substitute an invented or stale score when Google is unavailable.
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
      { rootMargin: '150px' },
    );
    if (root.current) observer.observe(root.current);
    return () => {
      observer.disconnect();
      controller.abort();
    };
  }, []);

  return (
    <dl
      ref={root}
      className={styles.hostTrust}
      aria-label="Sure Imports at a glance"
    >
      {google && (
        <div>
          <dt>Google rating</dt>
          <dd>
            <Star size={15} fill="currentColor" aria-hidden="true" />{' '}
            {google.rating.toFixed(1)}
            <span className={styles.ratingScale}>/5</span>
          </dd>
          <dd className={styles.trustDetail}>
            {google.count.toLocaleString('en-GB')} Google reviews
          </dd>
        </div>
      )}
      <div>
        <dt>Registered accounts</dt>
        <dd>35,000+</dd>
        <dd className={styles.trustDetail}>On Sure Imports</dd>
      </div>
      <div>
        <dt>In business</dt>
        <dd>Since {since}</dd>
        <dd className={styles.trustDetail}>Buying & shipping from China</dd>
      </div>
    </dl>
  );
}
