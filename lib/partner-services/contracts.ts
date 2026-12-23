import { z } from 'zod';

export const services = [
  'BUY_FROM_CHINESE_WEBSITES',
  'SHIPPING_ONLY',
  'RETAIL_SHOP',
] as const;
export const serviceSchema = z.enum(services);
export type PartnerService = z.infer<typeof serviceSchema>;
export const environmentSchema = z.enum(['TEST', 'LIVE']);
export const countrySchema = z.literal('NG', { errorMap: () => ({ message: 'The partner programme is currently available only in Nigeria.' }) });
export const currencySchema = z.enum(['NGN', 'USD', 'GBP']);
export const referenceSchema = z
  .string()
  .regex(
    /^[A-Za-z0-9][A-Za-z0-9_.:-]{2,119}$/,
    'Use an opaque job reference, not customer details.',
  );
export const positiveQuantitySchema = z
  .string()
  .regex(/^(?:0|[1-9]\d{0,8})(?:\.\d{1,4})?$/)
  .refine((v) => Number(v) > 0, 'Quantity must be positive.');
const minor = z.number().int().min(0).max(Number.MAX_SAFE_INTEGER);
const positiveMinor = minor.refine((v) => v > 0);

export const businessContactSchema = z
  .object({
    name: z.string().trim().min(1).max(191),
    email: z.string().trim().email().max(191),
    phone: z.string().trim().min(7).max(32),
  })
  .strict();
export const receivingAddressSchema = z
  .object({
    line1: z.string().trim().min(5).max(191),
    line2: z.string().trim().max(191).optional(),
    city: z.string().trim().min(1).max(80),
    region: z.string().trim().max(80).optional(),
    postalCode: z.string().trim().max(24).optional(),
    country: countrySchema,
  })
  .strict();

export const shippingTariffSchema = z
  .object({
    service: z.enum(['BUY_FROM_CHINESE_WEBSITES', 'SHIPPING_ONLY']),
    country: countrySchema,
    method: z.enum(['NORMAL', 'SPECIAL', 'EXPRESS', 'SEA']),
    unit: z.enum(['KG', 'CBM', 'PHONE', 'LAPTOP']),
    currency: currencySchema,
    amountMinor: positiveMinor,
    enabled: z.boolean().default(true),
  })
  .strict();
export const retailDiscountSchema = z
  .object({
    target: z.discriminatedUnion('type', [
      z
        .object({
          type: z.literal('PRODUCT'),
          value: z.string().trim().min(1).max(191),
        })
        .strict(),
      z
        .object({
          type: z.literal('CATEGORY'),
          value: z
            .string()
            .trim()
            .min(1)
            .max(80)
            .transform((s) => s.toLowerCase()),
        })
        .strict(),
      z.object({ type: z.literal('ALL') }).strict(),
    ]),
    currency: currencySchema,
    discount: z.discriminatedUnion('type', [
      z.object({ type: z.literal('FIXED'), amountMinor: minor }).strict(),
      z
        .object({
          type: z.literal('PERCENTAGE'),
          basisPoints: z.number().int().min(0).max(9999),
        })
        .strict(),
    ]),
  })
  .strict();
export const tariffKey = (r: z.infer<typeof shippingTariffSchema>) =>
  [r.service, r.country, r.method, r.unit].join(':');
export const discountKey = (r: z.infer<typeof retailDiscountSchema>) =>
  [r.currency, r.target.type, 'value' in r.target ? r.target.value : '*'].join(
    ':',
  );
const noDuplicateRules = <T>(rows: T[], key: (row: T) => string) =>
  new Set(rows.map(key)).size === rows.length;
export const pricingOverridesSchema = z
  .object({
    procurement: z
      .object({ serviceChargeBps: z.number().int().min(0).max(10000) })
      .strict()
      .optional(),
    shipping: z
      .array(shippingTariffSchema)
      .max(200)
      .refine(
        (rows) => noDuplicateRules(rows, tariffKey),
        'Duplicate shipping tariff.',
      )
      .optional(),
    retail: z
      .object({
        discounts: z
          .array(retailDiscountSchema)
          .max(500)
          .refine(
            (rows) => noDuplicateRules(rows, discountKey),
            'Duplicate retail discount.',
          ),
      })
      .strict()
      .optional(),
  })
  .strict();
export const pricingRulesSchema = pricingOverridesSchema
  .extend({ schemaVersion: z.literal(1) })
  .strict();
export type PricingRules = z.infer<typeof pricingRulesSchema>;

const productSchema = z
  .object({
    name: z.string().trim().min(2).max(120),
    supplierUrl: z
      .string()
      .url()
      .max(2000)
      .refine(
        (v) => new URL(v).protocol === 'https:',
        'Use an HTTPS supplier link.',
      ),
    unitPrice: positiveQuantitySchema,
    quantity: z.number().int().min(1).max(100000),
    classification: z.enum(['PHONE', 'LAPTOP', 'OTHER']),
    measurementPerItem: positiveQuantitySchema.optional(),
    specification: z.string().trim().min(2).max(1500),
  })
  .strict();
// Delivery address and business ownership come from the authenticated account, never a job payload.
export const partnerJobSchema = z.discriminatedUnion('service', [
  z
    .object({
      service: z.literal('BUY_FROM_CHINESE_WEBSITES'),
      externalReference: referenceSchema,
      destinationCountry: countrySchema,
      shippingPlanId: z.string().min(1).max(191),
      supplierCurrency: z.enum(['CNY', 'USD', 'NGN']),
      goodsCategory: z.enum([
        'OTHER',
        'BATTERY_GOODS',
        'RAW_BATTERIES',
        'LIQUID_GAS_POWDER',
      ]),
      products: z.array(productSchema).min(1).max(50),
    })
    .strict(),
  z
    .object({
      service: z.literal('SHIPPING_ONLY'),
      externalReference: referenceSchema,
      destinationCountry: countrySchema,
      shippingPlanId: z.string().min(1).max(191),
      estimatedQuantity: positiveQuantitySchema,
      unit: z.enum(['KG', 'CBM']),
      description: z.string().trim().min(3).max(2000),
    })
    .strict(),
  z
    .object({
      service: z.literal('RETAIL_SHOP'),
      externalReference: referenceSchema,
      items: z
        .array(
          z
            .object({
              productId: z.string().min(1).max(191),
              quantity: z.number().int().min(1).max(999),
            })
            .strict(),
        )
        .min(1)
        .max(100)
        .refine(
          (rows) => new Set(rows.map((r) => r.productId)).size === rows.length,
          'Adjust quantity instead of repeating a product.',
        ),
    })
    .strict(),
]);
export type PartnerJob = z.infer<typeof partnerJobSchema>;
