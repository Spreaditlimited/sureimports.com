'use client';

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

export default function ShopStorefront({ data }: { data?: ShopMerchandising }) {
  const hero = data?.hero;
  return (
    <div className={styles.storefront}>
      <section className={styles.hero} aria-labelledby="storefront-title">
        <div className={styles.heroCopy}>
          <p className={styles.eyebrow}>The Sure Imports shop</p>
          <h1 id="storefront-title">
            Import Quality <span>Gadgets from China</span>
          </h1>
          <p className={styles.heroDescription}>
            Discover phones, laptops and watches for your next chapter. Sourced
            from China, delivered to your door in Nigeria with a warranty.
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
            <a href="#shop-products" className={styles.secondary}>
              Shop all products
            </a>
          </div>
          <a href="#shop-videos" className={styles.videoLink}>
            <span>
              <Play size={12} fill="currentColor" aria-hidden="true" />
            </span>
            Product demos &amp; customer stories
          </a>
        </div>
        {hero ? (
          <Link
            href={`/shop/${hero.pidProduct}`}
            className={styles.heroProduct}
            aria-label={`Explore ${hero.productName}`}
          >
            <span className={styles.spotlight}>
              In the spotlight <ArrowUpRight size={18} aria-hidden="true" />
            </span>
            <div className={styles.heroImage}>
              <ProductImage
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
                    / — (Refurbished|Brand new)$/i,
                    '',
                  )}
                </strong>
              </div>
              <p>₦{Number(hero.productPrice).toLocaleString('en-NG')}</p>
            </div>
          </Link>
        ) : (
          <div className={styles.heroFallback}>
            <Smartphone size={80} strokeWidth={1} aria-hidden="true" />
            <p>Find your next upgrade.</p>
            <Link href="/shop/category/phones">
              Explore phones <ArrowRight size={18} aria-hidden="true" />
            </Link>
          </div>
        )}
      </section>
      <ul className={styles.assurances} aria-label="Shopping with Sure Imports">
        <li>
          <Truck size={19} aria-hidden="true" />
          <span>Nigeria doorstep delivery included</span>
        </li>
        <li>
          <PackageCheck size={19} aria-hidden="true" />
          <span>Sourced after you order · 10–15 business days</span>
        </li>
        <li>
          <Headphones size={19} aria-hidden="true" />
          <Link href="/contact-us">Support in Lagos and China</Link>
        </li>
      </ul>
      <section
        className={styles.collections}
        aria-labelledby="shop-collections-title"
      >
        <div className={styles.sectionHeading}>
          <h2 id="shop-collections-title">Shop by category</h2>
          <span>Find your kind of tech.</span>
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
                  <h3>{category.title}</h3>
                  <p>{category.description}</p>
                  <span>
                    Explore <ArrowRight size={16} aria-hidden="true" />
                  </span>
                </div>
                <div className={styles.collectionImage} aria-hidden="true">
                  {product ? (
                    <ProductImage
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
              <p className={styles.eyebrow}>A place to start</p>
              <h2 id="featured-title">Featured products</h2>
              <p className={styles.sectionDescription}>
                A selection across our phone, laptop and watch collections.
              </p>
            </div>
            <a href="#shop-products">
              View all products <ArrowRight size={17} aria-hidden="true" />
            </a>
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
        <p className={styles.eyebrow}>A little guidance</p>
        <h2 id="shop-help-title">Find the right fit.</h2>
        <p>Compare your options or talk through your next order.</p>
      </div>
      <div className={styles.helpLinks}>
        <Link href="/shop/phone-prices">
          <span>
            Know your budget<strong>Compare current phone prices</strong>
          </span>
          <ArrowUpRight size={19} aria-hidden="true" />
        </Link>
        <Link href="/shop/compare-phones">
          <span>
            Make a considered choice<strong>Explore phone buying guides</strong>
          </span>
          <ArrowUpRight size={19} aria-hidden="true" />
        </Link>
        <Link href="/shop/wholesale">
          <span>
            Buying for your business?
            <strong>Explore wholesale phone cartons</strong>
          </span>
          <ArrowUpRight size={19} aria-hidden="true" />
        </Link>
      </div>
      <div className={styles.policyLinks}>
        <Link href="/shipping-policy">Delivery information</Link>
        <Link href="/warranty-policy">Warranty &amp; returns</Link>
        <Link href="/contact-us">Get help choosing</Link>
        <Link href="/shop/unavailable-phones">Unavailable phone models</Link>
      </div>
    </section>
  );
}
