import Link from 'next/link';
import styles from './ShopHero.module.css';

export default function ShopSectionNav({ current }: { current: 'retail' | 'wholesale' }) {
  return <nav aria-label="Shop sections" className="mx-auto max-w-[1440px] px-4 pt-7 sm:px-6 lg:px-8">
    <div className={styles.categories}>
      <Link href="/shop" aria-current={current === 'retail' ? 'page' : undefined} className={styles.categoryButton}>Retail shop</Link>
      <Link href="/shop/wholesale" aria-current={current === 'wholesale' ? 'page' : undefined} className={styles.categoryButton}>Wholesale shop</Link>
    </div>
  </nav>;
}
