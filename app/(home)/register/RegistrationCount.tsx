import { UsersRound } from 'lucide-react';
import { trainingRegistrationCount } from '@/lib/training/registration-count';
import styles from './register.module.css';

export default async function RegistrationCount({
  previewTotal,
}: {
  previewTotal?: number;
}) {
  const total =
    process.env.NODE_ENV === 'development' && previewTotal !== undefined
      ? previewTotal
      : await trainingRegistrationCount();
  if (total === null || total < 1) return null;
  return (
    <div className={styles.registrationCount}>
      <span className={styles.registrationCountIcon} aria-hidden="true">
        <UsersRound size={22} strokeWidth={1.6} />
      </span>
      <strong className={styles.registrationCountValue}>
        {total.toLocaleString('en-NG')}
      </strong>
      <p className={styles.registrationCountLabel}>
        <span>
          {total === 1 ? 'person registered' : 'people registered'}
        </span>
        <span>for our free import training</span>
      </p>
    </div>
  );
}
