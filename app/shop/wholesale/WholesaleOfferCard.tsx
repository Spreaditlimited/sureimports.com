import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import type { WholesaleOffer } from '@/lib/shop/wholesale/catalogue';
import { CARTON_SIZE } from '@/lib/shop/wholesale/carton';
import {
  wholesaleMemoryLabel,
  wholesaleNaira,
} from '@/lib/shop/wholesale/storefront';
import styles from './WholesaleStorefront.module.css';

export default function WholesaleOfferCard({
  offer,
}: {
  offer: WholesaleOffer;
}) {
  const href = `/shop/wholesale/${offer.modelSlug}?offer=${offer.offerId}`;
  return (
    <article className={styles.offerCard}>
      <Link
        href={href}
        className={styles.offerImage}
        aria-label={`View ${offer.model}, ${offer.ramStorage}, offer ${offer.offerId}`}
      >
        {offer.image ? (
          <Image
            src={offer.image}
            alt={`${offer.model} manufacturer product image`}
            fill
            sizes="(max-width: 639px) 45vw, (max-width: 1023px) 30vw, 300px"
            className={styles.containImage}
          />
        ) : (
          <span className={styles.imageFallback}>{offer.brand}</span>
        )}
        <span className={styles.cartonBadge}>{CARTON_SIZE} phones</span>
      </Link>
      <div className={styles.offerBody}>
        <p className={styles.offerBrand}>
          {offer.brand}
          <span>{offer.offerId}</span>
        </p>
        <Link href={href} className={styles.offerTitle}>
          <h3>{offer.model}</h3>
        </Link>
        <p className={styles.offerMemory}>
          {wholesaleMemoryLabel(offer.ramStorage)}
        </p>
        <div className={styles.offerPricing}>
          <p className={styles.priceLabel}>
            Indicative · {CARTON_SIZE} of this offer
          </p>
          {offer.cartonNgn !== null && offer.perPhoneNgn !== null ? (
            <>
              <p className={styles.offerPrice}>
                {wholesaleNaira(offer.cartonNgn)}
              </p>
              <p className={styles.unitPrice}>
                {wholesaleNaira(offer.perPhoneNgn)} / phone equivalent
              </p>
            </>
          ) : (
            <>
              <p className={styles.quotePrice}>Request a quote</p>
              <p className={styles.unitPrice}>
                Current price confirmed on enquiry
              </p>
            </>
          )}
        </div>
        <p
          className={`${styles.offerStatus} ${offer.variantConfirmationRequired ? styles.confirmation : ''}`}
        >
          {offer.variantConfirmationRequired
            ? 'Exact variant requires confirmation'
            : offer.availability === 'UNAVAILABLE'
              ? 'Currently unavailable · enquire about restock'
              : offer.availability === 'AVAILABLE'
                ? 'Supplier availability checked · reconfirm before ordering'
                : 'Stock & colour mix confirmed on enquiry'}
        </p>
        <Link href={href} className={styles.viewOffer}>
          View offer <ArrowUpRight size={16} aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
}
