import { resolveWarehouseCustomer } from '@/lib/warehouse/customer';
import { WarehouseError } from '@/lib/warehouse/policy';
import { NextRequest, NextResponse } from 'next/server';
import { getProcurementOrderLifecycle } from '@/lib/procurement/orderLifecycle';

export async function GET(request: NextRequest) {
  const pidOrder = request.nextUrl.searchParams.get('pidOrder');

  if (!pidOrder) {
    return NextResponse.json(
      { error: 'pidOrder is required' },
      { status: 400 },
    );
  }

  try {
    const customer = await resolveWarehouseCustomer();
    const lifecycle = await getProcurementOrderLifecycle(pidOrder, customer.id);
    const currencyType = lifecycle.order.currencyType || '';

    return NextResponse.json(
      {
        rewardBlocked: lifecycle.rewardBlocked,
        invitationReward: lifecycle.invitationReward,
        productsGetAll: lifecycle.products.map((product) => ({
          ...product,
          domesticDeliveryCost:
            lifecycle.domesticDeliveryCosts[product.pidProduct] ?? null,
        })),
        domesticDeliveryVersion: lifecycle.domesticDeliveryVersion,
        domesticDeliveryComplete: lifecycle.domesticDeliveryComplete,
        shippingPlanEligible: lifecycle.shippingPlanEligible,
        deviceShipping: lifecycle.deviceShipping,
        productsTotalPrice: lifecycle.productsTotalUsd,
        directRmbToNgn: lifecycle.directRmbToNgn,
        initialTotalCost: lifecycle.order.orderTotalCost,
        productsTotalCount: lifecycle.productsCount,
        productsTotalWeight: lifecycle.totalMeasurement,
        confirmedShippingCosts: lifecycle.confirmedShippingCosts,
        actualAdditionalShippingCost: lifecycle.actualAdditionalShippingCostUsd,
        actualWeight: lifecycle.actualMeasurement,
        actualDomesticShippingCost: lifecycle.actualDomesticShippingCostUsd,
        actualInternationalShippingCost:
          lifecycle.actualInternationalShippingCostUsd,
        actualTotalShippingCost: lifecycle.actualTotalShippingCostUsd,
        costDifference: lifecycle.costDifferenceUsd,
        currencyType,
        currencyName:
          currencyType === 'CNY'
            ? 'Yuan'
            : currencyType === 'NGN'
              ? 'Naira'
              : 'USD',
        currencyLogo:
          currencyType === 'CNY' ? '¥' : currencyType === 'NGN' ? '₦' : '$',
        exNairaToDollar: lifecycle.rates.ngnPerUsd,
        exGbpPerUsd: lifecycle.rates.gbpPerUsd,
        exYuanToDollar: lifecycle.rates.cnyPerUsd,
        exNairaToYuan: lifecycle.rates.ngnPerCny,
        serviceCharge: lifecycle.serviceChargePercent,
        serviceChargeValue: lifecycle.serviceChargeValueUsd,
        vat: lifecycle.vatPercent,
        vatValue: lifecycle.vatValueUsd,
        destinationCountry: lifecycle.destinationCountry,
        shippingPlanName: lifecycle.shippingPlanName,
        shippingPlanRate: lifecycle.shippingRate,
        shippingPlanUnit: lifecycle.shippingUnit,
        shippingRateCurrency: lifecycle.shippingRateCurrency,
        usesMeasurementPricing: lifecycle.usesMeasurementPricing,
        domesticShippingCost: lifecycle.domesticShippingCostUsd,
        internationalShippingCost: lifecycle.internationalShippingCostUsd,
        estimatedTotalShippingCost: lifecycle.estimatedShippingCostUsd,
        grandTotalCost: lifecycle.grandTotalUsd,
        onHoldDifference: lifecycle.onHoldDifferenceUsd,
        paymentDue: lifecycle.payment.due,
        paymentDueCurrency: lifecycle.payment.currency,
        lifecycleNextStatus: lifecycle.payment.nextStatus,
        minimumOrderNgn: lifecycle.payment.minimumOrderNgn,
      },
      { headers: { 'Cache-Control': 'private, no-store' } },
    );
  } catch (error) {
    if (error instanceof Error && error.message === 'Order not found.')
      return NextResponse.json({ error: 'Order not found.' }, { status: 404 });
    if (error instanceof WarehouseError)
      return NextResponse.json(
        { error: error.message },
        { status: error.status },
      );
    console.error('Error calculating procurement order lifecycle:', error);
    return NextResponse.json(
      { error: 'Internal Server Error' },
      { status: 500 },
    );
  }
}
