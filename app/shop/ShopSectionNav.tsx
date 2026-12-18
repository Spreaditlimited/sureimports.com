import {
  CommerceCopy,
  CommerceLiteral,
  CommerceLink,
  CommerceImage,
} from '@/components/commerce/CommerceContent';
import Link from 'next/link';
import styles from './ShopHero.module.css';
export default function ShopSectionNav({
  current,
}: {
  current: 'retail' | 'wholesale';
}) {
  return (
    <nav
      aria-label="Shop sections"
      className="mx-auto max-w-[1440px] px-4 pt-7 sm:px-6 lg:px-8"
    >
      <div className={styles.categories}>
        <CommerceLink
          href="/shop"
          aria-current={current === 'retail' ? 'page' : undefined}
          className={styles.categoryButton}
          document="ui.app.shop.ShopSectionNav"
        >
          <CommerceCopy
            document="ui.app.shop.ShopSectionNav"
            field="text_82e6926a"
            fallback="Retail shop"
          />
        </CommerceLink>
        <CommerceLink
          href="/shop/wholesale"
          aria-current={current === 'wholesale' ? 'page' : undefined}
          className={styles.categoryButton}
          document="ui.app.shop.ShopSectionNav"
        >
          <CommerceCopy
            document="ui.app.shop.ShopSectionNav"
            field="text_1aedab91"
            fallback="Wholesale shop"
          />
        </CommerceLink>
      </div>
    </nav>
  );
}
