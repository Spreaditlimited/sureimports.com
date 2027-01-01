import { WarehouseError } from '@/lib/warehouse/policy';
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { verifyToken } from '@/lib/jwt';
import { createShippingRequest } from '@/lib/shipping/createShippingRequest';
import { resolveShippingOnlyMeasurement } from '@/lib/shipping/optionsServer';
import { notifyNewShippingOnlyRequest } from '@/lib/notifications/shippingOnly';

export async function POST(request: NextRequest) {
  const reply = (status: string, message: string, httpStatus = 400) =>
    NextResponse.json(
      {
        responsex: { status, message },
        successx: status === 'SUCCESS',
        userx: null,
      },
      { status: httpStatus },
    );
  if (
    request.headers.get('sec-fetch-site') === 'cross-site' ||
    (request.headers.get('origin') &&
      request.headers.get('origin') !== new URL(request.url).origin)
  )
    return reply(
      'FAILED',
      'Submit your shipping request from your dashboard.',
      403,
    );
  let pidUser: string;
  try {
    const payload = verifyToken(request.cookies.get('token')?.value || '');
    if (
      !payload ||
      typeof payload !== 'object' ||
      !('pidUser' in payload) ||
      typeof payload.pidUser !== 'string'
    )
      throw new Error();
    pidUser = payload.pidUser;
  } catch {
    return reply(
      'AUTH_REQUIRED',
      'Please sign in to create a shipping request.',
      401,
    );
  }
  try {
    const body = await request.json();
    if (body.pidUser && body.pidUser !== pidUser)
      return reply(
        'FAILED',
        'This request does not belong to your account.',
        403,
      );
    const user = await prisma.users.findUnique({
      where: { pidUser },
      select: { userFirstname: true, userLastname: true, userEmail: true },
    });
    if (!user) return reply('AUTH_REQUIRED', 'Please sign in again.', 401);
    const read = (key: string, max = 2000) =>
      typeof body[key] === 'string' ? body[key].trim().slice(0, max) : '';
    const shippingName = read('shippingName', 191),
      shippingTo = read('shippingTo', 100),
      shippingPlan = read('shippingPlan', 100),
      whatsappNumber = read('whatsappNumber', 32),
      description = read('description');
    if (
      !shippingName ||
      !shippingTo ||
      !shippingPlan ||
      !whatsappNumber ||
      !description
    )
      return reply('EMPTY_FIELD', 'Complete the required shipment fields.');
    let grossWeight: string;
    try {
      grossWeight = (
        await resolveShippingOnlyMeasurement(
          shippingTo,
          shippingPlan,
          body.grossWeight,
        )
      ).grossWeight;
    } catch (error) {
      return reply('FAILED', (error as Error).message);
    }
    const details = {
      pidUser,
      shippingPreference: body.shippingPreference,
      shippingPreferenceNotes: body.shippingPreferenceNotes,
      shippingName,
      shippingTo,
      shippingPlan,
      whatsappNumber,
      grossWeight,
      trackingNumber: read('trackingNumber', 191),
      expectedProducts: body.expectedProducts ?? [],
      expectedShipments: read('expectedShipments'),
      description,
      wantProductVerification: body.wantProductVerification === true,
      wantConsolidation: body.wantConsolidation === true,
      multipleSuppliers: body.multipleSuppliers === true,
    };
    const created = await createShippingRequest(details);
    try {
      await notifyNewShippingOnlyRequest({
        ...details,
        pidShippingOnly: created.shippingRequest.pidShippingOnly,
        customerEmail: user.userEmail,
        customerName:
          [user.userFirstname, user.userLastname].filter(Boolean).join(' ') ||
          shippingName,
      });
    } catch {
      console.error(
        'Shipping request saved; confirmation email could not be sent.',
      );
    }
    return reply('SUCCESS', 'Your shipping request has been submitted.', 200);
  } catch (error) {
    if (error instanceof WarehouseError)
      return reply('FAILED', error.message, error.status);
    return reply(
      'FAILED',
      'Could not save your shipping request. Please retry.',
      500,
    );
  }
}
