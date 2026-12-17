'use client';

import { useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowDownRight,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Play,
} from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  shopVideos,
  shopVideoPoster,
  type ShopVideoKind,
} from '@/lib/shop/videos';
import styles from './ShopVideoStories.module.css';

const filters = [
  { value: 'all', label: 'All videos' },
  { value: 'demo', label: 'Product demos' },
  { value: 'story', label: 'Customer stories' },
] as const;

export function ShopVideoTeaser() {
  return (
    <div className={styles.teaserWrap}>
      <a href="#shop-videos" className={styles.teaser}>
        <span className={styles.teaserPosters} aria-hidden="true">
          {shopVideos.slice(0, 3).map((video) => (
            <Image
              key={video.id}
              src={shopVideoPoster(video.id)}
              width={36}
              height={50}
              alt=""
              sizes="36px"
            />
          ))}
          <span className={styles.teaserPlay}>
            <Play size={11} fill="currentColor" />
          </span>
        </span>
        <span className={styles.teaserCopy}>
          <strong>Watch before you choose</strong>
          <span>Product demos &amp; customer stories</span>
        </span>
        <span className={styles.teaserAction}>
          Watch the videos <ArrowDownRight size={17} aria-hidden="true" />
        </span>
      </a>
    </div>
  );
}

export default function ShopVideoStories() {
  const [filter, setFilter] = useState<'all' | ShopVideoKind>('all');
  const [activeId, setActiveId] = useState<string | null>(null);
  const lastTrigger = useRef<HTMLButtonElement | null>(null);
  const rail = useRef<HTMLUListElement | null>(null);
  const visible = shopVideos.filter(
    (video) => filter === 'all' || video.kind === filter,
  );
  const activeIndex = visible.findIndex((video) => video.id === activeId);
  const active = visible[activeIndex];

  function moveRail(direction: number) {
    const list = rail.current;
    if (!list) return;
    const card = list.firstElementChild;
    const step = card ? card.getBoundingClientRect().width + 18 : 260;
    list.scrollBy({
      left: direction * step,
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
        ? 'auto'
        : 'smooth',
    });
  }

  return (
    <Dialog
      open={Boolean(active)}
      onOpenChange={(open) => {
        if (!open) setActiveId(null);
      }}
    >
      <section
        id="shop-videos"
        aria-labelledby="shop-videos-title"
        className={styles.section}
      >
        <div className={styles.headingRow}>
          <header className={styles.heading}>
            <p className={styles.eyebrow}>From the Sure Imports channel</p>
            <h2 id="shop-videos-title">Watch before you choose</h2>
            <p>
              Take a closer look at the devices, then hear from customers who
              ordered with Sure Imports.
            </p>
          </header>
          <div className={styles.railControls}>
            <button
              type="button"
              onClick={() => moveRail(-1)}
              aria-label="Scroll to previous videos"
            >
              <ArrowLeft size={19} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => moveRail(1)}
              aria-label="Scroll to next videos"
            >
              <ArrowRight size={19} aria-hidden="true" />
            </button>
          </div>
        </div>
        <div className={styles.filterRow}>
          <div
            className={styles.filters}
            role="group"
            aria-label="Filter shop videos"
          >
            {filters.map((item) => (
              <button
                key={item.value}
                type="button"
                aria-pressed={filter === item.value}
                onClick={() => {
                  setFilter(item.value);
                  rail.current?.scrollTo({ left: 0, behavior: 'auto' });
                }}
              >
                {item.label}
                <span>
                  {item.value === 'all'
                    ? shopVideos.length
                    : shopVideos.filter((video) => video.kind === item.value)
                        .length}
                </span>
              </button>
            ))}
          </div>
          <p className={styles.smallNote}>Tap a video to watch</p>
        </div>
        <p className={styles.srOnly} role="status">
          Showing {visible.length}{' '}
          {filter === 'all'
            ? 'videos'
            : filter === 'demo'
              ? 'product demos'
              : 'customer stories'}
          .
        </p>
        <ul
          ref={rail}
          className={styles.rail}
          aria-label="Product demos and customer testimonials"
        >
          {visible.map((video, index) => (
            <li key={video.id} className={styles.card}>
              <button
                type="button"
                className={styles.videoButton}
                aria-label={`Play video: ${video.title}`}
                onClick={(event) => {
                  lastTrigger.current = event.currentTarget;
                  setActiveId(video.id);
                }}
              >
                <span className={styles.poster}>
                  <Image
                    src={shopVideoPoster(video.id)}
                    alt=""
                    fill
                    sizes="(max-width: 640px) 70vw, (max-width: 1199px) 30vw, 260px"
                    className={styles.posterImage}
                  />
                  <span className={styles.posterShade} />
                  <span className={styles.number}>
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <span className={styles.play}>
                    <Play size={22} fill="currentColor" aria-hidden="true" />
                  </span>
                  <span className={styles.posterLabel}>
                    {video.label}
                    <ArrowUpRight size={16} aria-hidden="true" />
                  </span>
                </span>
                <span className={styles.cardTitle}>{video.title}</span>
                <span className={styles.cardCaption}>
                  {video.kind === 'story'
                    ? 'Hear the experience'
                    : 'See the demo'}
                  <ArrowRight size={15} aria-hidden="true" />
                </span>
              </button>
            </li>
          ))}
        </ul>
        <p className={styles.footnote}>
          Explore the current listings for today’s prices, specifications and
          availability.
        </p>
      </section>

      <DialogContent
        className={styles.playerDialog}
        onCloseAutoFocus={(event) => {
          event.preventDefault();
          lastTrigger.current?.focus();
        }}
      >
        {active && (
          <>
            <header className={styles.playerHeader}>
              <p className={styles.eyebrow}>
                {active.label}{' '}
                <span>
                  · {activeIndex + 1} of {visible.length}
                </span>
              </p>
              <DialogTitle>{active.title}</DialogTitle>
              <DialogDescription className={styles.srOnly}>
                {active.description} Use the previous and next buttons to watch
                another video, or close the player to return to the shop.
              </DialogDescription>
            </header>
            <div className={styles.playerBody}>
              <div className={styles.playerStage}>
                <div className={styles.playerScreen}>
                  <iframe
                    key={active.id}
                    src={`https://www.youtube-nocookie.com/embed/${active.id}?autoplay=1&rel=0&playsinline=1`}
                    title={active.sourceTitle}
                    allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; web-share"
                    referrerPolicy="strict-origin-when-cross-origin"
                    allowFullScreen
                  />
                </div>
              </div>
              <aside className={styles.playerDetails}>
                <p className={styles.detailsLabel}>In this video</p>
                <p className={styles.description}>{active.description}</p>
                <Link href={active.shopHref} className={styles.shopLink}>
                  {active.shopLabel}
                  <ArrowUpRight size={16} aria-hidden="true" />
                </Link>
                <p className={styles.queueLabel}>Keep watching</p>
                <ul className={styles.queue}>
                  {visible.map((video, index) => (
                    <li key={video.id}>
                      <button
                        type="button"
                        aria-pressed={active.id === video.id}
                        onClick={() => setActiveId(video.id)}
                      >
                        <span>{String(index + 1).padStart(2, '0')}</span>
                        {video.title}
                        {active.id === video.id && (
                          <Play
                            size={12}
                            fill="currentColor"
                            aria-hidden="true"
                          />
                        )}
                      </button>
                    </li>
                  ))}
                </ul>
              </aside>
            </div>
            <footer className={styles.playerFooter}>
              <a
                href={`https://www.youtube.com/shorts/${active.id}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                Watch on YouTube
                <ArrowUpRight size={14} aria-hidden="true" />
              </a>
              <div className={styles.playerControls}>
                <button
                  type="button"
                  aria-label="Play previous video"
                  disabled={activeIndex <= 0}
                  onClick={() => setActiveId(visible[activeIndex - 1].id)}
                >
                  <ArrowLeft size={18} aria-hidden="true" />
                </button>
                <span aria-live="polite">
                  {activeIndex + 1} / {visible.length}
                </span>
                <button
                  type="button"
                  aria-label="Play next video"
                  disabled={activeIndex >= visible.length - 1}
                  onClick={() => setActiveId(visible[activeIndex + 1].id)}
                >
                  <ArrowRight size={18} aria-hidden="true" />
                </button>
              </div>
            </footer>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
