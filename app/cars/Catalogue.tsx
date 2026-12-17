'use client';
import { useState, useMemo } from 'react';
import dynamic from 'next/dynamic';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { X } from 'lucide-react';
import type { PublicVehicle } from '@/lib/vehicles/data';
import guides from '@/content/vehicle-guides/manifest.json';
import VehicleFaqs from './VehicleFaqs';
import VehicleSearchFilters from './VehicleSearchFilters';
import VehicleCard from './VehicleCard';
import {
  emptyFilters,
  readVehicleFilters,
  searchVehicles,
  type VehicleFilters,
} from '@/lib/vehicles/search';

// Comparison is an optional interaction. Load its dialog and controls only
// after a vehicle is selected, keeping ordinary catalogue visits lighter.
const VehicleComparison = dynamic(() => import('./VehicleComparison'), {
  ssr: false,
});

export default function Catalogue({ models }: { models: PublicVehicle[] }) {
  const params = useSearchParams();
  const filters = useMemo(() => readVehicleFilters(params), [params]);
  const [compare, setCompare] = useState<string[]>([]);
  const [showCompare, setShowCompare] = useState(false);
  const [compareVariants, setCompareVariants] = useState<
    Record<string, string>
  >({});
  const filtered = useMemo(
    () => searchVehicles(models, filters),
    [models, filters],
  );
  function changeFilters(patch: Partial<VehicleFilters>) {
    const next = { ...filters, ...patch };
    const search = new URLSearchParams();
    for (const [key, value] of Object.entries(next))
      if (value && !(key === 'sort' && value === 'relevance'))
        search.set(key, value);
    window.history.replaceState(
      null,
      '',
      `${window.location.pathname}${search.size ? '?' + search.toString() : ''}${window.location.hash}`,
    );
  }
  return (
    <div>
      <section id="range" className="vehicle-range">
        <div className="vehicle-section-heading">
          <div>
            <p className="vehicle-eyebrow">FIND YOUR FIT</p>
            <h2>Explore the vehicle range.</h2>
          </div>
          <p>
            From your everyday commute
            <br />
            to your next fleet expansion.
          </p>
        </div>
        <VehicleSearchFilters
          models={models}
          filters={filters}
          onChange={changeFilters}
          count={filtered.length}
        >
          <div className="vehicle-grid">
            {filtered.map(({ model: m, variants, budgetOverlap }) => {
              // The default collection links to each canonical model page. A
              // filtered match may deep-link to the matching configuration.
              const href = `/cars/models/${m.slug}${params.size ? `?configuration=${encodeURIComponent(variants[0].id)}` : ''}`;
              return (
                <VehicleCard
                  key={m.slug}
                  model={m}
                  variants={variants}
                  href={href}
                  budgetOverlap={budgetOverlap}
                  compare={{
                    checked: compare.includes(m.slug),
                    disabled: !compare.includes(m.slug) && compare.length === 3,
                    onChange: (checked) => {
                      if (checked)
                        setCompareVariants((current) => ({
                          ...current,
                          [m.slug]: variants[0].id,
                        }));
                      setCompare(
                        checked
                          ? [...compare, m.slug]
                          : compare.filter((slug) => slug !== m.slug),
                      );
                    },
                  }}
                />
              );
            })}
          </div>
          {!filtered.length && (
            <div className="vehicle-empty">
              <h3>No vehicles match these filters</h3>
              <p>
                Try a higher budget, fewer filters or another model name.
                Unconfirmed specifications and prices may limit the results.
              </p>
              <button
                className="vehicle-button"
                onClick={() => changeFilters(emptyFilters)}
              >
                Clear filters
              </button>
            </div>
          )}
        </VehicleSearchFilters>
        <p className="vehicle-footnote">
          *Supplier-stated range varies by configuration and test cycle. Actual
          range depends on load, route and driving conditions. Photographs may
          show different configurations; your quotation confirms the supplied
          vehicle.
        </p>
      </section>
      <section id="vehicle-how" className="vehicle-how">
        <div>
          <p className="vehicle-eyebrow">CHINA TO NIGERIA, MADE CLEAR</p>
          <h2>
            Your next vehicle.
            <br />A straightforward journey.
          </h2>
        </div>
        <ol>
          <li>
            <strong>Choose your configuration</strong>
            <p>
              Tell us what you need. We confirm the vehicle, availability and
              quotation.
            </p>
          </li>
          <li>
            <strong>Pay securely by bank transfer</strong>
            <p>
              Use the account on your order, upload proof and receive
              confirmation.
            </p>
          </li>
          <li>
            <strong>Follow it all the way home</strong>
            <p>See shipment milestones and receive updates through delivery.</p>
          </li>
        </ol>
      </section>
      <section
        className="vehicle-guides"
        id="ownership-guides"
        aria-labelledby="ownership-guides-title"
      >
        <p className="vehicle-eyebrow">OWNING AN EV IN NIGERIA</p>
        <h2 id="ownership-guides-title">
          Make the numbers work for your everyday life.
        </h2>
        <p>
          Understand charging, real electricity costs, generator and solar
          options, range and maintenance before choosing your vehicle.
        </p>
        <div className="vehicle-guide-grid">
          {guides.map((guide) => (
            <Link key={guide.slug} href={`/blog/${guide.slug}`}>
              <h3>{guide.title}</h3>
              <p>{guide.description}</p>
              <span>Read the guide →</span>
            </Link>
          ))}
        </div>
      </section>
      <VehicleFaqs />
      {compare.length > 0 && (
        <div className="vehicle-compare-bar">
          <span>{compare.length} of 3 selected</span>
          <button
            className="vehicle-button"
            onClick={() => setShowCompare(true)}
          >
            Compare models
          </button>
          <button aria-label="Clear comparison" onClick={() => setCompare([])}>
            <X />
          </button>
        </div>
      )}
      {compare.length > 0 && (
        <VehicleComparison
          models={models
            .filter((model) => compare.includes(model.slug))
            .map((model) => ({
              ...model,
              variants: [...model.variants].sort(
                (a, b) =>
                  Number(b.id === compareVariants[model.slug]) -
                  Number(a.id === compareVariants[model.slug]),
              ),
            }))}
          open={showCompare}
          onClose={() => setShowCompare(false)}
          onRemove={(slug) => {
            setCompare((current) => current.filter((value) => value !== slug));
            if (compare.length === 1) setShowCompare(false);
          }}
        />
      )}
    </div>
  );
}
