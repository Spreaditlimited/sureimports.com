import 'server-only';
import { ShieldCheck } from 'lucide-react';
import { CommerceCopy } from '@/components/commerce/CommerceContent';
import licence from '@/config/ncc-licence.json';
import styles from './NccShopTrust.module.css';

export default function NccShopTrust({
  compact = false,
}: {
  compact?: boolean;
}) {
  return (
    <aside
      className={`${styles.panel}${compact ? ` ${styles.compact}` : ''}`}
      aria-label="NCC licence and phone registration"
    >
      <div className={styles.benefit}>
        <ShieldCheck size={28} strokeWidth={1.5} aria-hidden="true" />
        <div>
          <p className={styles.title}>
            <CommerceCopy
              document="trust.ncc"
              field="heading"
              fallback="Your phone’s NCC registration is on us."
            />
          </p>
          <p className={styles.description}>
            <CommerceCopy
              document="trust.ncc"
              field="description"
              fallback="Sure Imports registers the phones we import with the NCC at no extra cost."
            />
          </p>
        </div>
      </div>
      <div className={styles.licence}>
        <p>{licence.licensee}</p>
        <p>
          NCC licence <strong>{licence.licenceNumber}</strong>
        </p>
        <p>{licence.licenceType}</p>
      </div>
    </aside>
  );
}
