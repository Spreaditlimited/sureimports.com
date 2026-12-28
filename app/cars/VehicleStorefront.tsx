import TrustedOrganizations from '@/app/(home)/components/TrustedOrganizations';
import { commerceData } from '@/lib/commerce-content/server';
import {
  CommerceCopy,
  CommerceLiteral,
  CommerceLink,
  CommerceImage,
} from '@/components/commerce/CommerceContent';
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
  featuredVehicleSlugs,
  vehicleCollections,
  collectionVehicle,
  vehicleCardSummary,
} from '@/lib/vehicles/merchandising';
import { naira } from '@/lib/vehicles/policy';
import VehicleCard from './VehicleCard';
import styles from './VehicleStorefront.module.css';
export default async function VehicleStorefront({
  models,
}: {
  models: PublicVehicle[];
}) {
  const selected = await commerceData('vehicle.featured', [
    ...featuredVehicleSlugs,
  ]);
  const collections = await commerceData(
    'vehicle.collections',
    vehicleCollections,
  );
  const featured = selectFeaturedVehicles(models, selected);
  const spotlight =
    featured.find((model) => model.slug === 'byd-yuan-plus') || featured[0];
  const summary = spotlight ? vehicleCardSummary(spotlight.variants) : null;
  return (
    <div className={styles.storefront}>
      <section className={styles.hero} aria-labelledby="cars-storefront-title">
        <div className={styles.heroCopy}>
          <p className={styles.eyebrow}>
            <CommerceCopy
              document="ui.app.cars.VehicleStorefront"
              field="text_a14cb52d"
              fallback="The Sure Imports vehicle shop"
            />
          </p>
          <h1 id="cars-storefront-title">
            <CommerceCopy
              document="ui.app.cars.VehicleStorefront"
              field="text_51077ff3"
              fallback="Import electric cars {s0}"
              slots={{
                s0: (
                  <span>
                    <CommerceCopy
                      document="ui.app.cars.VehicleStorefront"
                      field="text_1ac2dea0"
                      fallback="from China."
                    />
                  </span>
                ),
              }}
            />
          </h1>
          <p className={styles.heroDescription}>
            <CommerceCopy
              document="ui.app.cars.VehicleStorefront"
              field="text_aec14c97"
              fallback="Explore cars, SUVs, vans and cargo vehicles for life and business in Nigeria. Compare configurations and estimated landed prices, then request your confirmed quote."
            />
          </p>
          <div className={styles.heroActions}>
            <CommerceLink
              href="#range"
              className={styles.primary}
              document="ui.app.cars.VehicleStorefront"
              native
            >
              <CommerceCopy
                document="ui.app.cars.VehicleStorefront"
                field="text_7834ba96"
                fallback="Explore vehicles {s0}"
                slots={{
                  s0: <ArrowRight size={18} aria-hidden="true" />,
                }}
              />
            </CommerceLink>
            <CommerceLink
              href="#vehicle-how"
              className={styles.secondary}
              document="ui.app.cars.VehicleStorefront"
              native
            >
              <CommerceCopy
                document="ui.app.cars.VehicleStorefront"
                field="text_a249bd00"
                fallback="How importing works"
              />
            </CommerceLink>
          </div>
          <p className={styles.heroNote}>
            <CommerceCopy
              document="ui.app.cars.VehicleStorefront"
              field="text_ee3a3a24"
              fallback="Sourced on order · Arrival in Lagos · Quote before payment"
            />
          </p>
        </div>
        {spotlight ? (
          <Link
            href={`/cars/models/${spotlight.slug}`}
            className={styles.spotlight}
            aria-label={`Explore ${spotlight.name}`}
          >
            <span className={styles.spotlightLabel}>
              <CommerceCopy
                document="ui.app.cars.VehicleStorefront"
                field="text_ff1603b6"
                fallback="In the spotlight {s0}"
                slots={{
                  s0: <ArrowUpRight size={17} aria-hidden="true" />,
                }}
              />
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
                <CommerceCopy
                  document="ui.app.cars.VehicleStorefront"
                  field="text_ab8998d7"
                  fallback="{s0} · {s1}"
                  slots={{
                    s0: spotlight.category,
                    s1: spotlight.powertrain,
                  }}
                />
              </span>
              <strong>
                {
                  <CommerceLiteral
                    document="ui.app.cars.VehicleStorefront"
                    value={spotlight.name}
                  />
                }
              </strong>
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
            <p>
              <CommerceCopy
                document="ui.app.cars.VehicleStorefront"
                field="text_d3f0eea3"
                fallback="Explore vehicles sourced on order."
              />
            </p>
          </div>
        )}
      </section>
      <TrustedOrganizations
        embedded
        label="Trusted by organizations across Nigeria"
      />
      <ul
        className={styles.assurances}
        aria-label="Planning your vehicle import"
      >
        <li>
          <CommerceCopy
            document="ui.app.cars.VehicleStorefront"
            field="text_a1279746"
            fallback="{s0}Estimated landed prices in Naira"
            slots={{
              s0: <Wallet size={19} aria-hidden="true" />,
            }}
          />
        </li>
        <li>
          <CommerceCopy
            document="ui.app.cars.VehicleStorefront"
            field="text_949fbf30"
            fallback="{s0}Shipping & clearing to Lagos in landed estimates"
            slots={{
              s0: <Ship size={19} aria-hidden="true" />,
            }}
          />
        </li>
        <li>
          <CommerceCopy
            document="ui.app.cars.VehicleStorefront"
            field="text_de2c61eb"
            fallback="{s0}Confirm configuration before payment"
            slots={{
              s0: <ClipboardCheck size={19} aria-hidden="true" />,
            }}
          />
        </li>
      </ul>
      <section
        className={styles.collections}
        aria-labelledby="vehicle-collections-title"
      >
        <div className={styles.sectionHeading}>
          <h2 id="vehicle-collections-title">
            <CommerceCopy
              document="ui.app.cars.VehicleStorefront"
              field="text_c834365e"
              fallback="Find a vehicle for your everyday."
            />
          </h2>
          <span>
            <CommerceCopy
              document="ui.app.cars.VehicleStorefront"
              field="text_a7dc45c4"
              fallback="For life. For work. For your next move."
            />
          </span>
        </div>
        <div className={styles.collectionGrid}>
          {collections.map((collection) => {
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
                  <h3>
                    {
                      <CommerceLiteral
                        document="ui.app.cars.VehicleStorefront"
                        value={collection.title}
                      />
                    }
                  </h3>
                  <p>
                    {
                      <CommerceLiteral
                        document="ui.app.cars.VehicleStorefront"
                        value={collection.description}
                      />
                    }
                  </p>
                  <span>
                    <CommerceCopy
                      document="ui.app.cars.VehicleStorefront"
                      field="text_7b1289a9"
                      fallback="Explore {s0}"
                      slots={{
                        s0: <ArrowRight size={15} aria-hidden="true" />,
                      }}
                    />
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
              <p className={styles.eyebrow}>
                <CommerceCopy
                  document="ui.app.cars.VehicleStorefront"
                  field="text_28f0dd78"
                  fallback="A place to start"
                />
              </p>
              <h2 id="featured-vehicles-title">
                <CommerceCopy
                  document="ui.app.cars.VehicleStorefront"
                  field="text_ba585e10"
                  fallback="Featured vehicles"
                />
              </h2>
              <p className={styles.sectionDescription}>
                <CommerceCopy
                  document="ui.app.cars.VehicleStorefront"
                  field="text_b6374edd"
                  fallback="A selection across our car and commercial vehicle range."
                />
              </p>
            </div>
            <CommerceLink
              href="#range"
              document="ui.app.cars.VehicleStorefront"
              native
            >
              <CommerceCopy
                document="ui.app.cars.VehicleStorefront"
                field="text_5108645d"
                fallback="View all vehicles {s0}"
                slots={{
                  s0: <ArrowRight size={17} aria-hidden="true" />,
                }}
              />
            </CommerceLink>
          </div>
          <div className={styles.featuredGrid}>
            {featured.map((model) => (
              <VehicleCard key={model.slug} model={model} />
            ))}
          </div>
          <p className={styles.footnote}>
            <CommerceCopy
              document="ui.app.cars.VehicleStorefront"
              field="text_2de76b50"
              fallback="Prices are estimates, not final quotations. Images illustrate the model; your quotation confirms the exact supplied configuration. *Range is supplier stated."
            />
          </p>
        </section>
      )}
    </div>
  );
}
