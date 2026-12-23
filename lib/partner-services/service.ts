import { createHash, randomUUID } from 'node:crypto';
import { Prisma } from '@prisma/client';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import {
  partnerJobSchema,
  pricingRulesSchema,
  countrySchema,
  businessContactSchema,
  receivingAddressSchema,
  type PartnerJob,
  type PricingRules,
} from './contracts';
import {
  procurementNetAmounts,
  shippingNetAmount,
  retailNetAmounts,
} from './pricing';
import { getProcurementOrderLifecycle } from '@/lib/procurement/orderLifecycle';
import { procurementProductValue } from '@/lib/procurement/productPricing';
import { destinationVatPercent } from '@/lib/procurement/destinationPolicy';
import { isShippingPlanAllowed } from '@/lib/procurement/shippingEligibility';
import { normalizeProcurementMinimumOrderNgn } from '@/lib/procurement/minimumOrder';
import { soldWarranty } from '@/lib/warranty/snapshot.mjs';
import { priceCart } from '@/lib/shop/policy';
import {
  initializeShopPaystack,
  verifyShopCheckout,
  processShopEffects,
} from '@/lib/shop/checkout';
import { startProcurementPayPalCheckout } from '@/lib/procurement/paypalCheckout';
import {
  createProcurementCheckout,
  findProcurementCheckout,
  verifyProcurementCheckout,
} from '@/lib/procurement/paystackCheckout';
export class PartnerServiceError extends Error {
  constructor(
    public code: string,
    message: string,
    public status = 409,
  ) {
    super(message);
  }
}
const json = (value: any) =>
  typeof value === 'string' ? JSON.parse(value) : value;
const digest = (v: unknown) =>
  createHash('sha256').update(JSON.stringify(v)).digest('hex');
