import { deliveryAmount } from '@/lib/procurement/domesticDelivery';
import { saveDomesticDelivery } from '@/lib/procurement/domesticDeliveryStore';
import { productTextProblem } from '@/lib/procurement/productFieldLimits';
import {
  validDeviceType,
  usesDeviceFlatFee,
  normalizeDeviceType,
} from '@/lib/procurement/deviceShipping';
// app/api/upload/route.ts
import { createPrismaClient } from '@/lib/prisma';
import { random } from 'lodash';
import getFileExt from '@/app/utils/fileExt';
import fileFilter from '@/utils/fileFilter';
import randomGenerator from '@/lib/helpers/randomGenerator';
import { NextResponse } from 'next/server';
import { generateSlug } from '@/utils/slugGenerator';
import { normalizeProductUrl } from '@/lib/productUrl';
import { requireProcurementUser } from '@/lib/procurement/assistance';

const prisma = createPrismaClient();

export async function POST(request: Request) {
  //GET FORM JSON DATA

  console.log('JESUS IS GOD');

  const {
    pidProduct,
    pidOrder,
    pidUser,
    emailUser,
    productName,
    productLink,
    productCategory: rawProductCategory,
    productPrice,
    domesticDeliveryCost,
    productWeight,
    productQuantity,
    productInfo,
  } = await request.json();
  let deliveryCost: string;
  try {
    deliveryCost = deliveryAmount(domesticDeliveryCost);
  } catch (error) {
    return NextResponse.json(
      {
        responsex: {
          status: 'INVALID_DELIVERY_COST',
          message: (error as Error).message,
        },
        successx: false,
      },
      { status: 400 },
    );
  }
  const textProblem = productTextProblem({
    productName,
    productLink,
    productInfo,
  });
  if (textProblem)
    return NextResponse.json(
      {
        responsex: {
          status: 'INVALID_PRODUCT_TEXT',
          message: textProblem.message,
          field: textProblem.field,
        },
        successx: false,
      },
      { status: 400 },
    );
  const productCategory = normalizeDeviceType(rawProductCategory);
  if (!validDeviceType(productCategory))
    return NextResponse.json(
      {
        responsex: {
          status: 'INVALID_PRODUCT',
          message: 'Choose Phone, Laptop or Other goods.',
        },
        successx: false,
      },
      { status: 400 },
    );
  const normalizedProductLink = normalizeProductUrl(productLink);
  let measurementValue = Number(productWeight);
  const quantityValue = Number(productQuantity);

  console.log('JESUS IS KING');

  if (
    productName === '' ||
    !normalizedProductLink ||
    //productCategory === '' ||
    productPrice === '' ||
    productQuantity === '' ||
    !Number.isFinite(quantityValue) ||
    (productCategory !== 'OTHER' && !Number.isSafeInteger(quantityValue)) ||
    quantityValue < 1
  ) {
    const responsex = {
      message: 'Fields cannot be submitted empty!',
      status: 'EMPTY_FIELD',
    };
    return NextResponse.json(
      { responsex, successx: true, userx: null },
      { status: 200 },
    );
  }

  const user = await requireProcurementUser();
  if (!user)
    return NextResponse.json(
      {
        responsex: { message: 'Please sign in again.', status: 'UNAUTHORIZED' },
        successx: false,
      },
      { status: 401 },
    );

  if (user) {
    /////////////// RETURN RESPONSE ///////////////
    //CREATE REQUEST

    const order = await prisma.orders.findFirst({
      where: { pidOrder, pidUser: user.pidUser },
      select: {
        currencyType: true,
        devicePhoneRateNgn: true,
        deviceLaptopRateNgn: true,
        destinationCountry: true,
        shippingPricingVersion: true,
        status: true,
        orderType: true,
      },
    });
    if (!order) {
      const responsex = {
        message: 'Order not found.',
        status: 'ORDER_NOT_FOUND',
      };
      return NextResponse.json(
        { responsex, successx: false, userx: null },
        { status: 404 },
      );
    }
    if (
      ['PARTNER_PROCUREMENT', 'PARTNER_API'].includes(order.orderType || '') ||
      !['saved', 'on-hold'].includes(String(order.status || ''))
    ) {
      const responsex = {
        message:
          'Products can only be changed while an order is saved or on hold.',
        status: 'ORDER_NOT_EDITABLE',
      };
      return NextResponse.json(
        { responsex, successx: false, userx: null },
        { status: 409 },
      );
    }
    const destination = order.destinationCountry
      ? await prisma.country.findUnique({
          where: { pidCountry: order.destinationCountry },
          select: { countryName: true },
        })
      : null;
    if (
      (order.status === 'saved' ||
        (order.devicePhoneRateNgn != null &&
          order.deviceLaptopRateNgn != null)) &&
      usesDeviceFlatFee(destination?.countryName, productCategory)
    )
      measurementValue = 0;
    else if (!Number.isFinite(measurementValue) || measurementValue <= 0)
      return NextResponse.json(
        {
          responsex: {
            status: 'INVALID_MEASUREMENT',
            message: 'Enter a per-item weight or volume greater than zero.',
          },
          successx: false,
        },
        { status: 400 },
      );
    const usesMeasurementPricing = order.shippingPricingVersion === 2;

    const createx = await prisma.$transaction(async (tx) => {
      await tx.$queryRaw`SELECT pidOrder FROM orders WHERE pidOrder=${pidOrder} FOR UPDATE`;
      const created = await tx.products.create({
        data: {
          pidProduct,
          pidOrder,
          pidUser: user.pidUser,
          productName,
          productLink: normalizedProductLink,
          productCategory,
          productPrice: parseFloat(productPrice),
          productWeight: usesMeasurementPricing ? null : measurementValue,
          shippingMeasurePerUnit: usesMeasurementPricing
            ? measurementValue
            : null,
          productQuantity: quantityValue,
          productInfo,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      });

      await saveDomesticDelivery(tx, pidOrder, order.currencyType || 'USD', [
        { pidProduct, amount: deliveryCost },
      ]);
      return created;
    });

    console.log(
      '..........................x...........................' + productWeight,
    );
    // CONFIRM THAT PROFILE DATA HAS BEEN UPDATED THEN UPLOAD IMAGE
    if (createx) {
      try {
        //GET FILE PAYLOAD
        const responsex = {
          message: 'Your product has been successfuly added!',
          status: 'SUCCESS',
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
