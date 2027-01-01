/** Shipping-only route presentation. Purchasing orders retain their own pricing snapshots. */
export type ShippingMeasureKind = 'ACTUAL_KG' | 'VOLUMETRIC_KG' | 'CBM';
export type ShippingOnlyPlan = {
  pidShippingPlan: string;
  shippingPlanName: string;
  shippingPlanRate: number;
  shippingPlanUnit: 'KG' | 'CBM';
  shippingPlanCurrency: 'USD' | 'NGN';
  measurementKind: ShippingMeasureKind;
};
export type ShippingOnlyCountry = {
  pidCountry: string;
  countryName: string;
  shippingPlans: ShippingOnlyPlan[];
};
type StoredCountry = {
  pidCountry: string;
  countryName: string | null;
  status?: string | null;
  shippingPlans: {
    pidShippingPlan: string;
    shippingPlanName: string | null;
    shippingPlanRate: number | null;
    shippingPlanUnit?: string | null;
    status?: string | null;
  }[];
};
const nameKey = (s: string) => s.trim().toLowerCase().replace(/[_-]+/g, ' ');
export const isSeaPlan = (s: string) => nameKey(s) === 'sea shipping';
function enabled(status?: string | null) {
  return ![
    'inactive',
    'disabled',
    'deleted',
    'archived',
    'draft',
    '0',
  ].includes(
    String(status || '')
      .trim()
      .toLowerCase(),
  );
}
export function shippingOnlyCountries(
  countries: StoredCountry[],
  nigeriaSeaRate: unknown,
): ShippingOnlyCountry[] {
  return countries
    .flatMap((country) => {
      if (!country.countryName?.trim() || !enabled(country.status)) return [];
      const destination = nameKey(country.countryName);
      const shippingPlans = country.shippingPlans.flatMap((plan) => {
        if (!plan.shippingPlanName?.trim() || !enabled(plan.status)) return [];
        const sea = isSeaPlan(plan.shippingPlanName);
        const nigeriaSea = destination === 'nigeria' && sea;
        const rate = Number(
          nigeriaSea ? nigeriaSeaRate : plan.shippingPlanRate,
        );
        if (!Number.isFinite(rate) || rate <= 0) return [];
        // Ghana's CBM price must be configured as CBM; never reinterpret an old KG rate.
        if (
          destination === 'ghana' &&
          sea &&
          plan.shippingPlanUnit?.toUpperCase() !== 'CBM'
        )
          return [];
        const cbm =
          sea && (nigeriaSea || plan.shippingPlanUnit?.toUpperCase() === 'CBM');
        const measurementKind: ShippingMeasureKind = cbm
          ? 'CBM'
          : destination === 'nigeria'
            ? 'ACTUAL_KG'
            : 'VOLUMETRIC_KG';
        return [
          {
            pidShippingPlan: plan.pidShippingPlan,
            shippingPlanName: plan.shippingPlanName,
            shippingPlanRate: rate,
            shippingPlanUnit: cbm ? ('CBM' as const) : ('KG' as const),
            shippingPlanCurrency: nigeriaSea
              ? ('NGN' as const)
              : ('USD' as const),
            measurementKind,
          },
        ];
      });
      return shippingPlans.length
        ? [
            {
              pidCountry: country.pidCountry,
              countryName: country.countryName.trim(),
              shippingPlans,
            },
          ]
        : [];
    })
    .sort((a, b) =>
      nameKey(a.countryName) === 'nigeria'
        ? -1
        : nameKey(b.countryName) === 'nigeria'
          ? 1
          : a.countryName.localeCompare(b.countryName, 'en'),
    );
}
export function shipmentMeasurement(plan?: ShippingOnlyPlan, countryName = '') {
  const kind = plan?.measurementKind;
  if (kind === 'CBM')
    return {
      label: 'Estimated packed volume (CBM)',
      placeholder: 'e.g. 0.2',
      unit: 'CBM',
      helper:
        nameKey(countryName) === 'nigeria'
          ? 'Minimum sea shipment: 0.1 CBM. We recommend at least 0.2 CBM. Enter the total packed volume of all your goods.'
          : nameKey(countryName) === 'ghana'
            ? 'Ghana sea route: Accra. Enter the total packed volume of all your goods in cubic metres (CBM).'
            : 'Enter the total packed volume of all your goods in cubic metres (CBM).',
    };
  if (kind === 'ACTUAL_KG')
    return {
      label: 'Estimated packed weight (kg)',
      placeholder: 'e.g. 15',
      unit: 'kg',
      helper:
        'Enter the total actual weight including packaging. There is no minimum weight for this air service.',
    };
  if (kind === 'VOLUMETRIC_KG')
    return {
      label: 'Estimated chargeable weight (kg)',
      placeholder: 'e.g. 15',
      unit: 'kg',
      helper:
        'This route uses chargeable / volumetric weight in kilograms, not CBM. Use the carrier’s measurement. Include packed dimensions in your notes so the warehouse can confirm it.',
    };
  return {
    label: 'Shipment measurement',
    placeholder: 'Choose a shipping plan first',
    unit: '',
    helper:
      'Choose your destination and shipping plan to see the correct measurement.',
  };
}
export function validateShipmentMeasurement(
  value: unknown,
  plan: ShippingOnlyPlan,
  countryName: string,
): string {
  if (typeof value !== 'string' || !/^\d+(?:\.\d{1,6})?$/.test(value.trim()))
    throw new Error(
      'Enter a positive shipment measurement using numbers only.',
    );
  const amount = Number(value.trim());
  if (!Number.isFinite(amount) || amount <= 0 || amount > 1000000)
    throw new Error(
      'Enter a shipment measurement greater than zero and no more than 1,000,000.',
    );
  if (
    nameKey(countryName) === 'nigeria' &&
    plan.measurementKind === 'CBM' &&
    amount < 0.1
  )
    throw new Error('The minimum sea shipment to Nigeria is 0.1 CBM.');
  return String(amount);
}
export function shippingOnlyRateLabel(plan: ShippingOnlyPlan) {
  return `${new Intl.NumberFormat('en-NG', { style: 'currency', currency: plan.shippingPlanCurrency, maximumFractionDigits: 2 }).format(plan.shippingPlanRate)} / ${plan.shippingPlanUnit === 'CBM' ? 'CBM' : 'kg'}`;
}
