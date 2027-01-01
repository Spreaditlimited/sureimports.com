import { after, NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { generateToken, verifyToken } from '@/lib/jwt';
import { WarehouseError } from '@/lib/warehouse/policy';
import { guardPublicForm } from '@/lib/security/publicFormGuard';
import { resolveShippingOnlyMeasurement } from '@/lib/shipping/optionsServer';
import {
  publicShippingInput,
  savePublicShippingRequest,
} from '@/lib/shipping/publicRequest';
import { completePublicAccountCreation } from '@/lib/auth/resolvePublicAccount';
import { dispatchWarehouseEmails } from '@/lib/warehouse/notifications';
import { notifyNewShippingOnlyRequest } from '@/lib/notifications/shippingOnly';
import { websiteShippingOwner } from '@/lib/shipping/createShippingRequest';
import { sendAffiliateAccountNotification } from '@/lib/affiliate/emailNotifications';
import { sendFacebookLeadCapiEvent } from '@/lib/facebookCapi';
import { SHIPPING_ONLY_RESUME_PATH } from '@/lib/auth/loginRedirect';
import { randomUUID } from 'node:crypto';
export const maxDuration = 60;
export async function POST(request: NextRequest) {
  if (request.headers.get('sec-fetch-site') === 'cross-site')
    return NextResponse.json(
      { message: 'Submit this request from Sure Imports.' },
      { status: 403 },
    );
  const security = await guardPublicForm(request, {
    scope: 'public-shipping-request',
    action: 'shipping_request',
    ipMax: 60,
    identityMax: 6,
    maxBodyBytes: 320000,
  });
  if (security) return security;
  try {
    const body = await request.json();
    const input = publicShippingInput(body);
    const token = request.cookies.get('token')?.value;
    const payload = token ? verifyToken(token) : null;
    const authenticatedPidUser =
      payload &&
      typeof payload === 'object' &&
      'pidUser' in payload &&
      typeof payload.pidUser === 'string'
        ? payload.pidUser
        : null;
    if (!authenticatedPidUser && !input.account)
      throw new WarehouseError(
        'Enter your name and email so we can create your shipment account.',
        400,
      );
    input.request.grossWeight = (
      await resolveShippingOnlyMeasurement(
        input.request.shippingTo,
        input.request.shippingPlan,
        input.request.grossWeight,
      )
    ).grossWeight;
    const result = await savePublicShippingRequest(
      prisma,
      input,
      authenticatedPidUser,
      request,
    );
    if (result.status === 'login_required')
      return NextResponse.json(
        {
          statusx: 'ACCOUNT_EXISTS_LOGIN_REQUIRED',
          message:
            'Please sign in to your existing Sure Imports account to save this shipment.',
          loginPath: `/auth/login?next=${encodeURIComponent(SHIPPING_ONLY_RESUME_PATH)}&email=${encodeURIComponent(input.account?.email || '')}`,
        },
        { status: 409 },
      );
    const { user, reference, created, createdNewAccount, workspaceId } = result;
    // The account and shipment have committed before any onboarding effect can run.
    if (createdNewAccount) {
      try {
        await completePublicAccountCreation(user, request);
      } catch {
        console.error('Shipping account onboarding attribution needs review', {
          reference,
        });
      }
    }
    after(async () => {
      const deliverEmails =
        process.env.NODE_ENV === 'production' ||
        process.env.SHIPPING_ONLY_EMAILS_ENABLED === 'true';
      try {
        const owner = await websiteShippingOwner(user.pidUser);
        if (owner) {
          const attribution = await prisma.shipping_request_attributions.upsert(
            {
              where: { pidShippingOnly: reference },
              update: {},
              create: {
                pidAttribution: 'sattr_' + randomUUID(),
                pidShippingOnly: reference,
                affiliateId: owner.affiliateId,
                referralId: owner.referralId,
                sourceType: owner.sourceType,
                sourceReference: `${owner.sourceReference}:${reference}`.slice(
                  0,
                  191,
                ),
              },
            },
          );
          if (created && deliverEmails)
            await sendAffiliateAccountNotification({
              affiliateId: owner.affiliateId,
              eventKey: `shipping:owned:${attribution.pidAttribution}`,
              eventType: 'SHIPPING_REQUEST_OWNED',
              subject: 'A shipping request was attributed to you',
              title: 'You own a new shipping request',
              message:
                'A referred customer submitted a Ship With Us request. Eligible commission follows the final paid invoice.',
              facts: [{ label: 'Request', value: reference }],
              actionLabel: 'Open affiliate dashboard',
              actionPath: '/dashboard/referrals',
            });
        }
      } catch {
        console.error('Shipping attribution needs review', { reference });
      }
      await dispatchWarehouseEmails(prisma);
      if (!created || !deliverEmails) return;
      try {
        await notifyNewShippingOnlyRequest({
          pidShippingOnly: reference,
          customerName:
            [user.userFirstname, user.userLastname].filter(Boolean).join(' ') ||
            'Customer',
          customerEmail: user.userEmail,
          whatsappNumber: input.request.whatsappNumber,
          shippingName: input.request.shippingName,
          shippingTo: input.request.shippingTo,
          shippingPlan: input.request.shippingPlan,
          grossWeight: input.request.grossWeight,
          trackingNumber: '',
          expectedShipments: input.request.expectedShipments,
          description: input.request.expectedShipments,
        });
      } catch {
        console.error('Shipping confirmation needs review', { reference });
      }
      try {
        if (
          process.env.NEXT_PUBLIC_FACEBOOK_PIXEL_ID &&
          process.env.FACEBOOK_CAPI_ACCESS_TOKEN &&
          typeof body.fbEventId === 'string' &&
          body.fbEventId.length <= 191
        )
          await sendFacebookLeadCapiEvent({
            pixelId: process.env.NEXT_PUBLIC_FACEBOOK_PIXEL_ID,
            accessToken: process.env.FACEBOOK_CAPI_ACCESS_TOKEN,
            eventId: body.fbEventId,
            eventSourceUrl:
              typeof body.pageUrl === 'string' ? body.pageUrl : null,
            testEventCode: process.env.FACEBOOK_TEST_EVENT_CODE || null,
            userData: {
              email: user.userEmail,
              phone: input.request.whatsappNumber,
              clientIpAddress:
                request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
                null,
              clientUserAgent: request.headers.get('user-agent'),
              fbp: typeof body.fbp === 'string' ? body.fbp : null,
              fbc: typeof body.fbc === 'string' ? body.fbc : null,
            },
            customData: {
              content_name: 'Shipping Only Submission',
              content_category: 'Shipping Only',
              value: 1,
              currency: 'NGN',
            },
          });
      } catch {
        console.error('Shipping measurement event could not be sent', {
          reference,
        });
      }
    });
    const response = NextResponse.json(
      {
        statusx: 'SUCCESS',
        message: 'Your shipment request is saved.',
        redirectTo: `/dashboard/warehouse/${encodeURIComponent(workspaceId)}${createdNewAccount ? '?account=created' : ''}`,
        trackingNumber: reference,
        createdNewAccount,
      },
      { headers: { 'Cache-Control': 'private, no-store' } },
    );
    response.cookies.set(
      'token',
      generateToken({
        pidUser: user.pidUser,
        userEmail: user.userEmail,
        userFirstname: user.userFirstname,
        userImage: user.userImage,
      }),
      {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/',
      },
    );
    return response;
  } catch (error) {
    if (error instanceof WarehouseError)
      return NextResponse.json(
        { statusx: 'FAILED_VALIDATION', message: error.message },
        { status: error.status },
      );
    console.error('Public shipping request could not be saved');
    return NextResponse.json(
      {
        statusx: 'FAILED',
        message: 'Your request could not be saved. Please retry.',
      },
      { status: 503 },
    );
  }
}
