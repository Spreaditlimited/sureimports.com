'use client';

import { DisclosureSummary } from '@/components/ui/disclosure';
import {
  CommerceCopy,
  CommerceLiteral,
} from '@/components/commerce/CommerceContent';
import { useEffect, useState, type ReactNode } from 'react';
import {
  Sheet,
  SheetTrigger,
  SheetContent,
  SheetTitle,
  SheetDescription,
  SheetClose,
} from '@/components/ui/sheet';
import { SlidersHorizontal, X } from 'lucide-react';
import CatalogueSearch from '@/components/catalogue/CatalogueSearch';
import VehiclePicker from '@/components/vehicles/VehiclePicker';
import type { PublicVehicle } from '@/lib/vehicles/data';
import {
  emptyFilters,
  parseVehicleQuery,
  sorts,
  uses,
  vehicleBrand,
  type VehicleFilters,
} from '@/lib/vehicles/search';
import { naira } from '@/lib/vehicles/policy';
export default function VehicleSearchFilters({
  models,
  filters,
  onChange,
  count,
  children,
}: {
  models: PublicVehicle[];
  filters: VehicleFilters;
  onChange: (patch: Partial<VehicleFilters>) => void;
  count: number;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState(filters.q);
  useEffect(() => {
    setSearchQuery(filters.q);
  }, [filters.q]);
  const [tray, setTray] = useState<HTMLDivElement | null>(null);
  const picker = (
    key: keyof VehicleFilters,
    label: string,
    options: readonly (readonly [string, string])[],
    all = 'Any',
    portalContainer?: HTMLElement | null,
  ) => (
    <VehiclePicker
      portalContainer={portalContainer}
      label={label}
      value={filters[key] || 'all'}
      onValueChange={(value) =>
        onChange({ [key]: value === 'all' ? '' : value })
      }
      options={[
        { value: 'all', label: all },
        ...options.map(([value, label]) => ({ value, label })),
      ]}
    />
  );
  const query = parseVehicleQuery(filters.q);
  const commercial =
    !!(filters.body || filters.cargo) ||
    /Cargo/.test(filters.category) ||
    ['delivery', 'cold-chain', 'passengers'].includes(filters.use) ||
    query.tokens.some((t) =>
      [
        'cargo',
        'truck',
        'van',
        'delivery',
        'deliveries',
        'refrigerated',
        'freight',
      ].includes(t),
    );
  const labels: Record<keyof VehicleFilters, string> = {
    q: 'Search',
    category: 'Type',
    brand: 'Brand',
    use: 'Use',
    maxPrice: 'Landed budget',
    seats: 'Minimum seats',
    range: 'Minimum range',
    battery: 'Minimum battery',
    powertrain: 'Powertrain',
    maxLength: 'Maximum length',
    cargo: 'Minimum cargo volume',
    body: 'Cargo body',
    sort: 'Sort',
  };
  const active = (Object.keys(filters) as (keyof VehicleFilters)[]).filter(
    (k) => k !== 'sort' && filters[k],
  );
  const display = (key: keyof VehicleFilters) =>
    key === 'maxPrice'
      ? naira(Number(filters[key]))
      : key === 'use'
        ? uses.find(([value]) => value === filters[key])?.[1] || filters[key]
        : `${filters[key]}${key === 'range' ? ' km' : key === 'battery' ? ' kWh' : key === 'maxLength' ? ' mm' : key === 'cargo' ? ' m³' : ''}`;
  const panel = (container?: HTMLElement | null) => {
    const panelPicker = (
      key: keyof VehicleFilters,
      label: string,
      options: readonly (readonly [string, string])[],
      all = 'Any',
    ) => picker(key, label, options, all, container);
    return (
      <div className="vehicle-filter-fields">
        {' '}
        <div className="vehicle-discovery-primary">
          {panelPicker(
            'category',
            'Vehicle type',
            [...new Set(models.map((m) => m.category))].map((c) => [c, c]),
            'All vehicle types',
          )}
          {panelPicker(
            'brand',
            'Brand',
            [...new Set(models.map(vehicleBrand))].sort().map((b) => [b, b]),
            'All brands',
          )}
          <label className="vehicle-field">
            <CommerceCopy
              document="ui.app.cars.VehicleSearchFilters"
              field="text_9aab4580"
              fallback="Maximum landed budget (₦){s0}"
              slots={{
                s0: (
                  <input
                    type="number"
                    min="1"
                    step="any"
                    inputMode="numeric"
                    value={filters.maxPrice}
                    placeholder="e.g. 30000000"
                    onChange={(e) => onChange({ maxPrice: e.target.value })}
                  />
                ),
              }}
            />
          </label>
          {panelPicker('use', 'What will you use it for?', uses, 'Any use')}
        </div>
        <details className="vehicle-discovery-more">
          <DisclosureSummary>
            <CommerceCopy
              document="ui.app.cars.VehicleSearchFilters"
              field="text_69fab1da"
              fallback="{s0} More filters {s1}"
              slots={{
                s0: <SlidersHorizontal size={17} aria-hidden="true" />,
                s1: (
                  <span>
                    <CommerceCopy
                      document="ui.app.cars.VehicleSearchFilters"
                      field="text_795e4c69"
                      fallback="Seats, range, size & cargo"
                    />
                  </span>
                ),
              }}
            />
          </DisclosureSummary>
          <div className="vehicle-discovery-secondary">
            {panelPicker('seats', 'Minimum seats', [
              ['2', '2+ seats'],
              ['4', '4+ seats'],
              ['5', '5+ seats'],
              ['6', '6+ seats'],
              ['7', '7+ seats'],
              ['9', '9+ seats'],
            ])}
            {panelPicker('range', 'Minimum published range', [
              ['150', '150+ km'],
              ['250', '250+ km'],
              ['300', '300+ km'],
              ['400', '400+ km'],
              ['500', '500+ km'],
              ['600', '600+ km'],
            ])}
            {panelPicker('battery', 'Minimum battery capacity', [
              ['30', '30+ kWh'],
              ['40', '40+ kWh'],
              ['50', '50+ kWh'],
              ['60', '60+ kWh'],
              ['70', '70+ kWh'],
            ])}
            {panelPicker(
              'powertrain',
              'Powertrain',
              [...new Set(models.map((m) => m.powertrain))].map((p) => [p, p]),
              'All powertrains',
            )}
            {panelPicker(
              'maxLength',
              'Vehicle length',
              [
                ['3500', 'Up to 3.5 m · small city car'],
                ['4500', 'Up to 4.5 m'],
                ['5000', 'Up to 5 m'],
              ],
              'Any exterior length',
            )}
            {commercial && (
              <>
                {panelPicker(
                  'body',
                  'Cargo body',
                  [
                    ['box', 'Enclosed box'],
                    ['flatbed', 'Flatbed'],
                    ['fence', 'High-sided'],
                    ['refrigerated', 'Refrigerated'],
                  ],
                  'Any cargo body',
                )}
                {panelPicker('cargo', 'Minimum cargo volume', [
                  ['3', '3+ m³'],
                  ['5', '5+ m³'],
                  ['7', '7+ m³'],
                ])}
              </>
            )}
          </div>
          <p className="vehicle-discovery-help">
            <CommerceCopy
              document="ui.app.cars.VehicleSearchFilters"
              field="text_b7024af6"
              fallback="Cargo filters appear for commercial vehicle searches. Filters use published specifications; vehicles with missing values will not match. Charging hardware, payload, equipment and arrival dates are confirmed with your quotation."
            />
          </p>
        </details>
        <p className="vehicle-discovery-help">
          <CommerceCopy
            document="ui.app.cars.VehicleSearchFilters"
            field="text_acc4f080"
            fallback="Landed estimates include shipping, clearing, duties and taxes to Lagos. Indicative ranges depend on the final configuration."
          />
        </p>
      </div>
    );
  };
  return (
    <div className="vehicle-discovery">
      <div className="vehicle-search-results">
        <CatalogueSearch
          label="Search catalogue"
          placeholder="Search by brand or model…"
          value={searchQuery}
          onChange={setSearchQuery}
          onClear={() => {
            setSearchQuery('');
            onChange({ q: '' });
          }}
          onSubmit={(event) => {
            event.preventDefault();
            onChange({ q: searchQuery.trim() });
          }}
        />
        <div className="vehicle-catalogue-controls">
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <button className="vehicle-mobile-filters">
                <CommerceCopy
                  document="ui.app.cars.VehicleSearchFilters"
                  field="text_7c728f83"
                  fallback="{s0} Filters{s1}"
                  slots={{
                    s0: <SlidersHorizontal size={17} aria-hidden="true" />,
                    s1: active.length > 0 && <span>{active.length}</span>,
                  }}
                />
              </button>
            </SheetTrigger>
            <SheetContent
              side="left"
              ref={setTray}
              className="vehicle-filter-tray"
            >
              <div className="vehicle-tray-header">
                <SheetTitle>Filter vehicles</SheetTitle>
                <SheetDescription>
                  Find the right vehicle for your needs and budget.
                </SheetDescription>
              </div>
              <div className="vehicle-tray-body">{panel(tray)}</div>
              <div className="vehicle-tray-footer">
                <button onClick={() => onChange(emptyFilters)}>
                  <CommerceCopy
                    document="ui.app.cars.VehicleSearchFilters"
                    field="text_797a9445"
                    fallback="Clear all"
                  />
                </button>
                <SheetClose asChild>
                  <button className="vehicle-button">
                    <CommerceCopy
                      document="ui.app.cars.VehicleSearchFilters"
                      field="text_1dbcab7f"
                      fallback="Show {s0} {s1}"
                      slots={{
                        s0: count,
                        s1: count === 1 ? 'vehicle' : 'vehicles',
                      }}
                    />
                  </button>
                </SheetClose>
              </div>
            </SheetContent>
          </Sheet>
          <p
            className="vehicle-result-count"
            aria-live="polite"
            aria-atomic="true"
          >
            {
              <CommerceLiteral
                document="ui.app.cars.VehicleSearchFilters"
                value={count}
              />
            }{' '}
            {count === 1 ? 'vehicle' : 'vehicles'}
          </p>
          <VehiclePicker
            label="Sort vehicles"
            value={filters.sort}
            onValueChange={(sort) => onChange({ sort })}
            options={sorts.map(([value, label]) => ({ value, label }))}
          />
        </div>
        {(query.maxPrice !== null ||
          query.seats !== null ||
          query.range !== null) && (
          <p className="vehicle-search-interpretation">
            <CommerceCopy
              document="ui.app.cars.VehicleSearchFilters"
              field="text_4097dde3"
              fallback="From your search: {s0}."
              slots={{
                s0: [
                  query.maxPrice !== null
                    ? `maximum landed budget ${naira(query.maxPrice)}`
                    : null,
                  query.seats ? `${query.seats}+ seats` : null,
                  query.range
                    ? `${query.strictRange ? 'over' : 'at least'} ${query.range} km published range`
                    : null,
                ]
                  .filter(Boolean)
                  .join(' · '),
              }}
            />
          </p>
        )}
        {active.length > 0 && (
          <div className="vehicle-filter-chips" aria-label="Active filters">
            {active.map((key) => (
              <button
                key={key}
                onClick={() => onChange({ [key]: '' })}
                aria-label={`Remove ${labels[key]} filter`}
              >
                <span>
                  <CommerceCopy
                    document="ui.app.cars.VehicleSearchFilters"
                    field="text_7ddbf756"
                    fallback="{s0}: {s1}"
                    slots={{
                      s0: labels[key],
                      s1: display(key),
                    }}
                  />
                </span>
                <X size={14} aria-hidden="true" />
              </button>
            ))}
            <button
              className="vehicle-clear-filters"
              onClick={() => onChange(emptyFilters)}
            >
              <CommerceCopy
                document="ui.app.cars.VehicleSearchFilters"
                field="text_797a9445"
                fallback="Clear all"
              />
            </button>
          </div>
        )}
        {
          <CommerceLiteral
            document="ui.app.cars.VehicleSearchFilters"
            value={children}
          />
        }
      </div>
    </div>
  );
}
