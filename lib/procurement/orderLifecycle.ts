import { domesticDeliverySummary } from './domesticDelivery';
import { readDomesticDelivery } from './domesticDeliveryStore';
import { customerShippingCosts } from './customerShippingCosts';
import { purchasingFeePercent } from './feePolicy';
import { procurementTrainingReward } from '@/lib/procurement/trainingReward';
import { isShippingPlanAllowed } from './shippingEligibility';
import { getDeviceShippingSettings } from './deviceShippingSettings';
import { orderDeviceRates, deviceShippingBreakdown } from './deviceShipping';
import { prisma } from '@/lib/prisma';
import {
  finiteNumber,
  paymentDueInUsd,
  procurementEstimateInUsd,
  shippingCostInUsd,
} from './shippingMath';
import { normalizeProcurementMinimumOrderNgn } from './minimumOrder';
import { procurementProductValue } from './productPricing';
import { destinationVatPercent } from './destinationPolicy';
import { resolveProcurementDeliveryAddress } from './deliveryAddress';

const EDITABLE_ESTIMATE_STATUSES = new Set(['saved', 'on-hold']);

const money = (value: number) =>
  Math.round((value + Number.EPSILON) * 100) / 100;

export async function getProcurementOrderLifecycle(
  pidOrder: string,
  pidUser?: string,
) {
  const order = await prisma.orders.findFirst({
    where: { pidOrder, ...(pidUser ? { pidUser } : {}) },
  });
  if (!order) throw new Error('Order not found.');
  if (order.orderType === 'PARTNER_PROCUREMENT')
    throw new Error(
      'Manage this order through its partner storefront workflow.',
    );

  const [products, country, plan, financial, vatSettings] = await Promise.all([
    prisma.products.findMany({
      where: { pidOrder },
      orderBy: { id: 'asc' },
    }),
    order.destinationCountry
      ? prisma.country.findUnique({
          where: { pidCountry: order.destinationCountry },
          select: { countryName: true },
        })
      : null,
    order.shippingPlan
      ? prisma.shippingplan.findUnique({
          where: { pidShippingPlan: order.shippingPlan },
          select: {
            shippingPlanName: true,
            shippingPlanRate: true,
            shippingPlanUnit: true,
          },
        })
      : null,
    prisma.exchange_rate.findUnique({ where: { id: 1 } }),
    prisma.$queryRaw<
      { procurementVatForeign: string; exGbpPerUsd: string | null }[]
    >`SELECT procurementVatForeign, exGbpPerUsd FROM exchange_rate WHERE id = 1`,
  ]);

  if (!financial) throw new Error('Financial configuration was not found.');

  if (
    order.orderType === 'PARTNER_API' &&
    country?.countryName?.toLowerCase() === 'nigeria' &&
    products.some(
      (product) =>
        (product.productCategory === 'PHONE' &&
          order.devicePhoneRateNgn == null) ||
        (product.productCategory === 'LAPTOP' &&
          order.deviceLaptopRateNgn == null),
    )
  )
    throw new Error(
      'This partner order needs an approved device shipping rate before these products can be paid for.',
    );
  const usesMeasurementPricing = order.shippingPricingVersion === 2;
  const useLatestEstimate =
    EDITABLE_ESTIMATE_STATUSES.has(order.status || '') &&
    order.orderType !== 'PARTNER_API';
  const ngnPerUsd = useLatestEstimate
    ? finiteNumber(financial.exNairaToDollar)
    : finiteNumber(
        order.exchangeRate1,
        finiteNumber(financial.exNairaToDollar),
      );
  const cnyPerUsd = useLatestEstimate
    ? finiteNumber(financial.exYuanToDollar)
    : finiteNumber(order.exchangeRate2, finiteNumber(financial.exYuanToDollar));
  if (ngnPerUsd <= 0 || cnyPerUsd <= 0) {
    throw new Error('Exchange-rate configuration is invalid.');
  }

  const productsTotalRaw = products.reduce(
    (total, product) =>
      total +
      finiteNumber(product.productQuantity) *
        finiteNumber(product.productPrice),
    0,
  );
  const productPricingVersion = useLatestEstimate
    ? 2
    : (order.productPricingVersion ?? 1);
  const ngnPerCny = useLatestEstimate
    ? finiteNumber(financial.exNairaToYuan)
    : finiteNumber(order.exchangeRate3);
  const productValue = procurementProductValue(
    productsTotalRaw,
    order.currencyType || 'USD',
    country?.countryName || '',
    { ngnPerUsd, cnyPerUsd, ngnPerCny },
    productPricingVersion,
  );
  const productsTotalUsd = productValue.usd;
  const deviceRates =
    order.status === 'saved' &&
    order.orderType !== 'PARTNER_API' &&
    country?.countryName?.trim().toLowerCase() === 'nigeria'
      ? await getDeviceShippingSettings()
      : orderDeviceRates(order, country?.countryName || '');
  const deviceShipping = deviceShippingBreakdown(
    products,
    deviceRates,
    order.shippingPricingVersion,
  );
  const totalMeasurement = deviceShipping.measurement;

  const shippingRate = usesMeasurementPricing
    ? finiteNumber(order.shippingRateSnapshot)
    : finiteNumber(plan?.shippingPlanRate, 10);
  const shippingUnit = usesMeasurementPricing
    ? order.shippingMeasurementUnit === 'CBM'
      ? 'CBM'
      : 'KG'
    : plan?.shippingPlanUnit === 'CBM'
      ? 'CBM'
      : 'KG';
  const shippingRateCurrency = usesMeasurementPricing
    ? order.shippingRateCurrency === 'NGN'
      ? 'NGN'
      : 'USD'
    : 'USD';

  const storedDelivery = await readDomesticDelivery(prisma, pidOrder);
  const deliveryDocument =
    storedDelivery ||
    (order.status === 'saved' && order.orderType !== 'PARTNER_API'
      ? {
          version: 2 as const,
          currency: (order.currencyType || 'USD') as 'CNY' | 'USD',
          costs: {},
        }
      : null);
  const domesticDelivery = domesticDeliverySummary(
    products,
    deliveryDocument,
    order.currencyType || 'USD',
    cnyPerUsd,
  );
  const domesticShippingCostUsd =
    domesticDelivery.version === 2 && domesticDelivery.total !== null
      ? procurementProductValue(
          Number(domesticDelivery.total),
          order.currencyType || 'USD',
          country?.countryName || '',
          { ngnPerUsd, cnyPerUsd, ngnPerCny },
          productPricingVersion,
        ).usd
      : domesticDelivery.usd;
  const internationalShippingCostUsd =
    deviceShipping.totalNgn / ngnPerUsd +
    shippingCostInUsd(
      totalMeasurement,
      shippingRate,
      shippingRateCurrency,
      ngnPerUsd,
    );
  const dynamicEstimatedShippingCostUsd =
    domesticShippingCostUsd + internationalShippingCostUsd;
  const invitationReward = useLatestEstimate
    ? await procurementTrainingReward(pidOrder, order.pidUser)
    : null;
  const serviceChargePercent = purchasingFeePercent({
    editable: useLatestEstimate,
    configured: financial.service_charge,
    snapshot: order.serviceCharge,
    invitationReward: invitationReward?.discounted,
  });
  const configuredVat = destinationVatPercent(
    country?.countryName || '',
    financial.vat,
    vatSettings[0]?.procurementVatForeign,
  );
  const vatPercent = useLatestEstimate
    ? configuredVat
    : finiteNumber(order.vat, configuredVat);
  const {
    serviceChargeValueUsd,
    vatValueUsd,
    grandTotalUsd: dynamicGrandTotalUsd,
  } = procurementEstimateInUsd(
    productsTotalUsd,
    dynamicEstimatedShippingCostUsd,
    serviceChargePercent,
    vatPercent,
  );

  const estimatedShippingCostUsd = useLatestEstimate
    ? dynamicEstimatedShippingCostUsd
    : finiteNumber(order.orderShippingCost, dynamicEstimatedShippingCostUsd);
  const grandTotalUsd = useLatestEstimate
    ? dynamicGrandTotalUsd
    : finiteNumber(order.orderTotalCost, dynamicGrandTotalUsd);

  // One primary-key read only after reconciliation; historical orders remain unchanged.
  const confirmedStages = [
    'pay-for-shipping',
    'bank-pending-shipping-orders',
    'in-transit',
    'ready-for-pickup',
    'completed',
  ];
  let confirmedShippingCosts: ReturnType<typeof customerShippingCosts> = null;
  if (confirmedStages.includes(order.status || '')) {
    const [operations] = await prisma.$queryRaw<
      { data: string }[]
    >`SELECT data FROM procurement_operations WHERE pidOrder=${pidOrder}`;
    if (operations)
      confirmedShippingCosts = customerShippingCosts(operations.data);
  }
  const actualAdditionalShippingCostUsd =
    Number(confirmedShippingCosts?.extraRmb || 0) / cnyPerUsd;
  const actualMeasurement = finiteNumber(order.orderWeight);
  const actualDomesticShippingCostUsd =
    finiteNumber(order.shippingCost1) / cnyPerUsd;
  const actualInternationalShippingCostUsd =
    deviceShipping.totalNgn / ngnPerUsd +
    shippingCostInUsd(
      deviceShipping.enabled && deviceShipping.otherLines === 0
        ? 0
        : actualMeasurement,
      shippingRate,
      shippingRateCurrency,
      ngnPerUsd,
    );
  const actualTotalShippingCostUsd =
    actualDomesticShippingCostUsd +
    actualInternationalShippingCostUsd +
    actualAdditionalShippingCostUsd;

  const status = order.status || '';
  let nextPaidStatus = '';
  if (status === 'saved') {
    nextPaidStatus = 'pending';
  } else if (status === 'on-hold') {
    nextPaidStatus = 'pending';
  } else if (status === 'pay-for-shipping') {
    nextPaidStatus = 'in-transit';
  }
  const paymentDueUsd = paymentDueInUsd(
    status,
    dynamicGrandTotalUsd,
    finiteNumber(order.orderTotalCost),
    actualTotalShippingCostUsd,
    finiteNumber(order.orderShippingCost),
  );

  const destinationCountry = country?.countryName || '';
  const deliveryAddress = resolveProcurementDeliveryAddress(
    order.shippingAddress,
    destinationCountry,
  );
  const paymentCurrency =
    destinationCountry.trim().toLowerCase() === 'nigeria' ? 'NGN' : 'USD';
  const paymentDue = money(
    paymentCurrency === 'NGN' ? paymentDueUsd * ngnPerUsd : paymentDueUsd,
  );
  const rewardBlocked =
    order.status === 'saved' && Boolean(invitationReward?.blocked);
  const minimumOrderNgn = normalizeProcurementMinimumOrderNgn(
    financial.procurementMinimumOrderNgn,
  );

  return {
    order,
    rewardBlocked,
    invitationReward: Boolean(invitationReward?.discounted),
    deviceShipping,
    products,
    destinationCountry,
    deliveryAddress: deliveryAddress.address,
    usesDefaultPickup: deliveryAddress.usesDefaultPickup,
    shippingPlanName: plan?.shippingPlanName || '',
    usesMeasurementPricing,
    shippingRate,
    shippingUnit,
    shippingRateCurrency,
    productsTotalUsd,
    productsTotalNgn: productValue.ngn,
    directRmbToNgn: productValue.direct,
    productsCount: products.length,
    totalMeasurement,
    domesticShippingCostUsd,
    domesticDeliveryVersion: domesticDelivery.version,
    domesticDeliveryComplete: domesticDelivery.complete,
    domesticDeliveryCosts: domesticDelivery.costs,
    internationalShippingCostUsd,
    dynamicEstimatedShippingCostUsd,
    estimatedShippingCostUsd,
    serviceChargePercent,
    serviceChargeValueUsd,
    vatPercent,
    vatValueUsd,
    dynamicGrandTotalUsd,
    grandTotalUsd,
    actualMeasurement,
    confirmedShippingCosts,
    actualAdditionalShippingCostUsd,
    actualDomesticShippingCostUsd,
    actualInternationalShippingCostUsd,
    actualTotalShippingCostUsd,
    costDifferenceUsd: actualTotalShippingCostUsd - estimatedShippingCostUsd,
    onHoldDifferenceUsd:
      dynamicGrandTotalUsd - finiteNumber(order.orderTotalCost),
    rates: {
      gbpPerUsd: Number(vatSettings[0]?.exGbpPerUsd || 0),
      ngnPerUsd,
      cnyPerUsd,
      ngnPerCny,
    },
    shippingPlanEligible:
      order.status !== 'saved' ||
      isShippingPlanAllowed(order.orderCategory, plan?.shippingPlanName),
    payment: {
      dueUsd: money(paymentDueUsd),
      due: paymentDue,
      currency: paymentCurrency,
      nextStatus: nextPaidStatus,
      isPayable:
        !rewardBlocked &&
        (order.status !== 'saved' ||
          isShippingPlanAllowed(order.orderCategory, plan?.shippingPlanName)) &&
        deviceShipping.unclassified === 0 &&
        paymentDue > 0 &&
        Boolean(nextPaidStatus) &&
        Boolean(deliveryAddress.address),
      minimumOrderNgn,
    },
    snapshot: {
      devicePhoneRateNgn:
        order.orderType === 'PARTNER_API'
          ? (order.devicePhoneRateNgn ?? null)
          : (deviceRates?.phoneNgn ?? null),
      deviceLaptopRateNgn:
        order.orderType === 'PARTNER_API'
          ? (order.deviceLaptopRateNgn ?? null)
          : (deviceRates?.laptopNgn ?? null),
      productPricingVersion,
      orderTotalCost: String(dynamicGrandTotalUsd),
      orderWeight: String(totalMeasurement),
      orderShippingCost: String(dynamicEstimatedShippingCostUsd),
      vat: String(vatPercent),
      serviceCharge: String(serviceChargePercent),
      exchangeRate1: String(ngnPerUsd),
      exchangeRate2: String(cnyPerUsd),
      exchangeRate3: String(ngnPerCny),
    },
  };
}
