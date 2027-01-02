import { deliveryAmount } from '@/lib/procurement/domesticDelivery';
import { saveDomesticDelivery } from '@/lib/procurement/domesticDeliveryStore';
import { productTextProblem } from '@/lib/procurement/productFieldLimits';
import { validDeviceType, usesDeviceFlatFee, normalizeDeviceType } from '@/lib/procurement/deviceShipping';
import { NextRequest, NextResponse } from 'next/server';
import { createHash } from 'node:crypto';
import {
  productDraftSchema,
  productProblem,
  shops,
  inspectProductLink,
} from '@/lib/procurement/publicDraft';
import { prisma } from '@/lib/prisma';
import randomGenerator from '@/lib/helpers/randomGenerator';
import { generateToken, verifyToken } from '@/lib/jwt';
import { resolvePublicAccount } from '@/lib/auth/resolvePublicAccount';
import { sendFacebookLeadCapiEvent } from '@/lib/facebookCapi';
import { PROCUREMENT_RESUME_CHECKOUT_PATH } from '@/lib/auth/loginRedirect';
import { normalizeProductUrl } from '@/lib/productUrl';
import { resolveNewProcurementShippingPricing } from '@/lib/procurement/shippingPricing';

type ProductInput = {
  productName: string;
  productLink: string;
  productPrice: number;
  domesticDeliveryCost: string;
  productCategory?: string;
  productWeight: number;
  productQuantity: number;
  productInfo?: string;
};

type Payload = {
  draftId?: string;
  shop?: string;
  account?: {
    firstName?: string;
    lastName?: string;
    email?: string;
    phone?: string;
  };
  order: {
    orderName: string;
    destinationCountry: string;
    currencyType: string;
    shippingPlan: string;
    orderCategory: string;
    shippingAddress: string;
  };
  products: ProductInput[];
  fbEventId?: string;
  fbp?: string;
  fbc?: string;
  pageUrl?: string;
  allowSeparateOrder?: boolean;
};

function normalize(value: string | undefined): string {
  return (value || '').trim();
}

