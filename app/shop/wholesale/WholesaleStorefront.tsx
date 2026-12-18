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
  Boxes,
  ClipboardCheck,
  Palette,
} from 'lucide-react';
import type { WholesaleOffer } from '@/lib/shop/wholesale/catalogue';
import { CARTON_SIZE } from '@/lib/shop/wholesale/carton';
import {
  selectFeaturedWholesaleOffers,
  featuredWholesaleIds,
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
export default async function WholesaleStorefront({
  offers,
}: {
  offers: WholesaleOffer[];
}) {
  const featured = selectFeaturedWholesaleOffers(
    offers,
    await commerceData('wholesale.featured', [...featuredWholesaleIds]),
  );
  const spotlight =
    featured.find((offer) => offer.offerId === 'LT-52') || featured[0];
  return (
    <div className={styles.container}>
      <section className={styles.hero} aria-labelledby="wholesale-title">
        <div className={styles.heroCopy}>
          <p className={styles.eyebrow}>
            <CommerceCopy
              document="ui.app.shop.wholesale.WholesaleStorefront"
              field="text_9a0937b4"
              fallback="For Nigerian phone resellers"
            />
          </p>
          <h1 id="wholesale-title">
            <CommerceCopy
              document="ui.app.shop.wholesale.WholesaleStorefront"
              field="text_cc39a56f"
              fallback="Wholesale phones.{s0}{s1}"
              slots={{
                s0: <br />,
                s1: (
                  <span>
                    <CommerceCopy
                      document="ui.app.shop.wholesale.WholesaleStorefront"
                      field="text_735f4162"
                      fallback="Your choice of mix."
                    />
                  </span>
                ),
              }}
            />
          </h1>
          <p className={styles.heroDescription}>
            <CommerceCopy
              document="ui.app.shop.wholesale.WholesaleStorefront"
              field="text_f8682d20"
              fallback="Import Redmi, POCO and Xiaomi phones from China. Choose {s0} phones across models, memory options and colours, then confirm your quote before payment."
              slots={{
                s0: CARTON_SIZE,
              }}
            />
          </p>
          <div className={styles.heroActions}>
            <CommerceLink
              href="/shop/wholesale/build-carton"
              className={styles.primary}
              document="ui.app.shop.wholesale.WholesaleStorefront"
            >
              <CommerceCopy
                document="ui.app.shop.wholesale.WholesaleStorefront"
                field="text_e9afbecb"
                fallback="Build a mixed carton {s0}"
                slots={{
                  s0: <ArrowRight size={18} aria-hidden="true" />,
                }}
              />
            </CommerceLink>
            <CommerceLink
              href="#wholesale-offers"
              className={styles.textAction}
              document="ui.app.shop.wholesale.WholesaleStorefront"
              native
            >
              <CommerceCopy
                document="ui.app.shop.wholesale.WholesaleStorefront"
                field="text_54a05852"
                fallback="Explore all offers"
              />
            </CommerceLink>
          </div>
          <p className={styles.heroNote}>
            <CommerceCopy
              document="ui.app.shop.wholesale.WholesaleStorefront"
              field="text_3526c37f"
              fallback="Supplier availability and delivery confirmed by quote."
            />
          </p>
        </div>
        {spotlight ? (
          <Link
            href={`/shop/wholesale/${spotlight.modelSlug}?offer=${spotlight.offerId}`}
            className={styles.spotlight}
            aria-label={`Explore ${spotlight.model}, ${spotlight.ramStorage}, wholesale offer ${spotlight.offerId}`}
          >
            <span className={styles.spotlightLabel}>
              <CommerceCopy
                document="ui.app.shop.wholesale.WholesaleStorefront"
                field="text_5df7cb2e"
                fallback="In the spotlight · {s0} phones {s1}"
                slots={{
                  s0: CARTON_SIZE,
                  s1: <ArrowUpRight size={17} aria-hidden="true" />,
                }}
              />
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
                <span>
                  <CommerceCopy
                    document="ui.app.shop.wholesale.WholesaleStorefront"
                    field="text_7d476e13"
                    fallback="Indicative carton price"
                  />
                </span>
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
            <p>
              <CommerceCopy
                document="ui.app.shop.wholesale.WholesaleStorefront"
                field="text_f073e1b2"
                fallback="Your next stock order starts here."
              />
            </p>
          </div>
        )}
      </section>
      <ul
        className={styles.assurances}
        aria-label="Wholesale ordering essentials"
      >
        <li>
          <CommerceCopy
            document="ui.app.shop.wholesale.WholesaleStorefront"
            field="text_c52a3e6d"
            fallback="{s0}{s1} phones per carton"
            slots={{
              s0: <Boxes size={19} aria-hidden="true" />,
              s1: CARTON_SIZE,
            }}
          />
        </li>
        <li>
          <CommerceCopy
            document="ui.app.shop.wholesale.WholesaleStorefront"
            field="text_4ef0ae48"
            fallback="{s0}Mix models, memory & colours"
            slots={{
              s0: <Palette size={19} aria-hidden="true" />,
            }}
          />
        </li>
        <li>
          <CommerceCopy
            document="ui.app.shop.wholesale.WholesaleStorefront"
            field="text_d0696f90"
            fallback="{s0}Confirm the final quote before payment"
            slots={{
              s0: <ClipboardCheck size={19} aria-hidden="true" />,
            }}
          />
        </li>
      </ul>
      <section
        className={styles.collections}
        aria-labelledby="wholesale-brands-title"
      >
        <div className={styles.sectionHeading}>
          <h2 id="wholesale-brands-title">
            <CommerceCopy
              document="ui.app.shop.wholesale.WholesaleStorefront"
              field="text_27943c3f"
              fallback="Shop by brand"
            />
          </h2>
          <span>
            <CommerceCopy
              document="ui.app.shop.wholesale.WholesaleStorefront"
              field="text_37f83ff"
              fallback="Find the range for your customers."
            />
          </span>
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
                  <h3>
                    {
                      <CommerceLiteral
                        document="ui.app.shop.wholesale.WholesaleStorefront"
                        value={brand.name}
                      />
                    }
                  </h3>
                  <p>
                    {
                      <CommerceLiteral
                        document="ui.app.shop.wholesale.WholesaleStorefront"
                        value={brand.description}
                      />
                    }
                  </p>
                  <span>
                    <CommerceCopy
                      document="ui.app.shop.wholesale.WholesaleStorefront"
                      field="text_673c13e0"
                      fallback="Explore offers {s0}"
                      slots={{
                        s0: <ArrowRight size={16} aria-hidden="true" />,
                      }}
                    />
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
              <p className={styles.eyebrow}>
                <CommerceCopy
                  document="ui.app.shop.wholesale.WholesaleStorefront"
                  field="text_28f0dd78"
                  fallback="A place to start"
                />
              </p>
              <h2 id="featured-cartons-title">
                <CommerceCopy
                  document="ui.app.shop.wholesale.WholesaleStorefront"
                  field="text_28f9b0bd"
                  fallback="Featured carton offers"
                />
              </h2>
              <p className={styles.sectionDescription}>
                <CommerceCopy
                  document="ui.app.shop.wholesale.WholesaleStorefront"
                  field="text_29792e5a"
                  fallback="A selection from the range. Each shown carton price is for {s0} of one exact offer."
                  slots={{
                    s0: CARTON_SIZE,
                  }}
                />
              </p>
            </div>
            <CommerceLink
              href="#wholesale-offers"
              document="ui.app.shop.wholesale.WholesaleStorefront"
              native
            >
              <CommerceCopy
                document="ui.app.shop.wholesale.WholesaleStorefront"
                field="text_5d8a5dff"
                fallback="View all offers {s0}"
                slots={{
                  s0: <ArrowRight size={17} aria-hidden="true" />,
                }}
              />
            </CommerceLink>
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
          <p className={styles.eyebrow}>
            <CommerceCopy
              document="ui.app.shop.wholesale.WholesaleStorefront"
              field="text_4ddb290a"
              fallback="Build around your customers"
            />
          </p>
          <h2 id="mixed-carton-title">
            <CommerceCopy
              document="ui.app.shop.wholesale.WholesaleStorefront"
              field="text_385bbd65"
              fallback="One carton. More than one model."
            />
          </h2>
          <p>
            <CommerceCopy
              document="ui.app.shop.wholesale.WholesaleStorefront"
              field="text_559a229e"
              fallback="Choose your offers, allocate quantities and request your preferred colours. Reach {s0} phones, then send your mix for a stock check and itemised quote. Delivery is confirmed separately."
              slots={{
                s0: CARTON_SIZE,
              }}
            />
          </p>
        </div>
        <CommerceLink
          href="/shop/wholesale/build-carton"
          className={styles.primary}
          document="ui.app.shop.wholesale.WholesaleStorefront"
        >
          <CommerceCopy
            document="ui.app.shop.wholesale.WholesaleStorefront"
            field="text_98e96f56"
            fallback="Choose your mix {s0}"
            slots={{
              s0: <ArrowRight size={17} aria-hidden="true" />,
            }}
          />
        </CommerceLink>
      </section>
    </div>
  );
}
