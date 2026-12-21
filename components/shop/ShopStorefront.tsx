'use client';
import {
  CommerceCopy,
  CommerceLiteral,
  CommerceLink,
  CommerceImage,
} from '@/components/commerce/CommerceContent';
import Link from 'next/link';
import {
  ArrowRight,
  ArrowUpRight,
  PackageCheck,
  Play,
  Truck,
  Headphones,
  Smartphone,
  Laptop,
  Watch,
} from 'lucide-react';
import ProductImage from './ProductImage';
import ProductCard from './ProductCard';
import GoogleReviews from '@/components/reviews/GoogleReviews';
import {
  productConditionLabel,
  type ShopCardProduct,
} from '@/lib/shop/discovery';
import type { ShopMerchandising } from '@/lib/shop/merchandising';
import { resolveMediaUrl } from '@/lib/cloudinary/url';
import styles from './ShopStorefront.module.css';
const collections = [
  {
    value: 'phone',
    slug: 'phones',
    title: 'Phones',
    description: 'Find your next everyday essential.',
    icon: Smartphone,
  },
  {
    value: 'laptop',
    slug: 'laptops',
    title: 'Laptops',
    description: 'For work, study and everything between.',
    icon: Laptop,
  },
  {
    value: 'watch',
    slug: 'watches',
    title: 'Watches',
    description: 'A little more from your everyday.',
    icon: Watch,
  },
];
function FeaturedProduct({ product }: { product: ShopCardProduct }) {
  return (
    <ProductCard
      compact
      id={product.pidProduct}
      name={product.productName || ''}
      brand={product.productBrand || ''}
      category={product.productCategory || ''}
      priceNGN={Number(product.productPrice)}
      image={resolveMediaUrl(product.productImage) || ''}
      condition={product.productCondition}
      minimumQuantity={product.productMOQ}
    />
  );
}
export default function ShopStorefront({
  data,
  trustNotice,
}: {
  data?: ShopMerchandising;
  trustNotice?: React.ReactNode;
}) {
  const hero = data?.hero;
  return (
    <div className={styles.storefront}>
      <section className={styles.hero} aria-labelledby="storefront-title">
        <div className={styles.heroCopy}>
          <p className={styles.eyebrow}>
            <CommerceCopy
              document="ui.components.shop.ShopStorefront"
              field="text_2eea1865"
              fallback="The Sure Imports shop"
            />
          </p>
          <h1 id="storefront-title">
            <CommerceCopy
              document="ui.components.shop.ShopStorefront"
              field="text_a03c4276"
              fallback="Import Quality {s0}"
              slots={{
                s0: (
                  <span>
                    <CommerceCopy
                      document="ui.components.shop.ShopStorefront"
                      field="text_8a0d59c5"
                      fallback="Gadgets from China"
                    />
                  </span>
                ),
              }}
            />
          </h1>
          <p className={styles.heroDescription}>
            <CommerceCopy
              document="ui.components.shop.ShopStorefront"
              field="text_9e95a5b1"
              fallback="Discover phones, laptops and watches for your next chapter. Sourced from China, delivered to your door in Nigeria with a warranty."
            />
          </p>
          <div className={styles.heroActions}>
            <a
              href={
                data?.featured.length ? '#featured-products' : '#shop-products'
              }
              className={styles.primary}
            >
              {data?.featured.length
                ? 'Explore featured products'
                : 'Explore the catalogue'}{' '}
              <ArrowRight size={18} aria-hidden="true" />
            </a>
            <CommerceLink
              href="#shop-products"
              className={styles.secondary}
              document="ui.components.shop.ShopStorefront"
              native
            >
              <CommerceCopy
                document="ui.components.shop.ShopStorefront"
                field="text_58f9da6e"
                fallback="Shop all products"
              />
            </CommerceLink>
          </div>
          <CommerceLink
            href="#shop-videos"
            className={styles.videoLink}
            document="ui.components.shop.ShopStorefront"
            native
          >
            <CommerceCopy
              document="ui.components.shop.ShopStorefront"
              field="text_29f54836"
              fallback="{s0}Product demos & customer stories"
              slots={{
                s0: (
                  <span>
                    <Play size={12} fill="currentColor" aria-hidden="true" />
                  </span>
                ),
              }}
            />
          </CommerceLink>
        </div>
        {hero ? (
          <Link
            href={`/shop/${hero.pidProduct}`}
            className={styles.heroProduct}
            aria-label={`Explore ${hero.productName}`}
          >
            <span className={styles.spotlight}>
              <CommerceCopy
                document="ui.components.shop.ShopStorefront"
                field="text_ff1603b6"
                fallback="In the spotlight {s0}"
                slots={{
                  s0: <ArrowUpRight size={18} aria-hidden="true" />,
                }}
              />
            </span>
            <div className={styles.heroImage}>
              <ProductImage
                phone={['phone', 'phones'].includes(
                  (hero.productCategory || '').toLowerCase(),
                )}
                src={resolveMediaUrl(hero.productImage) || ''}
                alt={hero.productName || ''}
                priority
              />
            </div>
            <div className={styles.heroProductInfo}>
              <div>
                <span>{productConditionLabel(hero)}</span>
                <strong>
                  {hero.productName?.replace(
                    / — (Refurbished|Pre-owned|Brand new)$/i,
                    '',
                  )}
                </strong>
              </div>
              <p>
                <CommerceCopy
                  document="ui.components.shop.ShopStorefront"
                  field="text_7e5e1410"
                  fallback="₦{s0}"
                  slots={{
                    s0: Number(hero.productPrice).toLocaleString('en-NG'),
                  }}
                />
              </p>
            </div>
          </Link>
        ) : (
          <div className={styles.heroFallback}>
            <Smartphone size={80} strokeWidth={1} aria-hidden="true" />
            <p>
              <CommerceCopy
                document="ui.components.shop.ShopStorefront"
                field="text_c2381768"
                fallback="Find your next upgrade."
              />
            </p>
            <CommerceLink
              href="/shop/category/phones"
              document="ui.components.shop.ShopStorefront"
            >
              <CommerceCopy
                document="ui.components.shop.ShopStorefront"
                field="text_d24e9bd2"
                fallback="Explore phones {s0}"
                slots={{
                  s0: <ArrowRight size={18} aria-hidden="true" />,
                }}
              />
            </CommerceLink>
          </div>
        )}
        {trustNotice}
      </section>
      <GoogleReviews focus="phones" />
      <ul className={styles.assurances} aria-label="Shopping with Sure Imports">
        <li>
          <Truck size={19} aria-hidden="true" />
          <span>
            <CommerceCopy
              document="ui.components.shop.ShopStorefront"
              field="text_48132d76"
              fallback="Nigeria doorstep delivery included"
            />
          </span>
        </li>
        <li>
          <PackageCheck size={19} aria-hidden="true" />
          <span>
            <CommerceCopy
              document="ui.components.shop.ShopStorefront"
              field="text_b6199d81"
              fallback="Sourced after you order · 10–15 business days"
            />
          </span>
        </li>
        <li>
          <Headphones size={19} aria-hidden="true" />
          <CommerceLink
            href="/contact-us"
            document="ui.components.shop.ShopStorefront"
          >
            <CommerceCopy
              document="ui.components.shop.ShopStorefront"
              field="text_ae1a2f63"
              fallback="Support in Lagos and China"
            />
          </CommerceLink>
        </li>
      </ul>
      <section
        className={styles.collections}
        aria-labelledby="shop-collections-title"
      >
        <div className={styles.sectionHeading}>
          <h2 id="shop-collections-title">
            <CommerceCopy
              document="ui.components.shop.ShopStorefront"
              field="text_9f89d25a"
              fallback="Shop by category"
            />
          </h2>
          <span>
            <CommerceCopy
              document="ui.components.shop.ShopStorefront"
              field="text_c468e00"
              fallback="Find your kind of tech."
            />
          </span>
        </div>
        <div className={styles.collectionGrid}>
          {collections.map((category) => {
            const product = data?.categories[category.value];
            const Icon = category.icon;
            return (
              <Link
                key={category.value}
                href={`/shop/category/${category.slug}#shop-products`}
                className={styles.collection}
              >
                <div className={styles.collectionCopy}>
                  <h3>
                    {
                      <CommerceLiteral
                        document="ui.components.shop.ShopStorefront"
                        value={category.title}
                      />
                    }
                  </h3>
                  <p>
                    {
                      <CommerceLiteral
                        document="ui.components.shop.ShopStorefront"
                        value={category.description}
                      />
                    }
                  </p>
                  <span>
                    <CommerceCopy
                      document="ui.components.shop.ShopStorefront"
                      field="text_7b1289a9"
                      fallback="Explore {s0}"
                      slots={{
                        s0: <ArrowRight size={16} aria-hidden="true" />,
                      }}
                    />
                  </span>
                </div>
                <div className={styles.collectionImage} aria-hidden="true">
                  {product ? (
                    <ProductImage
                      phone={['phone', 'phones'].includes(
                        (product.productCategory || '').toLowerCase(),
                      )}
                      src={resolveMediaUrl(product.productImage) || ''}
                      alt=""
                    />
                  ) : (
                    <Icon size={48} strokeWidth={1} />
                  )}
                </div>
              </Link>
            );
          })}
        </div>
      </section>
      {Boolean(data?.featured.length) && (
        <section
          id="featured-products"
          className={styles.featured}
          aria-labelledby="featured-title"
        >
          <div className={styles.sectionHeading}>
            <div>
              <p className={styles.eyebrow}>
                <CommerceCopy
                  document="ui.components.shop.ShopStorefront"
                  field="text_28f0dd78"
                  fallback="A place to start"
                />
              </p>
              <h2 id="featured-title">
                <CommerceCopy
                  document="ui.components.shop.ShopStorefront"
                  field="text_6efd2199"
                  fallback="Featured products"
                />
              </h2>
              <p className={styles.sectionDescription}>
                <CommerceCopy
                  document="ui.components.shop.ShopStorefront"
                  field="text_d86444e8"
                  fallback="A selection across our phone, laptop and watch collections."
                />
              </p>
            </div>
            <CommerceLink
              href="#shop-products"
              document="ui.components.shop.ShopStorefront"
              native
            >
              <CommerceCopy
                document="ui.components.shop.ShopStorefront"
                field="text_ac3ede2"
                fallback="View all products {s0}"
                slots={{
                  s0: <ArrowRight size={17} aria-hidden="true" />,
                }}
              />
            </CommerceLink>
          </div>
          <div className={styles.featuredGrid}>
            {data?.featured.map((product) => (
              <FeaturedProduct key={product.pidProduct} product={product} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
export function ShopBuyingHelp() {
  return (
    <section className={styles.help} aria-labelledby="shop-help-title">
      <div className={styles.helpIntro}>
        <p className={styles.eyebrow}>
          <CommerceCopy
            document="ui.components.shop.ShopStorefront"
            field="text_b575784e"
            fallback="A little guidance"
          />
        </p>
        <h2 id="shop-help-title">
          <CommerceCopy
            document="ui.components.shop.ShopStorefront"
            field="text_b497543a"
            fallback="Find the right fit."
          />
        </h2>
        <p>
          <CommerceCopy
            document="ui.components.shop.ShopStorefront"
            field="text_e7ffa515"
            fallback="Compare your options or talk through your next order."
          />
        </p>
      </div>
      <div className={styles.helpLinks}>
        <CommerceLink
          href="/shop/phone-prices"
          document="ui.components.shop.ShopStorefront"
        >
          <span>
            <CommerceCopy
              document="ui.components.shop.ShopStorefront"
              field="text_6d06441b"
              fallback="Know your budget{s0}"
              slots={{
                s0: (
                  <strong>
                    <CommerceCopy
                      document="ui.components.shop.ShopStorefront"
                      field="text_29033185"
                      fallback="Compare current phone prices"
                    />
                  </strong>
                ),
              }}
            />
          </span>
          <ArrowUpRight size={19} aria-hidden="true" />
        </CommerceLink>
        <CommerceLink
          href="/shop/compare-phones"
          document="ui.components.shop.ShopStorefront"
        >
          <span>
            <CommerceCopy
              document="ui.components.shop.ShopStorefront"
              field="text_84e25354"
              fallback="Make a considered choice{s0}"
              slots={{
                s0: (
                  <strong>
                    <CommerceCopy
                      document="ui.components.shop.ShopStorefront"
                      field="text_a42247f9"
                      fallback="Explore phone buying guides"
                    />
                  </strong>
                ),
              }}
            />
          </span>
          <ArrowUpRight size={19} aria-hidden="true" />
        </CommerceLink>
        <CommerceLink
          href="/shop/wholesale"
          document="ui.components.shop.ShopStorefront"
        >
          <span>
            <CommerceCopy
              document="ui.components.shop.ShopStorefront"
              field="text_edd06b23"
              fallback="Buying for your business?{s0}"
              slots={{
                s0: (
                  <strong>
                    <CommerceCopy
                      document="ui.components.shop.ShopStorefront"
                      field="text_56724f8c"
                      fallback="Explore wholesale phone cartons"
                    />
                  </strong>
                ),
              }}
            />
          </span>
          <ArrowUpRight size={19} aria-hidden="true" />
        </CommerceLink>
      </div>
      <div className={styles.policyLinks}>
        <CommerceLink
          href="/shipping-policy"
          document="ui.components.shop.ShopStorefront"
        >
          <CommerceCopy
            document="ui.components.shop.ShopStorefront"
            field="text_70602703"
            fallback="Delivery information"
          />
        </CommerceLink>
        <CommerceLink
          href="/warranty-policy"
          document="ui.components.shop.ShopStorefront"
        >
          <CommerceCopy
            document="ui.components.shop.ShopStorefront"
            field="text_61b75050"
            fallback="Warranty & returns"
          />
        </CommerceLink>
        <CommerceLink
          href="/contact-us"
          document="ui.components.shop.ShopStorefront"
        >
          <CommerceCopy
            document="ui.components.shop.ShopStorefront"
            field="text_1880ed30"
            fallback="Get help choosing"
          />
        </CommerceLink>
        <CommerceLink
          href="/shop/unavailable-phones"
          document="ui.components.shop.ShopStorefront"
        >
          <CommerceCopy
            document="ui.components.shop.ShopStorefront"
            field="text_ff033cd1"
            fallback="Unavailable phone models"
          />
        </CommerceLink>
      </div>
    </section>
  );
}
