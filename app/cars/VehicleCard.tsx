import Link from 'next/link';
import Image from 'next/image';
import { ArrowUpRight, Zap } from 'lucide-react';
import type { PublicVehicle } from '@/lib/vehicles/data';
import type { SearchVariant } from '@/lib/vehicles/search';
import { vehicleCardSummary } from '@/lib/vehicles/merchandising';
import { naira } from '@/lib/vehicles/policy';
import styles from './VehicleStorefront.module.css';

export default function VehicleCard({
  model,
  variants = model.variants,
  href = `/cars/models/${model.slug}`,
  budgetOverlap = false,
  compare,
}: {
  model: PublicVehicle;
  variants?: SearchVariant[];
  href?: string;
  budgetOverlap?: boolean;
  compare?: {
    checked: boolean;
    disabled: boolean;
    onChange: (checked: boolean) => void;
  };
}) {
  const summary = vehicleCardSummary(variants);
  return (
    <article className={styles.card}>
      <Link
        href={href}
        className={styles.cardImage}
        aria-label={`Explore ${model.name}`}
      >
        {model.images[0] ? (
          <Image
            src={model.images[0]}
            alt={model.name}
            fill
            sizes="(max-width: 639px) 90vw, (max-width: 1023px) 45vw, 400px"
          />
        ) : (
          <span className={styles.imageFallback}>{model.name}</span>
        )}
        <span className={styles.powertrain}>
          <Zap size={12} aria-hidden="true" />
          {model.powertrain}
        </span>
      </Link>
      <div className={styles.cardBody}>
        <p className={styles.category}>{model.category}</p>
        <Link href={href} className={styles.cardTitle}>
          <h3>
            {model.name}
            <ArrowUpRight size={18} aria-hidden="true" />
          </h3>
        </Link>
        <div className={styles.cardSpecs}>
          <span>
            {summary.range === null
              ? 'Specifications on request'
              : `Up to ${summary.range} km*`}
          </span>
          <span>
            {variants.length}{' '}
            {variants.length === 1 ? 'configuration' : 'configurations'}
            {variants.length < model.variants.length ? ' match' : ''}
          </span>
        </div>
        {budgetOverlap && (
          <p className={styles.budgetNote}>
            Lower estimate fits your budget; some configurations cost more.
          </p>
        )}
        <div className={styles.cardPricing}>
          <p>
            {summary.minimum === null
              ? 'Supplier pricing being confirmed'
              : summary.indicative
                ? 'Indicative landed price range'
                : 'Estimated landed price from'}
          </p>
          <strong>
            {summary.minimum === null
              ? 'Request a quotation'
              : summary.indicative && summary.maximum !== null
                ? `${naira(summary.minimum)} – ${naira(summary.maximum)}`
                : naira(summary.minimum)}
          </strong>
        </div>
        <div className={styles.cardActions}>
          <Link href={href}>
            Explore model <ArrowUpRight size={15} aria-hidden="true" />
          </Link>
          {compare && (
            <label>
              <input
                type="checkbox"
                aria-label={`Compare ${model.name}`}
                checked={compare.checked}
                disabled={compare.disabled}
                onChange={(event) => compare.onChange(event.target.checked)}
              />
              Compare
            </label>
          )}
        </div>
      </div>
    </article>
  );
}
