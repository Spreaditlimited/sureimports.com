import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowRight,
  ArrowUpRight,
  ClipboardCheck,
  Ship,
  Wallet,
} from 'lucide-react';
import type { PublicVehicle } from '@/lib/vehicles/data';
import {
  selectFeaturedVehicles,
  vehicleCollections,
  collectionVehicle,
  vehicleCardSummary,
} from '@/lib/vehicles/merchandising';
import { naira } from '@/lib/vehicles/policy';
import VehicleCard from './VehicleCard';
import styles from './VehicleStorefront.module.css';

export default function VehicleStorefront({
  models,
}: {
  models: PublicVehicle[];
}) {
  const featured = selectFeaturedVehicles(models);
  const spotlight =
    featured.find((model) => model.slug === 'byd-yuan-plus') || featured[0];
  const summary = spotlight ? vehicleCardSummary(spotlight.variants) : null;
  return (
    <div className={styles.storefront}>
      <section className={styles.hero} aria-labelledby="cars-storefront-title">
        <div className={styles.heroCopy}>
          <p className={styles.eyebrow}>The Sure Imports vehicle shop</p>
          <h1 id="cars-storefront-title">
            Import electric cars <span>from China.</span>
          </h1>
          <p className={styles.heroDescription}>
            Explore cars, SUVs, vans and cargo vehicles for life and business in
            Nigeria. Compare configurations and estimated landed prices, then
            request your confirmed quote.
          </p>
          <div className={styles.heroActions}>
            <a href="#range" className={styles.primary}>
              Explore vehicles <ArrowRight size={18} aria-hidden="true" />
            </a>
            <a href="#vehicle-how" className={styles.secondary}>
              How importing works
            </a>
          </div>
          <p className={styles.heroNote}>
            Sourced on order · Arrival in Lagos · Quote before payment
          </p>
        </div>
        {spotlight ? (
          <Link
            href={`/cars/models/${spotlight.slug}`}
            className={styles.spotlight}
            aria-label={`Explore ${spotlight.name}`}
          >
            <span className={styles.spotlightLabel}>
              In the spotlight <ArrowUpRight size={17} aria-hidden="true" />
            </span>
            <div className={styles.spotlightImage}>
              <Image
                src={spotlight.images[0]}
                alt={spotlight.name}
                fill
                priority
                sizes="(max-width: 639px) 90vw, 650px"
              />
            </div>
            <div className={styles.spotlightInfo}>
              <span>
                {spotlight.category} · {spotlight.powertrain}
              </span>
              <strong>{spotlight.name}</strong>
              <p>
                {summary?.minimum == null
                  ? 'Request a quotation'
                  : summary.indicative
                    ? 'Indicative landed price range'
                    : 'Estimated landed price from'}
              </p>
              <b>
                {summary?.minimum == null
                  ? 'Confirm your configuration and quote'
                  : summary.indicative && summary.maximum !== null
                    ? `${naira(summary.minimum)} – ${naira(summary.maximum)}`
                    : naira(summary.minimum)}
              </b>
            </div>
          </Link>
        ) : (
          <div className={styles.heroFallback}>
            <Ship size={70} strokeWidth={1} aria-hidden="true" />
            <p>Explore vehicles sourced on order.</p>
          </div>
        )}
      </section>
      <ul
        className={styles.assurances}
        aria-label="Planning your vehicle import"
      >
        <li>
          <Wallet size={19} aria-hidden="true" />
          Estimated landed prices in Naira
        </li>
        <li>
          <Ship size={19} aria-hidden="true" />
          Shipping &amp; clearing to Lagos in landed estimates
        </li>
        <li>
          <ClipboardCheck size={19} aria-hidden="true" />
          Confirm configuration before payment
        </li>
      </ul>
      <section
        className={styles.collections}
        aria-labelledby="vehicle-collections-title"
      >
        <div className={styles.sectionHeading}>
          <h2 id="vehicle-collections-title">
            Find a vehicle for your everyday.
          </h2>
          <span>For life. For work. For your next move.</span>
        </div>
        <div className={styles.collectionGrid}>
          {vehicleCollections.map((collection) => {
            const vehicle = collectionVehicle(
              models,
              collection.use,
              collection.representative,
            );
            if (!vehicle) return null;
            return (
              <Link
                key={collection.use}
                href={`/cars?use=${collection.use}#range`}
                className={styles.collection}
              >
                <div className={styles.collectionImage}>
                  <Image
                    src={vehicle.images[0]}
                    alt=""
                    fill
                    sizes="(max-width: 639px) 45vw, 300px"
                  />
                </div>
                <div className={styles.collectionCopy}>
                  <h3>{collection.title}</h3>
                  <p>{collection.description}</p>
                  <span>
                    Explore <ArrowRight size={15} aria-hidden="true" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>
      {featured.length > 0 && (
        <section
          className={styles.featured}
          aria-labelledby="featured-vehicles-title"
        >
          <div className={styles.sectionHeading}>
            <div>
              <p className={styles.eyebrow}>A place to start</p>
              <h2 id="featured-vehicles-title">Featured vehicles</h2>
              <p className={styles.sectionDescription}>
                A selection across our car and commercial vehicle range.
              </p>
            </div>
            <a href="#range">
              View all vehicles <ArrowRight size={17} aria-hidden="true" />
            </a>
          </div>
          <div className={styles.featuredGrid}>
            {featured.map((model) => (
              <VehicleCard key={model.slug} model={model} />
            ))}
          </div>
          <p className={styles.footnote}>
            Prices are estimates, not final quotations. Images illustrate the
            model; your quotation confirms the exact supplied configuration.
            *Range is supplier stated.
          </p>
        </section>
      )}
    </div>
  );
}
