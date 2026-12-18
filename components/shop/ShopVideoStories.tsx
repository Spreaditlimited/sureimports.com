'use client';
import { useCommerceData } from '@/components/commerce/CommerceContent';
import {
  CommerceCopy,
  CommerceLiteral,
  CommerceLink,
  CommerceImage,
} from '@/components/commerce/CommerceContent';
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
  shopVideos as defaultShopVideos,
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
  const shopVideos = useCommerceData('retail.videos', defaultShopVideos);
  return (
    <div className={styles.teaserWrap}>
      <CommerceLink
        href="#shop-videos"
        className={styles.teaser}
        document="ui.components.shop.ShopVideoStories"
        native
      >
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
          <strong>
            <CommerceCopy
              document="ui.components.shop.ShopVideoStories"
              field="text_f0c38a71"
              fallback="Watch before you choose"
            />
          </strong>
          <span>
            <CommerceCopy
              document="ui.components.shop.ShopVideoStories"
              field="text_d1eb95df"
              fallback="Product demos & customer stories"
            />
          </span>
        </span>
        <span className={styles.teaserAction}>
          <CommerceCopy
            document="ui.components.shop.ShopVideoStories"
            field="text_f2485d3a"
            fallback="Watch the videos {s0}"
            slots={{
              s0: <ArrowDownRight size={17} aria-hidden="true" />,
            }}
          />
        </span>
      </CommerceLink>
    </div>
  );
}
export default function ShopVideoStories() {
  const shopVideos = useCommerceData('retail.videos', defaultShopVideos);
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
            <p className={styles.eyebrow}>
              <CommerceCopy
                document="ui.components.shop.ShopVideoStories"
                field="text_b6b55eaa"
                fallback="From the Sure Imports channel"
              />
            </p>
            <h2 id="shop-videos-title">
              <CommerceCopy
                document="ui.components.shop.ShopVideoStories"
                field="text_f0c38a71"
                fallback="Watch before you choose"
              />
            </h2>
            <p>
              <CommerceCopy
                document="ui.components.shop.ShopVideoStories"
                field="text_1fe668c5"
                fallback="Take a closer look at the devices, then hear from customers who ordered with Sure Imports."
              />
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
                {
                  <CommerceLiteral
                    document="ui.components.shop.ShopVideoStories"
                    value={item.label}
                  />
                }
                <span>
                  {item.value === 'all'
                    ? shopVideos.length
                    : shopVideos.filter((video) => video.kind === item.value)
                        .length}
                </span>
              </button>
            ))}
          </div>
          <p className={styles.smallNote}>
            <CommerceCopy
              document="ui.components.shop.ShopVideoStories"
              field="text_f8b61f7c"
              fallback="Tap a video to watch"
            />
          </p>
        </div>
        <p className={styles.srOnly} role="status">
          <CommerceCopy
            document="ui.components.shop.ShopVideoStories"
            field="text_2d0d3dc3"
            fallback="Showing {s0} {s1}."
            slots={{
              s0: visible.length,
              s1:
                filter === 'all'
                  ? 'videos'
                  : filter === 'demo'
                    ? 'product demos'
                    : 'customer stories',
            }}
          />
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
                    {
                      <CommerceLiteral
                        document="ui.components.shop.ShopVideoStories"
                        value={video.label}
                      />
                    }
                    <ArrowUpRight size={16} aria-hidden="true" />
                  </span>
                </span>
                <span className={styles.cardTitle}>
                  {
                    <CommerceLiteral
                      document="ui.components.shop.ShopVideoStories"
                      value={video.title}
                    />
                  }
                </span>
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
          <CommerceCopy
            document="ui.components.shop.ShopVideoStories"
            field="text_b20cc561"
            fallback="Explore the current listings for today’s prices, specifications and availability."
          />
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
                {
                  <CommerceLiteral
                    document="ui.components.shop.ShopVideoStories"
                    value={active.label}
                  />
                }{' '}
                <span>
                  <CommerceCopy
                    document="ui.components.shop.ShopVideoStories"
                    field="text_d56143c8"
                    fallback="· {s0} of {s1}"
                    slots={{
                      s0: activeIndex + 1,
                      s1: visible.length,
                    }}
                  />
                </span>
              </p>
              <DialogTitle>
                {
                  <CommerceLiteral
                    document="ui.components.shop.ShopVideoStories"
                    value={active.title}
                  />
                }
              </DialogTitle>
              <DialogDescription className={styles.srOnly}>
                {
                  <CommerceLiteral
                    document="ui.components.shop.ShopVideoStories"
                    value={active.description}
                  />
                }{' '}
                Use the previous and next buttons to watch another video, or
                close the player to return to the shop.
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
                <p className={styles.detailsLabel}>
                  <CommerceCopy
                    document="ui.components.shop.ShopVideoStories"
                    field="text_cf45f0bd"
                    fallback="In this video"
                  />
                </p>
                <p className={styles.description}>
                  {
                    <CommerceLiteral
                      document="ui.components.shop.ShopVideoStories"
                      value={active.description}
                    />
                  }
                </p>
                <Link href={active.shopHref} className={styles.shopLink}>
                  {
                    <CommerceLiteral
                      document="ui.components.shop.ShopVideoStories"
                      value={active.shopLabel}
                    />
                  }
                  <ArrowUpRight size={16} aria-hidden="true" />
                </Link>
                <p className={styles.queueLabel}>
                  <CommerceCopy
                    document="ui.components.shop.ShopVideoStories"
                    field="text_88bc8195"
                    fallback="Keep watching"
                  />
                </p>
                <ul className={styles.queue}>
                  {visible.map((video, index) => (
                    <li key={video.id}>
                      <button
                        type="button"
                        aria-pressed={active.id === video.id}
                        onClick={() => setActiveId(video.id)}
                      >
                        <span>{String(index + 1).padStart(2, '0')}</span>
                        {
                          <CommerceLiteral
                            document="ui.components.shop.ShopVideoStories"
                            value={video.title}
                          />
                        }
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
                <CommerceCopy
                  document="ui.components.shop.ShopVideoStories"
                  field="text_eabf820d"
                  fallback="Watch on YouTube{s0}"
                  slots={{
                    s0: <ArrowUpRight size={14} aria-hidden="true" />,
                  }}
                />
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
                  <CommerceCopy
                    document="ui.components.shop.ShopVideoStories"
                    field="text_accabc9f"
                    fallback="{s0} / {s1}"
                    slots={{
                      s0: activeIndex + 1,
                      s1: visible.length,
                    }}
                  />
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
