'use client';
import { useState, type ReactNode } from 'react';
import styles from './faqs.module.css';

export default function RateTicker({ children }: { children: ReactNode }) {
  const [paused, setPaused] = useState(false);
  return (
    <div
      data-paused={paused ? 'true' : undefined}
      className={styles.tickerPlayer}
    >
      <div
        className={styles.tickerViewport}
        tabIndex={0}
        role="region"
        aria-label="Current rates. Automatically scrolling on mobile; use Pause to stop."
      >
        <div className={styles.tickerTrack}>
          <div className={styles.tickerGroup}>{children}</div>
          <div
            className={`${styles.tickerGroup} ${styles.tickerDuplicate}`}
            aria-hidden="true"
          >
            {children}
          </div>
        </div>
      </div>
      <div className={styles.tickerMotionControl}>
        <button
          type="button"
          onClick={() => setPaused((value) => !value)}
          aria-pressed={paused}
          aria-label={paused ? 'Resume rate ticker' : 'Pause rate ticker'}
        >
          {paused ? 'Resume' : 'Pause'}{' '}
          <span aria-hidden="true">{paused ? '▷' : 'Ⅱ'}</span>
        </button>
      </div>
    </div>
  );
}
