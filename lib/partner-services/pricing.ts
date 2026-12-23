import {
  pricingRulesSchema,
  pricingOverridesSchema,
  tariffKey,
  discountKey,
  type PricingRules,
} from './contracts';

function minor(value: number) {
  if (!Number.isSafeInteger(value) || value < 0)
    throw Error('Use a non-negative integer monetary amount in minor units.');
  return value;
}
function safe(value: bigint) {
  if (value < BigInt(0) || value > BigInt(Number.MAX_SAFE_INTEGER))
    throw Error('Amount exceeds supported limits.');
  return Number(value);
}
export function percentageAmount(amountMinor: number, basisPoints: number) {
  minor(amountMinor);
  if (!Number.isInteger(basisPoints) || basisPoints < 0 || basisPoints > 10000)
    throw Error('Invalid percentage.');
  return safe(
    (BigInt(amountMinor) * BigInt(basisPoints) + BigInt(5000)) / BigInt(10000),
  );
}
export function effectivePricing(
  base: unknown,
  overrides?: unknown,
): PricingRules {
  const plan = pricingRulesSchema.parse(base),
    own = pricingOverridesSchema.parse(overrides ?? {});
  const merge = <T>(original: T[], changes: T[], key: (row: T) => string) => [
    ...new Map([...original, ...changes].map((r) => [key(r), r])).values(),
  ];
  return pricingRulesSchema.parse({
    schemaVersion: 1,
    ...(own.procurement || plan.procurement
      ? { procurement: own.procurement ?? plan.procurement }
      : {}),
    ...(own.shipping || plan.shipping
      ? { shipping: merge(plan.shipping ?? [], own.shipping ?? [], tariffKey) }
      : {}),
    ...(own.retail || plan.retail
      ? {
          retail: {
            discounts: merge(
              plan.retail?.discounts ?? [],
              own.retail?.discounts ?? [],
              discountKey,
            ),
          },
        }
      : {}),
  });
}
// Authoritative supplier FX, tax policy and fulfilment remain in the Sure Imports service API.
export function procurementNetAmounts(input: {
  rules: PricingRules;
  productCostMinor: number;
  shippingMinor: number;
  chinaTransportMinor: number;
  vatBps: number;
}) {
  const rules = pricingRulesSchema.parse(input.rules);
  if (!rules.procurement)
    throw Error('Procurement pricing has not been configured.');
  const serviceChargeMinor = percentageAmount(
    input.productCostMinor,
    rules.procurement.serviceChargeBps,
  );
  const vatMinor = percentageAmount(serviceChargeMinor, input.vatBps);
  const totalMinor = safe(
    BigInt(minor(input.productCostMinor)) +
      BigInt(serviceChargeMinor) +
      BigInt(vatMinor) +
      BigInt(minor(input.shippingMinor)) +
      BigInt(minor(input.chinaTransportMinor)),
  );
  return {
    serviceChargeBps: rules.procurement.serviceChargeBps,
    serviceChargeMinor,
    vatMinor,
    totalMinor,
  };
}
export function shippingNetAmount(input: {
  rules: PricingRules;
  service: 'BUY_FROM_CHINESE_WEBSITES' | 'SHIPPING_ONLY';
  country: string;
  method: 'NORMAL' | 'SPECIAL' | 'EXPRESS' | 'SEA';
  unit: 'KG' | 'CBM' | 'PHONE' | 'LAPTOP';
  currency: 'NGN' | 'USD' | 'GBP';
  quantity: string;
}) {
  const rules = pricingRulesSchema.parse(input.rules);
  const rate = rules.shipping?.find(
    (r) =>
      r.service === input.service &&
      r.country === input.country &&
      r.method === input.method &&
      r.unit === input.unit &&
      r.currency === input.currency,
  );
  if (!rate?.enabled)
    throw Error('No approved partner shipping rate matches this request.');
  if (
    !/^(?:0|[1-9]\d{0,8})(?:\.\d{1,4})?$/.test(input.quantity) ||
    Number(input.quantity) <= 0
  )
    throw Error('Use a positive quantity with at most four decimal places.');
  if (
    ['PHONE', 'LAPTOP'].includes(input.unit) &&
    !Number.isSafeInteger(Number(input.quantity))
  )
    throw Error('Device quantities must be whole numbers.');
  const [whole, part = ''] = input.quantity.split('.');
  const units = BigInt(whole) * BigInt(10000) + BigInt(part.padEnd(4, '0'));
  const amountMinor = safe(
    (units * BigInt(rate.amountMinor) + BigInt(5000)) / BigInt(10000),
  );
  return {
    currency: rate.currency,
    unit: rate.unit,
    rateMinor: rate.amountMinor,
    quantity: input.quantity,
    amountMinor,
  };
}
export function retailNetAmounts(input: {
  rules: PricingRules;
  productId: string;
  category: string;
  currency: 'NGN' | 'USD' | 'GBP';
  unitMinor: number;
  quantity: number;
}) {
  minor(input.unitMinor);
  if (
    input.unitMinor === 0 ||
    !Number.isSafeInteger(input.quantity) ||
    input.quantity < 1 ||
    input.quantity > 999
  )
    throw Error('Invalid product price or quantity.');
  const rules = pricingRulesSchema.parse(input.rules);
  const matches = (rules.retail?.discounts ?? []).filter(
    (r) =>
      r.currency === input.currency &&
      (r.target.type === 'ALL' ||
        (r.target.type === 'PRODUCT' && r.target.value === input.productId) ||
        (r.target.type === 'CATEGORY' &&
          r.target.value === input.category.trim().toLowerCase())),
  );
  const priority = { PRODUCT: 3, CATEGORY: 2, ALL: 1 };
  const rule = matches.sort(
    (a, b) => priority[b.target.type] - priority[a.target.type],
  )[0];
  const allowanceMinor = !rule
    ? 0
    : rule.discount.type === 'FIXED'
      ? rule.discount.amountMinor
      : percentageAmount(input.unitMinor, rule.discount.basisPoints);
  if (allowanceMinor >= input.unitMinor)
    throw Error(
      'The configured discount would make this product free or negative. Review its pricing.',
    );
  const netUnitMinor = input.unitMinor - allowanceMinor;
  return {
    currency: input.currency,
    listUnitMinor: input.unitMinor,
    allowanceMinor,
    netUnitMinor,
    quantity: input.quantity,
    totalMinor: safe(BigInt(netUnitMinor) * BigInt(input.quantity)),
    commissionMinor: 0,
  };
}
