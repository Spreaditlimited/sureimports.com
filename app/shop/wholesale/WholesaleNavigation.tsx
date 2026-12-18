import {
  CommerceCopy,
  CommerceLiteral,
  CommerceLink,
  CommerceImage,
} from '@/components/commerce/CommerceContent';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight, Package } from 'lucide-react';
import styles from './WholesaleStorefront.module.css';
export default function WholesaleNavigation({
  current = 'catalogue',
}: {
  current?: 'catalogue' | 'model' | 'builder';
}) {
  return (
    <nav className={styles.navigation} aria-label="Wholesale shop navigation">
      <CommerceLink
        href="/shop/wholesale"
        className={styles.shopName}
        aria-current={current === 'catalogue' ? 'page' : undefined}
        document="ui.app.shop.wholesale.WholesaleNavigation"
      >
        <CommerceCopy
          document="ui.app.shop.wholesale.WholesaleNavigation"
          field="text_43270ace"
          fallback="Wholesale{s0}"
          slots={{
            s0: (
              <span>
                <CommerceCopy
                  document="ui.app.shop.wholesale.WholesaleNavigation"
                  field="text_ac9a507f"
                  fallback="For your business"
                />
              </span>
            ),
          }}
        />
      </CommerceLink>
      <div className={styles.navigationLinks}>
        <CommerceLink
          href="/shop/wholesale#wholesale-offers"
          document="ui.app.shop.wholesale.WholesaleNavigation"
        >
          <CommerceCopy
            document="ui.app.shop.wholesale.WholesaleNavigation"
            field="text_73795a74"
            fallback="Phones"
          />
        </CommerceLink>
        <CommerceLink
          href="/shop/wholesale#wholesale-buying-guide"
          document="ui.app.shop.wholesale.WholesaleNavigation"
        >
          <CommerceCopy
            document="ui.app.shop.wholesale.WholesaleNavigation"
            field="text_87134b5"
            fallback="Buying guide"
          />
        </CommerceLink>
        <CommerceLink
          href="/shop"
          className={styles.retailLink}
          document="ui.app.shop.wholesale.WholesaleNavigation"
        >
          <CommerceCopy
            document="ui.app.shop.wholesale.WholesaleNavigation"
            field="text_4b11cdb3"
            fallback="Retail shop {s0}"
            slots={{
              s0: <ArrowUpRight size={14} aria-hidden="true" />,
            }}
          />
        </CommerceLink>
      </div>
      <CommerceLink
        href="/shop/wholesale/build-carton"
        className={styles.buildAction}
        aria-current={current === 'builder' ? 'page' : undefined}
        document="ui.app.shop.wholesale.WholesaleNavigation"
      >
        <Package size={16} aria-hidden="true" />
        <span>{current === 'builder' ? 'Your carton' : 'Build a carton'}</span>
        <ArrowRight size={15} aria-hidden="true" />
      </CommerceLink>
    </nav>
  );
}
