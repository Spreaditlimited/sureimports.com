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
      <Link
        href="/shop/wholesale"
        className={styles.shopName}
        aria-current={current === 'catalogue' ? 'page' : undefined}
      >
        Wholesale<span>For your business</span>
      </Link>
      <div className={styles.navigationLinks}>
        <Link href="/shop/wholesale#wholesale-offers">Phones</Link>
        <Link href="/shop/wholesale#wholesale-buying-guide">Buying guide</Link>
        <Link href="/shop" className={styles.retailLink}>
          Retail shop <ArrowUpRight size={14} aria-hidden="true" />
        </Link>
      </div>
      <Link
        href="/shop/wholesale/build-carton"
        className={styles.buildAction}
        aria-current={current === 'builder' ? 'page' : undefined}
      >
        <Package size={16} aria-hidden="true" />
        <span>{current === 'builder' ? 'Your carton' : 'Build a carton'}</span>
        <ArrowRight size={15} aria-hidden="true" />
      </Link>
    </nav>
  );
}