const round = (value: number) => {
  const minor = Math.round(value * 100);
  if (!Number.isSafeInteger(minor) || minor < 0)
    throw new PartnerServiceError(
      'AMOUNT_INVALID',
      'The calculated amount is invalid.',
      422,
    );
  return minor;
};
const identity = z.object({
  accountId: z.string().min(1).max(80),
  coreCustomerReference: z.string().min(1).max(191),
});
const reference = z.string().min(1).max(80);
const categoryNames = {
  OTHER: 'Other Goods',
  BATTERY_GOODS: 'Goods with Battery',
  RAW_BATTERIES: 'Raw Batteries',
  LIQUID_GAS_POWDER: 'Liquids, Gases, Powder',
};
type Link = {
  requestReference: string;
  accountId: string;
  pidUser: string;
  service: string;
  requestHash: string;
  quoteId: string;
  payload: any;
  quote: any;
  status: string;
  orderReference: string | null;
  paymentReference: string | null;
  paymentStartedAt: Date | null;
  authorizationUrl: string | null;
};
async function business(pidUser: string) {
  const user = await prisma.users.findUnique({ where: { pidUser } });
  if (
    !user ||
    user.userCid !== 'VERIFIED' ||
    (user.userStatus && user.userStatus !== 'AL1')
  )
    throw new PartnerServiceError(
      'CUSTOMER_NOT_VERIFIED',
      'A verified Sure Imports business owner account is required.',
      403,
    );
  return user;
}
async function getLink(
  input: z.infer<typeof identity> & { requestReference: string },
) {
  const [row] = await prisma.$queryRaw<
    Link[]
  >`SELECT * FROM partner_service_jobs WHERE requestReference=${input.requestReference} AND accountId=${input.accountId} AND pidUser=${input.coreCustomerReference}`;
  if (!row)
    throw new PartnerServiceError(
      'REQUEST_NOT_FOUND',
      'The service request was not found.',
      404,
    );
  return { ...row, payload: json(row.payload), quote: json(row.quote) };
}
function method(name: string | null) {
  const value = (name || '').toUpperCase();
  if (value.includes('SEA')) return 'SEA' as const;
  if (value.includes('EXPRESS')) return 'EXPRESS' as const;
  if (value.includes('SPECIAL')) return 'SPECIAL' as const;
  return 'NORMAL' as const;
}
async function financial() {
  const row = await prisma.exchange_rate.findUnique({ where: { id: 1 } });
  const [extra] = await prisma.$queryRaw<
    { procurementVatForeign: string; exGbpPerUsd: string }[]
  >`SELECT procurementVatForeign,exGbpPerUsd FROM exchange_rate WHERE id=1`;
  if (
    !row ||
    Number(row.exNairaToDollar) <= 0 ||
    Number(row.exNairaToYuan) <= 0 ||
    Number(row.exYuanToDollar) <= 0
  )
    throw new PartnerServiceError(
      'RATES_UNAVAILABLE',
      'Exchange rates are unavailable.',
      503,
    );
  return {
    ...row,
    foreignVat: extra?.procurementVatForeign,
    gbpPerUsd: Number(extra?.exGbpPerUsd || 0),
  };
}
async function planFor(id: string, country: string) {
  const plan = await prisma.shippingplan.findUnique({
    where: { pidShippingPlan: id },
    include: { country: true },
  });
  const expected =
    country === 'NG' ? 'nigeria' : country === 'GB' ? 'united kingdom' : null;
  if (
    !plan ||
    !expected ||
    plan.country.countryName?.toLowerCase() !== expected ||
    plan.status?.toLowerCase() === 'disabled'
  )
    throw new PartnerServiceError(
      'SHIPPING_PLAN_UNAVAILABLE',
      'The shipping plan is not available for your business destination.',
      422,
    );
  return {
    ...plan,
    method: method(plan.shippingPlanName),
    unit:
      country === 'NG' && method(plan.shippingPlanName) === 'SEA'
        ? ('CBM' as const)
        : ('KG' as const),
  };
}
function tariff(
  rules: PricingRules,
  service: 'BUY_FROM_CHINESE_WEBSITES' | 'SHIPPING_ONLY',
  country: string,
  mode: ReturnType<typeof method>,
  unit: 'KG' | 'CBM' | 'PHONE' | 'LAPTOP',
) {
  const candidates = (rules.shipping || []).filter(
    (r) =>
      r.enabled &&
      r.service === service &&
      r.country === country &&
      r.method === mode &&
      r.unit === unit,
  );
  if (candidates.length !== 1)
    throw new PartnerServiceError(
      'PARTNER_RATE_UNAPPROVED',
      'Exactly one approved partner rate is required for this route and unit.',
      409,
    );
  return candidates[0];
}
function convertMinor(
  amount: number,
  currency: string,
  target: 'NGN' | 'USD',
  rates: Awaited<ReturnType<typeof financial>>,
) {
  if (currency === target) return amount;
  const usd =
    currency === 'USD'
      ? amount
      : currency === 'NGN'
        ? amount / Number(rates.exNairaToDollar)
        : rates.gbpPerUsd > 0
          ? amount / rates.gbpPerUsd
          : NaN;
  const value = Math.round(
    target === 'NGN' ? usd * Number(rates.exNairaToDollar) : usd,
  );
  if (!Number.isSafeInteger(value) || value < 0)
    throw new PartnerServiceError(
      'RATES_UNAVAILABLE',
      'Currency conversion is unavailable.',
      503,
    );
  return value;
}
async function calculate(
  job: PartnerJob,
  rules: PricingRules,
  country: string,
) {
  const quoteId = 'pquote_' + randomUUID(),
    expiresAt = new Date(Date.now() + 86400000).toISOString();
  if (job.service === 'RETAIL_SHOP') {
    if (country !== 'NG')
      throw new PartnerServiceError(
        'MARKET_UNAVAILABLE',
        'The retail shop is available to Nigeria businesses only.',
        422,
      );
    const products = await prisma.store.findMany({
      where: { pidProduct: { in: job.items.map((i) => i.productId) } },
    });
    const publicCart = priceCart(
      job.items.map((i) => ({ pidProduct: i.productId, quantity: i.quantity })),
      products,
    );
    const cart = publicCart.cart.map((item) => {
      const net = retailNetAmounts({
        rules,
        productId: item.pidProduct,
        category: item.productCategory,
        currency: 'NGN',
        unitMinor: item.unitMinor,
        quantity: item.quantity,
      });
      return {
        ...item,
        unitMinor: net.netUnitMinor,
        productPrice: net.netUnitMinor / 100,
      };
    });
    const totalMinor = cart.reduce((s, i) => s + i.unitMinor * i.quantity, 0);
    if (!Number.isSafeInteger(totalMinor) || totalMinor <= 0)
      throw new PartnerServiceError(
        'AMOUNT_INVALID',
        'The retail quote amount is invalid.',
        422,
      );
    return {
      id: quoteId,
      currency: 'NGN',
      totalMinor,
      expiresAt,
      estimated: false,
      lines: cart.map((i) => ({
        productId: i.pidProduct,
        description: i.productName,
        quantity: i.quantity,
        unitMinor: i.unitMinor,
        totalMinor: i.unitMinor * i.quantity,
      })),
      snapshot: { cart },
    };
  }
  if (job.destinationCountry !== country)
    throw new PartnerServiceError(
      'DESTINATION_MISMATCH',
      'Use the registered business receiving country.',
      422,
    );
  const plan = await planFor(job.shippingPlanId, country),
    rates = await financial(),
    currency = country === 'NG' ? ('NGN' as const) : ('USD' as const);
  if (
    job.service === 'BUY_FROM_CHINESE_WEBSITES' &&
    !isShippingPlanAllowed(
      categoryNames[job.goodsCategory],
      plan.shippingPlanName,
    )
  )
    throw new PartnerServiceError(
      'GOODS_NOT_ALLOWED',
      'Choose a shipping plan suitable for these goods.',
      422,
    );
  const shippingRate = tariff(
    rules,
    job.service,
    country,
    plan.method,
    plan.unit,
  );
  const rateMinor = convertMinor(
    shippingRate.amountMinor,
    shippingRate.currency,
    currency,
    rates,
  );
  let quantity = job.service === 'SHIPPING_ONLY' ? job.estimatedQuantity : '0',
    deviceShippingMinor = 0,
    phoneRateNgn: number | null = null,
    laptopRateNgn: number | null = null;
  if (job.service === 'SHIPPING_ONLY' && job.unit !== plan.unit)
    throw new PartnerServiceError(
      'MEASUREMENT_MISMATCH',
      'Use the unit of the selected shipping plan.',
      422,
    );
  if (job.service === 'BUY_FROM_CHINESE_WEBSITES') {
    const flatDevices = country === 'NG';
    quantity = job.products
      .reduce((sum, p) => {
        if (flatDevices && p.classification !== 'OTHER') return sum;
        if (!p.measurementPerItem)
          throw new PartnerServiceError(
            'MEASUREMENT_REQUIRED',
            'Include a weight or volume per item.',
            422,
          );
        return sum + Number(p.measurementPerItem) * p.quantity;
      }, 0)
      .toFixed(4);
    for (const type of ['PHONE', 'LAPTOP'] as const) {
      const count = job.products
        .filter((p) => p.classification === type)
        .reduce((s, p) => s + p.quantity, 0);
      if (flatDevices) {
        const configured = (rules.shipping || []).some(
          (r) =>
            r.enabled &&
            r.service === job.service &&
            r.country === country &&
            r.method === plan.method &&
            r.unit === type,
        );
        if (count && !configured)
          throw new PartnerServiceError(
            'PARTNER_RATE_UNAPPROVED',
            'Configure an approved ' + type + ' shipping rate for this route.',
          );
        const r = configured
          ? tariff(rules, job.service, country, plan.method, type)
          : null;
        const value = r
          ? convertMinor(r.amountMinor, r.currency, 'NGN', rates)
          : null;
        if (value !== null) deviceShippingMinor += value * count;
        if (type === 'PHONE')
          phoneRateNgn = value === null ? null : value / 100;
        else laptopRateNgn = value === null ? null : value / 100;
      }
    }
  }
  const shippingMinor =
    Number(quantity) > 0
      ? convertMinor(
          shippingNetAmount({
            rules,
            service: job.service,
            country,
            method: plan.method,
            unit: plan.unit,
            currency: shippingRate.currency,
            quantity,
          }).amountMinor,
          shippingRate.currency,
          currency,
          rates,
        )
      : 0;
  const snapshot = {
    countryId: plan.countryId,
    planName: plan.shippingPlanName,
    method: plan.method,
    unit: plan.unit,
    quantity,
    shippingRate: rateMinor / 100,
    shippingRateCurrency: currency,
    phoneRateNgn,
    laptopRateNgn,
    ngnPerUsd: Number(rates.exNairaToDollar),
    cnyPerUsd: Number(rates.exYuanToDollar),
    ngnPerCny: Number(rates.exNairaToYuan),
  };
  if (job.service === 'SHIPPING_ONLY')
    return {
      id: quoteId,
      currency,
      totalMinor: shippingMinor,
      expiresAt,
      estimated: true,
      lines: [
        {
          description: `Estimated ${quantity} ${plan.unit} shipping`,
          totalMinor: shippingMinor,
        },
      ],
      snapshot,
    };
  const raw = job.products.reduce(
    (s, p) => s + Number(p.unitPrice) * p.quantity,
    0,
  );
  const productValue = procurementProductValue(
    raw,
    job.supplierCurrency,
    plan.country.countryName || '',
    {
      ngnPerUsd: snapshot.ngnPerUsd,
      cnyPerUsd: snapshot.cnyPerUsd,
      ngnPerCny: snapshot.ngnPerCny,
    },
    2,
  );
  const productCostMinor = round(
      currency === 'NGN' ? productValue.ngn : productValue.usd,
    ),
    chinaTransportMinor = round(
      currency === 'NGN' ? 5 * snapshot.ngnPerUsd : 5,
    );
  const vatBps = Math.round(
    destinationVatPercent(
      plan.country.countryName || '',
      rates.vat,
      rates.foreignVat,
    ) * 100,
  );
  const totals = procurementNetAmounts({
    rules,
    productCostMinor,
    shippingMinor: shippingMinor + deviceShippingMinor,
    chinaTransportMinor,
    vatBps,
  });
  if (
    country === 'NG' &&
    totals.totalMinor <
      round(
        normalizeProcurementMinimumOrderNgn(rates.procurementMinimumOrderNgn),
      )
  )
    throw new PartnerServiceError(
      'MINIMUM_ORDER',
      'This quote is below the configured procurement minimum.',
      422,
    );
  return {
    id: quoteId,
    currency,
    totalMinor: totals.totalMinor,
    expiresAt,
    estimated: true,
    lines: [
      { description: 'Products', totalMinor: productCostMinor },
      { description: 'Procurement fee', totalMinor: totals.serviceChargeMinor },
      { description: 'VAT on procurement fee', totalMinor: totals.vatMinor },
      {
        description: 'Estimated international shipping',
        totalMinor: shippingMinor + deviceShippingMinor,
      },
      {
        description: 'Estimated China domestic transport',
        totalMinor: chinaTransportMinor,
      },
    ],
    snapshot: {
      ...snapshot,
      serviceChargeBps: totals.serviceChargeBps,
      vatBps,
      estimatedShippingMinor:
        shippingMinor + deviceShippingMinor + chinaTransportMinor,
      productCostMinor,
    },
  };
}
function publicQuote(quote: any) {
  const { snapshot, ...data } = quote;
  return data;
}
async function detail(link: Awaited<ReturnType<typeof getLink>>) {
  let status = link.status,
    invoice: any = null,
    items: any[] = [];
  if (link.orderReference && link.service === 'RETAIL_SHOP') {
    const checkout = await prisma.shop_checkouts.findUnique({
      where: { reference: link.orderReference },
    });
    if (checkout) {
      status = checkout.status === 'PAID' ? 'PAID' : 'AWAITING_PAYMENT';
      if (checkout.status === 'PAID') {
        const sales = await prisma.store_sales.findMany({
          where: { ext1: checkout.reference, pidUser: link.pidUser },
          select: {
            pidStore: true,
            pidProduct: true,
            product_name: true,
            quantity: true,
            status: true,
          },
        });
        const stages: Record<string, string> = {
          PAID: 'PAID',
          PROCESSING: 'PROCESSING',
          SHIPPED: 'SHIPPED',
          DELIVERED: 'ARRIVED',
          COMPLETED: 'DELIVERED',
          CANCELLED: 'CANCELLED',
        };
        items = sales.map((sale) => ({
          saleId: sale.pidStore,
          productId: sale.pidProduct,
          name: sale.product_name,
          quantity: Number(sale.quantity),
          status: stages[sale.status] || sale.status,
        }));
        const active = items.filter((item) => item.status !== 'CANCELLED');
        const ranks = ['PAID', 'PROCESSING', 'SHIPPED', 'ARRIVED', 'DELIVERED'];
        status =
          !active.length && items.length
            ? 'CANCELLED'
            : active.length
              ? ranks[
                  Math.min(
                    ...active.map((item) =>
                      Math.max(0, ranks.indexOf(item.status)),
                    ),
                  )
                ]
              : 'PAID';
      }
      invoice = {
        id: checkout.reference,
        currency: 'NGN',
        totalMinor: checkout.amountMinor,
        status: checkout.status === 'PAID' ? 'PAID' : 'UNPAID',
        paymentUrl: null,
      };
    }
  } else if (
    link.orderReference &&
    link.service === 'BUY_FROM_CHINESE_WEBSITES'
  ) {
    const order = await prisma.orders.findUnique({
      where: { pidOrder: link.orderReference },
    });
    status = order?.status || status;
    const currentPricing = await getProcurementOrderLifecycle(
      link.orderReference,
      link.pidUser,
    );
    const payment = await prisma.payments.findFirst({
      where: { serviceID: link.orderReference, paymentStatus: 'PAID' },
      select: { pidPayment: true },
    });
    invoice = {
      id: link.orderReference,
      currency: link.quote.currency,
      totalMinor: currentPricing.payment.isPayable
        ? Math.round(currentPricing.payment.due * 100)
        : link.quote.totalMinor,
      status: payment && !currentPricing.payment.isPayable ? 'PAID' : 'UNPAID',
      paymentUrl: null,
    };
  } else if (link.orderReference && link.service === 'SHIPPING_ONLY') {
    const shipping = await prisma.shipping_only.findUnique({
      where: { pidShippingOnly: link.orderReference },
    });
    status = shipping?.status || status;
    const [row] = await prisma.$queryRaw<
      any[]
    >`SELECT i.pidInvoice,i.currency,i.grandTotal,i.status,t.accessToken FROM invoices i LEFT JOIN invoice_access_tokens t ON t.pidInvoice=i.pidInvoice AND t.revokedAt IS NULL AND t.expiresAt>NOW(3) WHERE i.pidUser=${link.pidUser} AND i.linkedRequestId=${'shipping-only:' + link.orderReference} AND i.status<>'DRAFT' ORDER BY i.createdAt DESC,t.createdAt DESC LIMIT 1`;
    if (row)
      invoice = {
        id: row.pidInvoice,
        currency: row.currency,
        totalMinor: round(Number(row.grandTotal)),
        status: row.status,
        paymentUrl: row.accessToken
          ? 'https://www.sureimports.com/invoice/' +
            encodeURIComponent(row.accessToken)
          : null,
      };
  }
  if (link.service !== 'RETAIL_SHOP') {
    const raw = String(status).toLowerCase();
    status =
      raw === 'saved'
        ? 'AWAITING_PAYMENT'
        : ['completed', 'product-delivered', 'product delivered'].includes(raw)
          ? 'DELIVERED'
          : String(status).toUpperCase().replaceAll('-', '_');
  }
  return {
    reference: link.requestReference,
    status,
    items,
    quote: publicQuote(link.quote),
    invoice,
    orderReference: link.orderReference,
    test: false,
  };
}
export async function partnerService(operation: string, unknown: unknown) {
  const base = identity.passthrough().parse(unknown),
    user = await business(base.coreCustomerReference);
  if (operation === 'verify-customer')
    return { verified: true, pidUser: user.pidUser };
  if (operation === 'products') {
    const input = identity
      .extend({
        country: countrySchema.optional(),
        pricing: pricingRulesSchema,
        query: z
          .object({
            cursor: z.string().max(191).optional(),
            limit: z.coerce.number().int().min(1).max(50).optional(),
            q: z.string().trim().max(120).optional(),
          })
          .strict(),
      })
      .strict()
      .parse(unknown);
    const where: Prisma.storeWhereInput = {
      productVisibility: true,
      productPrice: { gt: 0 },
      OR: [
        { productStatus: null },
        { productStatus: '' },
        { productStatus: { equals: 'available' } },
      ],
      ...(input.query.cursor ? { pidProduct: { gt: input.query.cursor } } : {}),
      ...(input.query.q ? { productName: { contains: input.query.q } } : {}),
    };
    const limit = input.query.limit ?? 20,
      products = await prisma.store.findMany({
        where,
        orderBy: { pidProduct: 'asc' },
        take: limit + 1,
      });
    return {
      items: products.slice(0, limit).map((p) => {
        const cover = soldWarranty(
            p.productCategory,
            p.productCondition,
            p.warrantyPeriod,
          ),
          months =
            cover?.months ??
            (p.warrantyPeriod
              ? Number(p.warrantyPeriod.replace('MONTHS', ''))
              : null);
        const warranty =
          months === 12 ? '1 year' : months ? months + ' months' : null;
        const net = retailNetAmounts({
          rules: input.pricing,
          productId: p.pidProduct,
          category: p.productCategory || '',
          currency: 'NGN',
          unitMinor: round(Number(p.productPrice)),
          quantity: 1,
        });
        return {
          id: p.pidProduct,
          name: p.productName,
          category: p.productCategory,
          currency: 'NGN',
          priceMinor: net.listUnitMinor,
          netPriceMinor: net.netUnitMinor,
          condition:
            p.productCondition === 'REFURBISHED'
              ? 'PRE_OWNED'
              : p.productCondition,
          availability: 'AVAILABLE',
          image: p.productImage,
          description: p.productDescription,
          specifications: p.productSpecification,
          warranty,
          minimumQuantity: Math.max(1, Math.ceil(p.productMOQ || 1)),
        };
      }),
      nextCursor:
        products.length > limit ? products[limit - 1].pidProduct : null,
      test: false,
    };
  }
  if (operation === 'shipping-plans') {
    const input = identity
        .extend({
          country: countrySchema.optional(),
          pricing: pricingRulesSchema,
          query: z.record(z.string()).optional(),
        })
        .strict()
        .parse(unknown),
      rules = input.pricing;
    const plans = await prisma.shippingplan.findMany({
      include: { country: true },
    });
    return {
      items: plans.flatMap((p) => {
        const country =
          p.country.countryName?.toLowerCase() === 'nigeria'
            ? 'NG'
            : p.country.countryName?.toLowerCase() === 'united kingdom'
              ? 'GB'
              : null;
        if (country !== 'NG' || (input.country && input.country !== country)) return [];
        const unit =
          country === 'NG' && method(p.shippingPlanName) === 'SEA'
            ? 'CBM'
            : 'KG';
        const rates = rules.shipping?.filter(
          (r) =>
            r.enabled &&
            r.country === country &&
            r.method === method(p.shippingPlanName) &&
            r.unit === unit,
        );
        return (
          rates?.map((r) => ({
            id: p.pidShippingPlan,
            name: p.shippingPlanName,
            service: r.service,
            destinationCountry: country,
            method: r.method,
            unit: r.unit,
            currency: r.currency,
            rateMinor: r.amountMinor,
          })) ?? []
        );
      }),
      nextCursor: null,
      test: false,
    };
  }
  if (operation === 'quote') {
    const input = identity
      .extend({
        requestReference: reference,
        pricingPlanId: z.string().max(80),
        pricingPlanRevision: z.number().int().positive(),
        accountRevision: z.number().int().positive(),
        pricing: pricingRulesSchema,
        receivingAddress: receivingAddressSchema,
        businessContact: businessContactSchema,
        job: partnerJobSchema,
      })
      .strict()
      .parse(unknown);
    const requestHash = digest(input);
    const prior = await prisma.$queryRaw<
      Link[]
    >`SELECT * FROM partner_service_jobs WHERE requestReference=${input.requestReference}`;
    if (prior.length) {
      if (
        prior[0].accountId !== input.accountId ||
        prior[0].pidUser !== input.coreCustomerReference ||
        prior[0].requestHash !== requestHash
      )
        throw new PartnerServiceError(
          'REFERENCE_CONFLICT',
          'This request reference is reserved for different content.',
        );
      return detail({
        ...prior[0],
        payload: json(prior[0].payload),
        quote: json(prior[0].quote),
      });
    }
    const quote = await calculate(
      input.job,
      input.pricing,
      input.receivingAddress.country,
    );
    const payload = {
      job: input.job,
      businessContact: input.businessContact,
      receivingAddress: input.receivingAddress,
      pricingPlanId: input.pricingPlanId,
      pricingPlanRevision: input.pricingPlanRevision,
      accountRevision: input.accountRevision,
    };
    await prisma.$executeRaw`INSERT INTO partner_service_jobs (requestReference,accountId,pidUser,service,requestHash,quoteId,payload,quote) VALUES (${input.requestReference},${input.accountId},${input.coreCustomerReference},${input.job.service},${requestHash},${quote.id},${JSON.stringify(payload)},${JSON.stringify(quote)})`;
    return detail(await getLink(input));
  }
  const input = identity
      .extend({
        requestReference: reference,
        quoteId: z.string().max(80).optional(),
        provider: z.enum(['PAYSTACK', 'PAYPAL']).optional(),
      })
      .strict()
      .parse(unknown),
    link = await getLink(input);
  if (operation === 'read') return detail(link);
  if (operation === 'submit') {
    if (link.quoteId !== input.quoteId)
      throw new PartnerServiceError(
        'QUOTE_MISMATCH',
        'Submit the current quote ID.',
      );
    if (link.orderReference) return detail(link);
    if (new Date(link.quote.expiresAt) <= new Date())
      throw new PartnerServiceError(
        'QUOTE_EXPIRED',
        'Request a new quote before submitting.',
      );
    const q = link.quote,
      payload = link.payload,
      job = partnerJobSchema.parse(payload.job),
      snapshot = q.snapshot,
      address = receivingAddressSchema.parse(payload.receivingAddress),
      contact = businessContactSchema.parse(payload.businessContact);
    const addressText = [
      address.line1,
      address.line2,
      address.city,
      address.region,
      address.postalCode,
      address.country,
    ]
      .filter(Boolean)
      .join(', ');
    await prisma.$transaction(
      async (tx) => {
        const [current] = await tx.$queryRaw<
          Link[]
        >`SELECT * FROM partner_service_jobs WHERE requestReference=${link.requestReference} FOR UPDATE`;
        if (current.orderReference) return;
        const orderReference =
          job.service === 'RETAIL_SHOP'
            ? 'SHOP2_PARTNER_' + randomUUID()
            : job.service === 'SHIPPING_ONLY'
              ? 'SHIP_PARTNER_' + randomUUID()
              : 'PROC_PARTNER_' + randomUUID();
        if (job.service === 'RETAIL_SHOP') {
          const products = await tx.store.findMany({
            where: { pidProduct: { in: job.items.map((i) => i.productId) } },
          });
          priceCart(
            job.items.map((i) => ({
              pidProduct: i.productId,
              quantity: i.quantity,
            })),
            products,
          );
          await tx.shop_checkouts.create({
            data: {
              reference: orderReference,
              pidUser: link.pidUser,
              requestKey: randomUUID(),
              requestHash: link.requestHash,
              provider: 'PAYSTACK',
              email: user.userEmail,
              customerName: contact.name,
              whatsappNumber: contact.phone,
              shippingAddress: addressText,
              items: snapshot.cart,
              amountMinor: q.totalMinor,
              affiliateDoneAt: new Date(),
            },
          });
        } else if (job.service === 'SHIPPING_ONLY') {
          await tx.shipping_only.create({
            data: {
              pidShippingOnly: orderReference,
              pidUser: link.pidUser,
              whatsappNumber: contact.phone,
              shippingName: job.externalReference,
              shippingTo:
                address.country === 'NG' ? 'Nigeria' : 'United Kingdom',
              grossWeight: job.estimatedQuantity,
              shippingPlan: job.shippingPlanId,
              description: job.description,
              status: 'pending',
              ext1: link.requestReference,
              ext2: 'PARTNER_API',
            },
          });
        } else {
          const totalUsd =
            q.currency === 'NGN'
              ? q.totalMinor / 100 / snapshot.ngnPerUsd
              : q.totalMinor / 100;
          const shippingUsd =
            q.currency === 'NGN'
              ? snapshot.estimatedShippingMinor / 100 / snapshot.ngnPerUsd
              : snapshot.estimatedShippingMinor / 100;
          await tx.orders.create({
            data: {
              pidOrder: orderReference,
              pidUser: link.pidUser,
              orderName: job.externalReference,
              destinationCountry: snapshot.countryId,
              currencyType: job.supplierCurrency,
              shippingPlan: job.shippingPlanId,
              orderCategory: categoryNames[job.goodsCategory],
              shippingAddress: addressText,
              orderType: 'PARTNER_API',
              status: 'saved',
              productPricingVersion: 2,
              shippingPricingVersion: 2,
              shippingMeasurementUnit: snapshot.unit,
              shippingRateSnapshot: snapshot.shippingRate,
              shippingRateCurrency: snapshot.shippingRateCurrency,
              devicePhoneRateNgn: snapshot.phoneRateNgn,
              deviceLaptopRateNgn: snapshot.laptopRateNgn,
              orderTotalCost: String(totalUsd),
              orderShippingCost: String(shippingUsd),
              orderWeight: snapshot.quantity,
              serviceCharge: String(snapshot.serviceChargeBps / 100),
              vat: String(snapshot.vatBps / 100),
              exchangeRate1: String(snapshot.ngnPerUsd),
              exchangeRate2: String(snapshot.cnyPerUsd),
              exchangeRate3: String(snapshot.ngnPerCny),
              ext1: link.requestReference,
              ext2: 'PARTNER_API',
            },
          });
          await tx.products.createMany({
            data: job.products.map((p) => ({
              pidProduct: 'PROD_PARTNER_' + randomUUID(),
              pidOrder: orderReference,
              pidUser: link.pidUser,
              productName: p.name,
              productLink: p.supplierUrl,
              productCategory: p.classification,
              productPrice: Number(p.unitPrice),
              productQuantity: p.quantity,
              productInfo: p.specification,
              shippingMeasurePerUnit: Number(p.measurementPerItem || 0),
              productWeight: Number(p.measurementPerItem || 0),
            })),
          });
        }
        await tx.$executeRaw`UPDATE partner_service_jobs SET orderReference=${orderReference},status='SUBMITTED' WHERE requestReference=${link.requestReference}`;
      },
      { timeout: 15000 },
    );
    return detail(await getLink(input));
  }
  if (operation === 'payment') {
    if (!link.orderReference)
      throw new PartnerServiceError(
        'SUBMIT_FIRST',
        'Accept and submit the quote before payment.',
      );
    if (link.service === 'SHIPPING_ONLY') {
      const current = await detail(link);
      if (!current.invoice?.paymentUrl)
        throw new PartnerServiceError(
          'INVOICE_NOT_READY',
          'The shipping invoice will be available after warehouse assessment.',
        );
      return {
        reference: current.invoice.id,
        invoiceUrl: current.invoice.paymentUrl,
      };
    }
    if (link.service === 'RETAIL_SHOP') {
      if (input.provider !== 'PAYSTACK')
        throw new PartnerServiceError(
          'PROVIDER_INVALID',
          'Use Paystack for NGN retail payments.',
          422,
        );
      const products = await prisma.store.findMany({
        where: {
          pidProduct: {
            in: link.payload.job.items.map((i: any) => i.productId),
          },
        },
      });
      priceCart(
        link.payload.job.items.map((i: any) => ({
          pidProduct: i.productId,
          quantity: i.quantity,
        })),
        products,
      );
      const checkout = await initializeShopPaystack(
        link.orderReference,
        'https://www.sureimports.com',
        true,
      );
      return {
        reference: checkout.reference,
        authorizationUrl: checkout.authorizationUrl,
      };
    }
    if (input.provider === 'PAYPAL') {
      if (link.quote.currency !== 'USD')
        throw new PartnerServiceError(
          'PROVIDER_INVALID',
          'PayPal is available for supported USD procurement.',
          422,
        );
      const authorizationUrl = await startProcurementPayPalCheckout(
        link.orderReference,
        link.pidUser,
        'https://www.sureimports.com',
      );
      return { reference: link.orderReference, authorizationUrl };
    }
    if (link.quote.currency !== 'NGN')
      throw new PartnerServiceError(
        'PAYMENT_METHOD_UNAVAILABLE',
        'Contact Sure Imports for the available business payment method for this currency.',
      );
    let paymentReference = link.paymentReference;
    if (!paymentReference) {
      const checkout = await createProcurementCheckout(
        link.orderReference,
        link.pidUser,
      );
      paymentReference = checkout.reference;
      await prisma.$executeRaw`UPDATE partner_service_jobs SET paymentReference=${paymentReference} WHERE requestReference=${link.requestReference} AND paymentReference IS NULL`;
    }
    const checkout = await findProcurementCheckout(paymentReference);
    if (!checkout)
      throw new PartnerServiceError(
        'PAYMENT_NOT_FOUND',
        'The payment attempt needs checking.',
      );
    if (checkout.status === 'PAID')
      return { reference: paymentReference, status: 'PAID' };
    if (link.authorizationUrl)
      return {
        reference: paymentReference,
        authorizationUrl: link.authorizationUrl,
      };
    const claimed =
      await prisma.$executeRaw`UPDATE partner_service_jobs SET paymentStartedAt=NOW(3) WHERE requestReference=${link.requestReference} AND paymentStartedAt IS NULL`;
    if (!claimed)
      throw new PartnerServiceError(
        'RECONCILIATION_REQUIRED',
        'This payment is being prepared or checked. Keep the same reference.',
      );
    const secret = process.env.NEXT_SECRET_PAYSTACK_SECRET_KEY;
    if (!secret)
      throw new PartnerServiceError(
        'PAYMENT_UNAVAILABLE',
        'Payments are awaiting configuration.',
        503,
      );
    const result = await fetch(
      'https://api.paystack.co/transaction/initialize',
      {
        method: 'POST',
        headers: {
          Authorization: 'Bearer ' + secret,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: user.userEmail,
          reference: paymentReference,
          amount: Number(checkout.amountMinor),
          currency: 'NGN',
          metadata: {
            service_id: link.orderReference,
            consumer_id: link.pidUser,
            service_name: 'PROCUREMENT',
          },
          callback_url:
            'https://partner.sureimports.com/portal/requests/' +
            encodeURIComponent(link.requestReference),
        }),
        signal: AbortSignal.timeout(15000),
        cache: 'no-store',
      },
    );
    const data = await result.json(),
      url = new URL(data?.data?.authorization_url || 'https://invalid.local');
    if (
      !result.ok ||
      !data.status ||
      url.hostname !== 'checkout.paystack.com' ||
      url.protocol !== 'https:' ||
      data.data.reference !== paymentReference
    )
      throw new PartnerServiceError(
        'PAYMENT_UNAVAILABLE',
        'The gateway response needs checking. Keep the same reference.',
        503,
      );
    await prisma.$executeRaw`UPDATE partner_service_jobs SET authorizationUrl=${url.href} WHERE requestReference=${link.requestReference}`;
    return { reference: paymentReference, authorizationUrl: url.href };
  }
  throw new PartnerServiceError(
    'OPERATION_NOT_FOUND',
    'This service operation was not found.',
    404,
  );
}
