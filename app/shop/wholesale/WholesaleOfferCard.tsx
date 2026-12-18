import {
  CommerceCopy,
  CommerceLiteral,
} from '@/components/commerce/CommerceContent';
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
        <span className={styles.cartonBadge}>
          <CommerceCopy
            document="ui.app.shop.wholesale.WholesaleOfferCard"
            field="text_b43ffbd1"
            fallback="{s0} phones"
            slots={{
              s0: CARTON_SIZE,
            }}
          />
        </span>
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
            <CommerceCopy
              document="ui.app.shop.wholesale.WholesaleOfferCard"
              field="text_4489b446"
              fallback="Indicative · {s0} of this offer"
              slots={{
                s0: CARTON_SIZE,
              }}
            />
          </p>
          {offer.cartonNgn !== null && offer.perPhoneNgn !== null ? (
            <>
              <p className={styles.offerPrice}>
                {wholesaleNaira(offer.cartonNgn)}
              </p>
              <p className={styles.unitPrice}>
                <CommerceCopy
                  document="ui.app.shop.wholesale.WholesaleOfferCard"
                  field="text_ff6eac63"
                  fallback="{s0} / phone equivalent"
                  slots={{
                    s0: wholesaleNaira(offer.perPhoneNgn),
                  }}
                />
              </p>
            </>
          ) : (
            <>
              <p className={styles.quotePrice}>
                <CommerceCopy
                  document="ui.app.shop.wholesale.WholesaleOfferCard"
                  field="text_432887d9"
                  fallback="Request a quote"
                />
              </p>
              <p className={styles.unitPrice}>
                <CommerceCopy
                  document="ui.app.shop.wholesale.WholesaleOfferCard"
                  field="text_df459536"
                  fallback="Current price confirmed on enquiry"
                />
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
          <CommerceCopy
            document="ui.app.shop.wholesale.WholesaleOfferCard"
            field="text_749b6c97"
            fallback="View offer {s0}"
            slots={{
              s0: <ArrowUpRight size={16} aria-hidden="true" />,
            }}
          />
        </Link>
      </div>
    </article>
  );
}
