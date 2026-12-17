import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowRight,
  ArrowUpRight,
  Boxes,
  ClipboardCheck,
  Palette,
} from 'lucide-react';
import type { WholesaleOffer } from '@/lib/shop/wholesale/catalogue';
import { CARTON_SIZE } from '@/lib/shop/wholesale/carton';
import {
  selectFeaturedWholesaleOffers,
  wholesaleMemoryLabel,
  wholesaleNaira,
} from '@/lib/shop/wholesale/storefront';
import WholesaleOfferCard from './WholesaleOfferCard';
import styles from './WholesaleStorefront.module.css';

const brands = [
  { name: 'Redmi', description: 'Explore the A and Note ranges.' },
  { name: 'POCO', description: 'Compare C, X and F series offers.' },
  { name: 'Xiaomi', description: 'Discover the MIX Flip offer.' },
];

export default function WholesaleStorefront({
  offers,
}: {
  offers: WholesaleOffer[];
}) {
  const featured = selectFeaturedWholesaleOffers(offers);
  const spotlight =
    featured.find((offer) => offer.offerId === 'LT-52') || featured[0];
  return (
    <div className={styles.container}>
      <section className={styles.hero} aria-labelledby="wholesale-title">
        <div className={styles.heroCopy}>
          <p className={styles.eyebrow}>For Nigerian phone resellers</p>
          <h1 id="wholesale-title">
            Wholesale phones.
            <br />
            <span>Your choice of mix.</span>
          </h1>
          <p className={styles.heroDescription}>
            Import Redmi, POCO and Xiaomi phones from China. Choose{' '}
            {CARTON_SIZE} phones across models, memory options and colours, then
            confirm your quote before payment.
          </p>
          <div className={styles.heroActions}>
            <Link
              href="/shop/wholesale/build-carton"
              className={styles.primary}
            >
              Build a mixed carton <ArrowRight size={18} aria-hidden="true" />
            </Link>
            <a href="#wholesale-offers" className={styles.textAction}>
              Explore all offers
            </a>
          </div>
          <p className={styles.heroNote}>
            Supplier availability and delivery confirmed by quote.
          </p>
        </div>
        {spotlight ? (
          <Link
            href={`/shop/wholesale/${spotlight.modelSlug}?offer=${spotlight.offerId}`}
            className={styles.spotlight}
            aria-label={`Explore ${spotlight.model}, ${spotlight.ramStorage}, wholesale offer ${spotlight.offerId}`}
          >
            <span className={styles.spotlightLabel}>
              In the spotlight · {CARTON_SIZE} phones{' '}
              <ArrowUpRight size={17} aria-hidden="true" />
            </span>
            <div className={styles.spotlightImage}>
              <Image
                src={spotlight.image!}
                alt={`${spotlight.model} manufacturer product image`}
                fill
                priority
                sizes="(max-width: 639px) 80vw, 500px"
                className={styles.containImage}
              />
            </div>
            <div className={styles.spotlightInfo}>
              <div>
                <strong>{spotlight.model}</strong>
                <span>{wholesaleMemoryLabel(spotlight.ramStorage)}</span>
              </div>
              <div className={styles.spotlightPrice}>
                <span>Indicative carton price</span>
                <strong>
                  {spotlight.cartonNgn === null
                    ? 'Request a quote'
                    : wholesaleNaira(spotlight.cartonNgn)}
                </strong>
              </div>
            </div>
          </Link>
        ) : (
          <div className={styles.heroFallback}>
            <Boxes size={72} strokeWidth={1} aria-hidden="true" />
            <p>Your next stock order starts here.</p>
          </div>
        )}
      </section>
      <ul
        className={styles.assurances}
        aria-label="Wholesale ordering essentials"
      >
        <li>
          <Boxes size={19} aria-hidden="true" />
          {CARTON_SIZE} phones per carton
        </li>
        <li>
          <Palette size={19} aria-hidden="true" />
          Mix models, memory &amp; colours
        </li>
        <li>
          <ClipboardCheck size={19} aria-hidden="true" />
          Confirm the final quote before payment
        </li>
      </ul>
      <section
        className={styles.collections}
        aria-labelledby="wholesale-brands-title"
      >
        <div className={styles.sectionHeading}>
          <h2 id="wholesale-brands-title">Shop by brand</h2>
          <span>Find the range for your customers.</span>
        </div>
        <div className={styles.brandGrid}>
          {brands.map((brand) => {
            const image = offers.find(
              (offer) =>
                offer.brand === brand.name &&
                offer.image &&
                offer.availability !== 'UNAVAILABLE' &&
                !offer.variantConfirmationRequired,
            )?.image;
            return (
              <Link
                key={brand.name}
                href={`/shop/wholesale?brand=${brand.name}#wholesale-offers`}
                className={styles.brandCard}
              >
                <div>
                  <h3>{brand.name}</h3>
                  <p>{brand.description}</p>
                  <span>
                    Explore offers <ArrowRight size={16} aria-hidden="true" />
                  </span>
                </div>
                <div className={styles.brandImage} aria-hidden="true">
                  {image && (
                    <Image
                      src={image}
                      alt=""
                      fill
                      sizes="150px"
                      className={styles.containImage}
                    />
                  )}
                </div>
              </Link>
            );
          })}
        </div>
      </section>
      {featured.length > 0 && (
        <section
          className={styles.featured}
          aria-labelledby="featured-cartons-title"
        >
          <div className={styles.sectionHeading}>
            <div>
              <p className={styles.eyebrow}>A place to start</p>
              <h2 id="featured-cartons-title">Featured carton offers</h2>
              <p className={styles.sectionDescription}>
                A selection from the range. Each shown carton price is for{' '}
                {CARTON_SIZE} of one exact offer.
              </p>
            </div>
            <a href="#wholesale-offers">
              View all offers <ArrowRight size={17} aria-hidden="true" />
            </a>
          </div>
          <div className={styles.offerGrid}>
            {featured.map((offer) => (
              <WholesaleOfferCard key={offer.offerId} offer={offer} />
            ))}
          </div>
        </section>
      )}
      <section
        className={styles.mixBanner}
        aria-labelledby="mixed-carton-title"
      >
        <div>
          <p className={styles.eyebrow}>Build around your customers</p>
          <h2 id="mixed-carton-title">One carton. More than one model.</h2>
          <p>
            Choose your offers, allocate quantities and request your preferred
            colours. Reach {CARTON_SIZE} phones, then send your mix for a stock
            check and itemised quote. Delivery is confirmed separately.
          </p>
        </div>
        <Link href="/shop/wholesale/build-carton" className={styles.primary}>
          Choose your mix <ArrowRight size={17} aria-hidden="true" />
        </Link>
      </section>
    </div>
  );
}
