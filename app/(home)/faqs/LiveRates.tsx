import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import styles from './faqs.module.css';
import RateTicker from './RateTicker';

type Rate = { label: string; amount: number; currency: string; unit: string };
const number = (value: number) =>
  value.toLocaleString('en-NG', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
export default function LiveRates({
  financial,
  rates,
}: {
  financial?: {
    exNairaToYuan: string | null;
    service_charge: string | null;
  } | null;
  rates: Rate[];
}) {
  const rmb = Number(financial?.exNairaToYuan);
  const fee =
    financial?.service_charge == null ? NaN : Number(financial.service_charge);
  return (
    <section
      id="nigeria-rates"
      className={styles.liveRates}
      aria-label="Current exchange rate, purchasing fee and Nigeria shipping rates"
    >
      <header className={styles.tickerHeading}>
        <span>
          <i aria-hidden="true" /> LIVE RATES
        </span>
        <Link href="/shipping-rate">
          Shipping details <ArrowUpRight size={12} aria-hidden="true" />
        </Link>
      </header>
      <RateTicker>
        <dl className={styles.rateTicker}>
          <div data-tone="rmb">
            <dt>RMB / NGN</dt>
            <dd>
              {Number.isFinite(rmb) && rmb > 0 ? (
                <>
                  ₦{number(rmb)}
                  <small> / RMB</small>
                </>
              ) : (
                <small>See order breakdown</small>
              )}
            </dd>
          </div>
          <div data-tone="fee">
            <dt>Purchasing fee</dt>
            <dd>
              {Number.isFinite(fee) && fee >= 0 ? (
                <>
                  {fee.toLocaleString('en-NG', { maximumFractionDigits: 2 })}%
                  <small> of goods value</small>
                </>
              ) : (
                <small>See order breakdown</small>
              )}
            </dd>
          </div>
          {rates.map((rate) => (
            <div
              key={rate.label}
              data-tone={rate.label.toLowerCase().replaceAll(' ', '-')}
            >
              <dt>{rate.label}</dt>
              <dd>
                {rate.currency === 'NGN' ? '₦' : 'US$'}
                {number(rate.amount)}
                <small> / {rate.unit}</small>
              </dd>
            </div>
          ))}
        </dl>
      </RateTicker>
    </section>
  );
}
