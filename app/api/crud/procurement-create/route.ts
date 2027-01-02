import { saveDomesticDelivery } from '@/lib/procurement/domesticDeliveryStore';
import { WarehouseError } from '@/lib/warehouse/policy';
import {
  parseShippingIntake,
  saveShippingIntake,
} from '@/lib/warehouse/intake';
// app/api/upload/route.ts
import { NextResponse } from 'next/server';
import { resolveNewProcurementShippingPricing } from '@/lib/procurement/shippingPricing';
import { prisma } from '@/lib/prisma';
import { requireProcurementUser } from '@/lib/procurement/assistance';

async function createOrder(request: Request) {
  const {
    pidOrder,
    pidUser,
    emailUser,
    orderName,
    destinationCountry,
    currencyType,
    shippingPlan,
    orderCategory,
    shippingAddress,
    allowSeparateOrder,
    shippingPreference,
    shippingPreferenceNotes,
  } = await request.json();
  const user = await requireProcurementUser();
  if (!user)
    return NextResponse.json(
      {
        responsex: { status: 'UNAUTHORIZED', message: 'Please sign in again.' },
        successx: false,
      },
      { status: 401 },
    );
  const existingDrafts = await prisma.orders.findMany({
    where: { pidUser: user.pidUser, status: 'saved', mergedIntoOrderId: null },
    orderBy: { updatedAt: 'desc' },
    select: {
      pidOrder: true,
      orderName: true,
      updatedAt: true,
      _count: { select: { products: true } },
    },
  });
  if (existingDrafts.length && allowSeparateOrder !== true) {
    return NextResponse.json(
      {
        responsex: {
          status: 'EXISTING_SAVED_ORDERS',
          message:
            'Continue your saved order, or explicitly choose a separate shipment.',
          drafts: existingDrafts.map(({ _count, ...draft }) => ({
            ...draft,
            productCount: _count.products,
          })),
        },
        successx: false,
      },
      { status: 409 },
    );
  }

  if (user) {
    /////////////// RETURN RESPONSE ///////////////
    //CREATE REQUEST

    let shippingPricing;
    try {
      shippingPricing = await resolveNewProcurementShippingPricing(
        destinationCountry,
        shippingPlan,
        orderCategory,
      );
    } catch (error) {
      const responsex = {
        message:
          error instanceof Error
            ? error.message
            : 'Invalid shipping selection.',
        status: 'INVALID_SHIPPING_SELECTION',
      };
      return NextResponse.json(
        { responsex, successx: false, userx: null },
        { status: 400 },
      );
    }

    const intake = parseShippingIntake(
      shippingPreference,
      shippingPreferenceNotes,
    );
    const createx = await prisma.$transaction(async (tx) => {
      const created = await tx.orders.create({
        data: {
          pidOrder,
          pidUser: user.pidUser,
          orderName,
          destinationCountry,
          currencyType,
          shippingPlan,
          orderCategory,
          shippingAddress,
          devicePhoneRateNgn: shippingPricing.devicePhoneRateNgn,
          deviceLaptopRateNgn: shippingPricing.deviceLaptopRateNgn,
          shippingPricingVersion: shippingPricing.version,
          shippingMeasurementUnit: shippingPricing.measurementUnit,
          shippingRateSnapshot: shippingPricing.rate,
          shippingRateCurrency: shippingPricing.rateCurrency,
          status: 'saved',
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      });
      await saveShippingIntake(tx, 'PROCUREMENT', created.pidOrder, intake);
      await saveDomesticDelivery(tx, pidOrder, currencyType, []);
      return created;
    });

    // CONFIRM THAT PROFILE DATA HAS BEEN UPDATED THEN UPLOAD IMAGE
    if (createx) {
      try {
        //GET FILE PAYLOAD
        const responsex = {
          message: 'order created, now start adding products',
          status: 'SUCCESS',
          pidOrder: pidOrder,
        };
        return NextResponse.json(
          { responsex, successx: true, userx: null },
          { status: 200 },
        );
      } catch (error) {
        //GET RESPONSE MESSAGE FOR THE FORM FEEDBACK
        const responsex = {
          message: 'Failed saving record! Please contact the admin.',
          status: 'FAILED',
        };
        return NextResponse.json(
          { responsex, successx: true, userx: null },
          { status: 401 },
        );
      }
    } else {
      //GET RESPONSE MESSAGE FOR THE FORM FEEDBACK
      const responsex = {
        message: 'Failed saving record! Please contact the admin.',
        status: 'FAILED',
      };
      return NextResponse.json(
        { responsex, successx: true, userx: null },
        { status: 401 },
      );
    }
  }

  //END
}

export async function POST(request: Request) {
  try {
    return await createOrder(request);
  } catch (error) {
    if (error instanceof WarehouseError)
      return NextResponse.json(
        {
          responsex: {
            status: 'INVALID_SHIPPING_PREFERENCE',
            message: error.message,
          },
          successx: false,
        },
        { status: error.status },
      );
    console.error('Procurement order creation failed', {
      name: error instanceof Error ? error.name : 'UnknownError',
      code:
        typeof error === 'object' && error && 'code' in error
          ? error.code
          : undefined,
    });
    return NextResponse.json(
      {
        responsex: {
          status: 'FAILED',
          message:
            'We could not save your order. Your form details are still here. Please try again shortly.',
        },
        successx: false,
      },
      { status: 500 },
    );
  }
}