function getIpAddress(req: Request) {
  const forwardedFor = req.headers.get('x-forwarded-for');
  if (forwardedFor) {
    const first = forwardedFor.split(',')[0]?.trim();
    if (first) return first;
  }
  const realIp = req.headers.get('x-real-ip');
  if (realIp) return realIp;
  return null;
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as Payload;
    const products = Array.isArray(body?.products) ? body.products : [];

    if (!body?.order) {
      return NextResponse.json(
        { statusx: 'FAILED_VALIDATION', message: 'Missing order payload.' },
        { status: 400 },
      );
    }

    if (products.length === 0) {
      return NextResponse.json(
        { statusx: 'FAILED_VALIDATION', message: 'Add at least one product.' },
        { status: 400 },
      );
    }

    let pidOrder = `DR${Date.now()}`;
    const orderName =
      normalize(body.order.orderName) ||
      `China order — ${new Date().toISOString().slice(0, 10)}`;
    const destinationCountry = normalize(body.order.destinationCountry);
    const currencyType = normalize(body.order.currencyType);
    const shippingPlan = normalize(body.order.shippingPlan);
    const orderCategory = normalize(body.order.orderCategory);
    const shippingAddress = normalize(body.order.shippingAddress);

    if (
      !orderName ||
      !destinationCountry ||
      !['CNY', 'USD'].includes(currencyType) ||
      !shippingPlan ||
      !orderCategory
    ) {
      return NextResponse.json(
        {
          statusx: 'FAILED_VALIDATION',
          message: 'Please complete all order fields.',
        },
        { status: 400 },
      );
    }

    for (const item of products) {
      const textProblem = productTextProblem(item);
      if (textProblem) return NextResponse.json({ statusx: 'FAILED_VALIDATION', message: textProblem.message, field: textProblem.field }, { status: 400 });
    }

    try { for (const item of products) deliveryAmount(item.domesticDeliveryCost); }
    catch (error) { return NextResponse.json({ statusx: 'FAILED_VALIDATION', message: (error as Error).message }, { status: 400 }); }
    const normalizedProducts = products.map((item) => ({
      ...item,
      pidProduct: `PRD${Date.now()}${randomGenerator(8)}`,
      productCategory: normalizeDeviceType(item.productCategory) as string,
      productLink: normalizeProductUrl(item.productLink),
    }));

    const invalidProduct = normalizedProducts.find(
      (item) =>
        !normalize(item.productName) ||
        !item.productLink ||
        !Number.isFinite(Number(item.productPrice)) ||
        Number(item.productPrice) < 0.01 ||
        !validDeviceType(item.productCategory) ||
        !Number.isSafeInteger(Number(item.productQuantity)) ||
        Number(item.productQuantity) < 1,
    );

    if (invalidProduct) {
      return NextResponse.json(
        {
          statusx: 'FAILED_VALIDATION',
          message:
            'Each product requires a valid web link, name, price/weight/quantity and product shipping override.',
        },
        { status: 400 },
      );
    }

    for (const item of normalizedProducts) {
      const detected = inspectProductLink(item.productLink || '').shop;
      if (detected && detected.currency !== currencyType)
        return NextResponse.json(
          {
            message:
              'Please keep products in one currency. Create a separate order for products priced in another currency.',
          },
          { status: 400 },
        );
    }

    if (body.draftId) {
      if (!/^[a-zA-Z0-9-]{16,80}$/.test(body.draftId))
        return NextResponse.json(
          { message: 'Invalid draft identifier.' },
          { status: 400 },
        );
      const shop = shops.find((s) => s.id === body.shop);
      if (!shop || (shop.currency && shop.currency !== currencyType))
        return NextResponse.json(
          { message: 'Please check your website and currency selection.' },
          { status: 400 },
        );
      for (const item of products) {
        const parsed = productDraftSchema.safeParse(item);
        const problem = parsed.success
          ? productProblem(parsed.data, shop.id, currencyType)
          : 'Please review your product details.';
        if (problem)
          return NextResponse.json({ message: problem }, { status: 400 });
      }
    }

    let shippingPricing;
    try {
      shippingPricing = await resolveNewProcurementShippingPricing(
        destinationCountry,
        shippingPlan,
        orderCategory,
      );
    } catch (error) {
      return NextResponse.json(
        {
          statusx: 'INVALID_SHIPPING_SELECTION',
          message:
            error instanceof Error
              ? error.message
              : 'Invalid shipping selection.',
        },
        { status: 400 },
      );
    }

    for (const item of normalizedProducts) {
      if (usesDeviceFlatFee(shippingPricing.countryName, item.productCategory)) item.productWeight = 0;
      else if (!Number.isFinite(Number(item.productWeight)) || Number(item.productWeight) <= 0) return NextResponse.json({ statusx: 'FAILED_VALIDATION', message: 'Enter a per-item weight or volume greater than zero for products without a flat device fee.' }, { status: 400 });
    }

    const token = request.cookies.get('token')?.value;
    let authenticatedPidUser: string | null = null;

    if (token) {
      const payload = verifyToken(token);
      if (payload && typeof payload === 'object' && 'pidUser' in payload) {
        authenticatedPidUser = String(payload.pidUser);
      }
    }

    if (!authenticatedPidUser) {
      return NextResponse.json(
        {
          statusx: 'AUTH_REQUIRED',
          message: 'Please sign in or create an account to save your order.',
          loginPath: `/auth/login?next=${encodeURIComponent(PROCUREMENT_RESUME_CHECKOUT_PATH)}`,
        },
        { status: 401 },
      );
    }

    const email = normalize(body?.account?.email).toLowerCase();

    const account = await resolvePublicAccount({
      authenticatedPidUser,
      email,
      firstName: normalize(body?.account?.firstName),
      lastName: normalize(body?.account?.lastName),
      phone: normalize(body?.account?.phone),
      attributionRequest: request,
    });
    if (account.status === 'login_required') {
      return NextResponse.json(
        {
          statusx: 'ACCOUNT_EXISTS_LOGIN_REQUIRED',
          message:
            'An account with this email already exists. Please sign in to continue.',
          loginPath: `/auth/login?next=${encodeURIComponent(PROCUREMENT_RESUME_CHECKOUT_PATH)}`,
        },
        { status: 409 },
      );
    }
    const { user, createdNewAccount } = account;

    if (body.draftId) {
      pidOrder = `DR${createHash('sha256').update(`${user.pidUser}:${body.draftId}`).digest('hex').slice(0, 24)}`;
      const previous = await prisma.orders.findUnique({ where: { pidOrder } });
      if (previous)
        return NextResponse.json({
          statusx: 'SUCCESS',
          redirectTo: `/dashboard/procurement/view-order/${pidOrder}?statusx=saved`,
        });
    }

    const existingDraft = await prisma.orders.findFirst({
      where: {
        pidUser: user.pidUser,
        status: 'saved',
        mergedIntoOrderId: null,
      },
      orderBy: { updatedAt: 'desc' },
      select: { pidOrder: true, orderName: true },
    });
    if (body.draftId && existingDraft?.pidOrder === pidOrder)
      return NextResponse.json({
        statusx: 'SUCCESS',
        redirectTo: `/dashboard/procurement/view-order/${pidOrder}?statusx=saved`,
      });
    if (existingDraft && body.allowSeparateOrder !== true) {
      return NextResponse.json(
        {
          statusx: 'EXISTING_SAVED_ORDERS',
          message:
            'You already have a saved order. Continue it from your dashboard, or explicitly choose a separate shipment.',
          existingDraft,
          continuePath: `/dashboard/procurement/add-product/${existingDraft.pidOrder}`,
        },
        { status: 409 },
      );
    }

    try {
      await prisma.$transaction(async (tx) => {
        await tx.orders.create({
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

        await tx.products.createMany({
          data: normalizedProducts.map((item) => ({
            pidProduct: item.pidProduct,
            pidOrder,
            pidUser: user.pidUser,
            productName: normalize(item.productName),
            productLink: item.productLink!,
            productPrice: Number(item.productPrice),
            productCategory: item.productCategory,
            shippingMeasurePerUnit: Number(item.productWeight),
            productQuantity: Number(item.productQuantity),
            productInfo: normalize(item.productInfo),
            createdAt: new Date(),
            updatedAt: new Date(),
          })),
        });
        await saveDomesticDelivery(tx, pidOrder, currencyType, normalizedProducts.map((item) => ({ pidProduct: item.pidProduct, amount: item.domesticDeliveryCost })));
      });
    } catch (error) {
      // The unique deterministic order ID makes concurrent retries safe.
      const previous = body.draftId
        ? await prisma.orders.findUnique({ where: { pidOrder } })
        : null;
      if (!previous || previous.pidUser !== user.pidUser) throw error;
      return NextResponse.json({
        statusx: 'SUCCESS',
        redirectTo: `/dashboard/procurement/view-order/${pidOrder}?statusx=saved`,
      });
    }

    // Non-blocking CAPI lead event for public procurement submissions.
    try {
      const pixelId = process.env.NEXT_PUBLIC_FACEBOOK_PIXEL_ID;
      const accessToken = process.env.FACEBOOK_CAPI_ACCESS_TOKEN;
      if (pixelId && accessToken && body.fbEventId) {
        const estimatedValue = products.reduce(
          (sum, item) =>
            sum + Number(item.productPrice) * Number(item.productQuantity),
          0,
        );
        await sendFacebookLeadCapiEvent({
          pixelId,
          accessToken,
          eventId: body.fbEventId,
          eventSourceUrl: body.pageUrl || null,
          testEventCode: process.env.FACEBOOK_TEST_EVENT_CODE || null,
          userData: {
            email: body?.account?.email || user.userEmail || null,
            phone: body?.account?.phone || user.userPhone || null,
            clientIpAddress: getIpAddress(request),
            clientUserAgent: request.headers.get('user-agent'),
            fbp: body.fbp || null,
            fbc: body.fbc || null,
          },
          customData: {
            content_name: 'Buy From Chinese Websites Submission',
            content_category: 'Procurement',
            num_items: products.length,
            value: Number.isFinite(estimatedValue) ? estimatedValue : 0,
            currency: currencyType || 'USD',
          },
        });
      }
    } catch (capiError) {
      console.error('procurement bootstrap Facebook CAPI failed:', capiError);
    }

    const authToken = generateToken({
      pidUser: user.pidUser,
      userEmail: user.userEmail,
      userFirstname: user.userFirstname,
      userImage: user.userImage,
    });

    const response = NextResponse.json(
      {
        statusx: 'SUCCESS',
        message: 'Order created successfully.',
        redirectTo: `/dashboard/procurement/view-order/${pidOrder}?statusx=saved`,
        createdNewAccount,
      },
      { status: 200 },
    );

    response.cookies.set('token', authToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
    });

    return response;
  } catch (error) {
    console.error('bootstrap-order error:', error);
    return NextResponse.json(
      { statusx: 'FAILED', message: 'Unable to create order at this time.' },
      { status: 500 },
    );
  }
}
