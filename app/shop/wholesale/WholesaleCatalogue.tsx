'use client';

import { DisclosureSummary } from '@/components/ui/disclosure';
import {
  CommerceCopy,
  CommerceLiteral,
  CommerceLink,
  CommerceImage,
} from '@/components/commerce/CommerceContent';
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
          <p className={styles.eyebrow}>
            <CommerceCopy
              document="ui.app.shop.wholesale.WholesaleCatalogue"
              field="text_4590578e"
              fallback="The complete range"
            />
          </p>
          <h2 id="wholesale-catalogue-title">
            <CommerceCopy
              document="ui.app.shop.wholesale.WholesaleCatalogue"
              field="text_a6b5176d"
              fallback="Find your next carton"
            />
          </h2>
          <p className={styles.sectionDescription}>
            <CommerceCopy
              document="ui.app.shop.wholesale.WholesaleCatalogue"
              field="text_4cc43a50"
              fallback="Compare the exact model and memory option. Prices shown are indicative for 20 phones of one offer."
            />
          </p>
        </div>
        <CommerceLink
          href="#wholesale-buying-guide"
          document="ui.app.shop.wholesale.WholesaleCatalogue"
          native
        >
          <CommerceCopy
            document="ui.app.shop.wholesale.WholesaleCatalogue"
            field="text_c00ad30f"
            fallback="How wholesale works"
          />
        </CommerceLink>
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
          <CommerceCopy
            document="ui.app.shop.wholesale.WholesaleCatalogue"
            field="text_5de4e2d9"
            fallback="Order by{s0}"
            slots={{
              s0: (
                <select
                  value={sort}
                  onChange={(event) => setSort(event.target.value)}
                >
                  <option value="recommended">
                    <CommerceCopy
                      document="ui.app.shop.wholesale.WholesaleCatalogue"
                      field="text_7865024c"
                      fallback="Recommended"
                    />
                  </option>
                  <option value="price-low">
                    <CommerceCopy
                      document="ui.app.shop.wholesale.WholesaleCatalogue"
                      field="text_c427af6b"
                      fallback="Lowest carton price"
                    />
                  </option>
                  <option value="price-high">
                    <CommerceCopy
                      document="ui.app.shop.wholesale.WholesaleCatalogue"
                      field="text_ec735bd7"
                      fallback="Highest carton price"
                    />
                  </option>
                  <option value="model">
                    <CommerceCopy
                      document="ui.app.shop.wholesale.WholesaleCatalogue"
                      field="text_9d25228d"
                      fallback="Model name"
                    />
                  </option>
                </select>
              ),
            }}
          />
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
          <DisclosureSummary>
            <CommerceCopy
              document="ui.app.shop.wholesale.WholesaleCatalogue"
              field="text_34ced1c6"
              fallback="{s0} Memory & budget{s1}"
              slots={{
                s0: <SlidersHorizontal size={16} aria-hidden="true" />,
                s1: (ram !== 'all' || capacity !== 'all' || maxPrice) && (
                  <span className={styles.filterDot} />
                ),
              }}
            />
          </DisclosureSummary>
          <div className={styles.filterFields}>
            <label>
              <CommerceCopy
                document="ui.app.shop.wholesale.WholesaleCatalogue"
                field="text_ace9de7a"
                fallback="RAM{s0}"
                slots={{
                  s0: (
                    <select
                      value={ram}
                      onChange={(event) => setRam(event.target.value)}
                    >
                      <option value="all">
                        <CommerceCopy
                          document="ui.app.shop.wholesale.WholesaleCatalogue"
                          field="text_d9bfbd75"
                          fallback="Any RAM"
                        />
                      </option>
                      {ramOptions.map((v) => (
                        <option key={v} value={v}>
                          <CommerceCopy
                            document="ui.app.shop.wholesale.WholesaleCatalogue"
                            field="text_cd685771"
                            fallback="{s0}GB RAM"
                            slots={{
                              s0: v,
                            }}
                          />
                        </option>
                      ))}
                    </select>
                  ),
                }}
              />
            </label>
            <label>
              <CommerceCopy
                document="ui.app.shop.wholesale.WholesaleCatalogue"
                field="text_b150aa7b"
                fallback="Storage{s0}"
                slots={{
                  s0: (
                    <select
                      value={capacity}
                      onChange={(event) => setCapacity(event.target.value)}
                    >
                      <option value="all">
                        <CommerceCopy
                          document="ui.app.shop.wholesale.WholesaleCatalogue"
                          field="text_45f54b4c"
                          fallback="Any storage"
                        />
                      </option>
                      {storageOptions.map((v) => (
                        <option key={v}>
                          {
                            <CommerceLiteral
                              document="ui.app.shop.wholesale.WholesaleCatalogue"
                              value={v}
                            />
                          }
                        </option>
                      ))}
                    </select>
                  ),
                }}
              />
            </label>
            <label>
              <CommerceCopy
                document="ui.app.shop.wholesale.WholesaleCatalogue"
                field="text_cb203f45"
                fallback="Maximum carton price (₦){s0}"
                slots={{
                  s0: (
                    <input
                      value={maxPrice}
                      onChange={(event) => setMaxPrice(event.target.value)}
                      type="number"
                      min="0"
                      step="1000"
                      placeholder="Any price"
                    />
                  ),
                }}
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
            <CommerceCopy
              document="ui.app.shop.wholesale.WholesaleCatalogue"
              field="text_5dc4793a"
              fallback="{s0} Clear filters"
              slots={{
                s0: <X size={14} aria-hidden="true" />,
              }}
            />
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
          <h3>
            <CommerceCopy
              document="ui.app.shop.wholesale.WholesaleCatalogue"
              field="text_55f2d366"
              fallback="No offers match your filters."
            />
          </h3>
          <p>
            <CommerceCopy
              document="ui.app.shop.wholesale.WholesaleCatalogue"
              field="text_da2759ac"
              fallback="Try another model, memory option or budget."
            />
          </p>
          <button type="button" onClick={clearFilters}>
            <CommerceCopy
              document="ui.app.shop.wholesale.WholesaleCatalogue"
              field="text_240d53c9"
              fallback="Clear filters"
            />
          </button>
        </div>
      )}
      <p className={styles.catalogueNote}>
        <CommerceCopy
          document="ui.app.shop.wholesale.WholesaleCatalogue"
          field="text_3fcce6f6"
          fallback="Mix different offers to reach 20 phones. We confirm supplier stock, your chosen mix, delivery and the final itemised quote before payment."
        />
      </p>
    </section>
  );
}
