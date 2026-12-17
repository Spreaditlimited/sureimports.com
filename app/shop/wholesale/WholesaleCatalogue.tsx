'use client';

import { useMemo, useState } from 'react';
import CatalogueSearch from '@/components/catalogue/CatalogueSearch';
import type { WholesaleOffer } from '@/lib/shop/wholesale/catalogue';
import WholesaleOfferCard from './WholesaleOfferCard';
import styles from './WholesaleStorefront.module.css';
import { SlidersHorizontal, X } from 'lucide-react';
import {
  wholesaleMemoryLabel,
  wholesaleStorageGb,
} from '@/lib/shop/wholesale/storefront';

const storage = (value: string) =>
  value.split('+')[1]?.trim().toUpperCase() || '';
export default function WholesaleCatalogue({
  offers,
  initialBrand = 'all',
}: {
  offers: WholesaleOffer[];
  initialBrand?: string;
}) {
  const [search, setSearch] = useState('');
  const [submitted, setSubmitted] = useState('');
  const [brand, setBrand] = useState(initialBrand);
  const brands = [...new Set(offers.map((offer) => offer.brand))];
  function chooseBrand(value: string) {
    setBrand(value);
    const url = new URL(window.location.href);
    if (value === 'all') url.searchParams.delete('brand');
    else url.searchParams.set('brand', value);
    window.history.replaceState(
      null,
      '',
      `${url.pathname}${url.search}${url.hash}`,
    );
  }
  function clearFilters() {
    setSearch('');
    setSubmitted('');
    chooseBrand('all');
    setRam('all');
    setCapacity('all');
    setMaxPrice('');
    setSort('recommended');
  }
  const [ram, setRam] = useState('all');
  const [capacity, setCapacity] = useState('all');
  const [maxPrice, setMaxPrice] = useState('');
  const [sort, setSort] = useState('recommended');
  const recommendedOrder = useMemo(
    () => new Map(offers.map((offer, index) => [offer.offerId, index])),
    [offers],
  );
  const ramOptions = useMemo(
    () =>
      [...new Set(offers.map((o) => o.ramStorage.split('+')[0]))].sort(
        (a, b) => Number(a) - Number(b),
      ),
    [offers],
  );
  const storageOptions = useMemo(
    () =>
      [...new Set(offers.map((o) => storage(o.ramStorage)))].sort(
        (a, b) => wholesaleStorageGb(a) - wholesaleStorageGb(b),
      ),
    [offers],
  );
  const filtered = useMemo(
    () =>
      offers
        .filter((offer) => {
          const text =
            `${offer.model} ${offer.ramStorage} ${wholesaleMemoryLabel(offer.ramStorage)} ${offer.brand} ${offer.offerId}`.toLowerCase();
          return (
            (!submitted ||
              submitted
                .toLowerCase()
                .split(/\s+/)
                .every((term) => text.includes(term))) &&
            (brand === 'all' || offer.brand === brand) &&
            (ram === 'all' || offer.ramStorage.split('+')[0] === ram) &&
            (capacity === 'all' || storage(offer.ramStorage) === capacity) &&
            (!maxPrice ||
              (offer.cartonNgn !== null && offer.cartonNgn <= Number(maxPrice)))
          );
        })
        .sort((a, b) => {
          if (sort === 'recommended')
            return (
              (recommendedOrder.get(a.offerId) ?? Infinity) -
              (recommendedOrder.get(b.offerId) ?? Infinity)
            );
          if (sort === 'model')
            return (
              a.model.localeCompare(b.model) ||
              a.ramStorage.localeCompare(b.ramStorage)
            );
          if (a.cartonNgn === null)
            return b.cartonNgn === null ? a.model.localeCompare(b.model) : 1;
          if (b.cartonNgn === null) return -1;
          return sort === 'price-high'
            ? b.cartonNgn - a.cartonNgn
            : a.cartonNgn - b.cartonNgn;
        }),
    [offers, submitted, brand, ram, capacity, maxPrice, sort, recommendedOrder],
  );

  const hasFilters = Boolean(
    submitted ||
      brand !== 'all' ||
      ram !== 'all' ||
      capacity !== 'all' ||
      maxPrice,
  );
  return (
    <section
      id="wholesale-offers"
      className={`${styles.container} ${styles.catalogue}`}
      aria-labelledby="wholesale-catalogue-title"
    >
      <div className={styles.sectionHeading}>
        <div>
          <p className={styles.eyebrow}>The complete range</p>
          <h2 id="wholesale-catalogue-title">Find your next carton</h2>
          <p className={styles.sectionDescription}>
            Compare the exact model and memory option. Prices shown are
            indicative for 20 phones of one offer.
          </p>
        </div>
        <a href="#wholesale-buying-guide">How wholesale works</a>
      </div>
      <div className={styles.searchToolbar}>
        <CatalogueSearch
          label="Search wholesale phones"
          placeholder="Search model or memory…"
          value={search}
          onChange={setSearch}
          onClear={() => {
            setSearch('');
            setSubmitted('');
          }}
          action="/shop/wholesale"
          onSubmit={(event) => {
            event.preventDefault();
            setSubmitted(search.trim());
          }}
        />
        <label className={styles.sortLabel}>
          Order by
          <select
            value={sort}
            onChange={(event) => setSort(event.target.value)}
          >
            <option value="recommended">Recommended</option>
            <option value="price-low">Lowest carton price</option>
            <option value="price-high">Highest carton price</option>
            <option value="model">Model name</option>
          </select>
        </label>
      </div>
      <div className={styles.catalogueControls}>
        <div
          className={styles.brandFilters}
          role="group"
          aria-label="Wholesale phone brands"
        >
          {['all', ...brands].map((value) => (
            <button
              key={value}
              type="button"
              aria-pressed={brand === value}
              onClick={() => chooseBrand(value)}
            >
              {value === 'all' ? 'All brands' : value}
            </button>
          ))}
        </div>
        <details className={styles.moreFilters}>
          <summary>
            <SlidersHorizontal size={16} aria-hidden="true" /> Memory &amp;
            budget
            {(ram !== 'all' || capacity !== 'all' || maxPrice) && (
              <span className={styles.filterDot} />
            )}
          </summary>
          <div className={styles.filterFields}>
            <label>
              RAM
              <select
                value={ram}
                onChange={(event) => setRam(event.target.value)}
              >
                <option value="all">Any RAM</option>
                {ramOptions.map((v) => (
                  <option key={v} value={v}>
                    {v}GB RAM
                  </option>
                ))}
              </select>
            </label>
            <label>
              Storage
              <select
                value={capacity}
                onChange={(event) => setCapacity(event.target.value)}
              >
                <option value="all">Any storage</option>
                {storageOptions.map((v) => (
                  <option key={v}>{v}</option>
                ))}
              </select>
            </label>
            <label>
              Maximum carton price (₦)
              <input
                value={maxPrice}
                onChange={(event) => setMaxPrice(event.target.value)}
                type="number"
                min="0"
                step="1000"
                placeholder="Any price"
              />
            </label>
          </div>
        </details>
      </div>
      <div className={styles.results}>
        <p role="status" aria-live="polite">
          {filtered.length} {filtered.length === 1 ? 'offer' : 'offers'}
          {hasFilters ? ` of ${offers.length}` : ''}
          {submitted ? ` matching “${submitted}”` : ''}
        </p>
        {hasFilters && (
          <button type="button" onClick={clearFilters}>
            <X size={14} aria-hidden="true" /> Clear filters
          </button>
        )}
      </div>
      {filtered.length ? (
        <div className={styles.offerGrid}>
          {filtered.map((offer) => (
            <WholesaleOfferCard key={offer.offerId} offer={offer} />
          ))}
        </div>
      ) : (
        <div className={styles.empty}>
          <h3>No offers match your filters.</h3>
          <p>Try another model, memory option or budget.</p>
          <button type="button" onClick={clearFilters}>
            Clear filters
          </button>
        </div>
      )}
      <p className={styles.catalogueNote}>
        Mix different offers to reach 20 phones. We confirm supplier stock, your
        chosen mix, delivery and the final itemised quote before payment.
      </p>
    </section>
  );
}
