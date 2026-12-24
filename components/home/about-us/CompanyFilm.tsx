'use client';
import { useState } from 'react';
import { Play, Package } from 'lucide-react';
import styles from './AboutCompany.module.css';

export default function CompanyFilm({
  youtubeId,
  title,
}: {
  youtubeId: string | null;
  title: string;
}) {
  const [playing, setPlaying] = useState(false);
  const ready = Boolean(youtubeId && /^[A-Za-z0-9_-]{11}$/.test(youtubeId));
  return (
    <div className={styles.filmFrame} data-ready={ready}>
      {ready && playing ? (
        <iframe
          width="1920"
          height="1080"
          src={`https://www.youtube-nocookie.com/embed/${youtubeId}?autoplay=1&rel=0&playsinline=1`}
          title={title}
          allow="autoplay; encrypted-media; picture-in-picture; web-share"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
        />
      ) : (
        <div className={styles.filmPoster}>
          <div className={styles.filmTop}>
            <span>SURE IMPORTS</span>
            <span>OUR STORY</span>
          </div>
          <div className={styles.filmComposition} aria-hidden="true">
            <span>CHINA</span>
            <div className={styles.filmParcel}>
              <Package strokeWidth={1} />
            </div>
            <span>YOUR NEXT STEP</span>
          </div>
          <p className={styles.filmTitle}>
            The people behind
            <br />
            your next order.
          </p>
          <p className={styles.filmSub}>Sourced and shipped from China.</p>
          {ready ? (
            <button
              className={styles.filmPlay}
              type="button"
              onClick={() => setPlaying(true)}
              aria-label={`Play ${title}`}
            >
              <Play size={18} aria-hidden="true" />
              Watch our story
            </button>
          ) : (
            <p className={styles.filmPending}>
              Our company film is in production.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
