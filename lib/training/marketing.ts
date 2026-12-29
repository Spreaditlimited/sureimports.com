import { createHash } from 'node:crypto';
import { hasOptionalCookieConsent } from '@/lib/marketing/optionalConsent';
import { registrationAttribution } from '@/lib/marketing/registrationConversion';
import { sendFacebookLeadCapiEvent } from '@/lib/facebookCapi';

export const TRAINING_LEAD_NAME = 'Free Saturday import training';
export const TRAINING_LEAD_CATEGORY = 'training';

// A training enrolment is a lead whether its account was new or already existed.
// Browser and server share this opaque ID; retries must not create another lead.
export function trainingLeadEventId(
  request: Request,
  registration: { id: string | null; queued: boolean },
) {
  if (
    process.env.NODE_ENV !== 'production' ||
    !hasOptionalCookieConsent(request.headers.get('cookie') || '') ||
    !registration.queued ||
    !registration.id
  )
    return null;
  return `training_${createHash('sha256').update(`sureimports:training:${registration.id}`).digest('hex')}`;
}

export async function deliverTrainingLead(input: {
  request: Request;
  eventId: string | null;
  email: string;
  whatsapp: string;
  attribution: unknown;
}) {
  if (
    !input.eventId ||
    process.env.NODE_ENV !== 'production' ||
    !hasOptionalCookieConsent(input.request.headers.get('cookie') || '')
  )
    return;
  const pixelId = process.env.NEXT_PUBLIC_FACEBOOK_PIXEL_ID;
  const accessToken = process.env.FACEBOOK_CAPI_ACCESS_TOKEN;
  if (!pixelId || !accessToken) {
    console.warn('Training Meta CAPI not configured', {
      pixelConfigured: Boolean(pixelId),
      tokenConfigured: Boolean(accessToken),
    });
    return;
  }
  const attribution = registrationAttribution(input.request, input.attribution);
  try {
    await sendFacebookLeadCapiEvent({
      eventName: 'Lead',
      pixelId,
      accessToken,
      eventId: input.eventId,
      eventTime: Math.floor(Date.now() / 1000),
      // Never send query strings, emails or private booking/setup tokens as URLs.
      eventSourceUrl: `${new URL(input.request.url).origin}/register`,
      testEventCode: process.env.FACEBOOK_TEST_EVENT_CODE || null,
      userData: {
        email: input.email,
        phone: input.whatsapp,
        clientIpAddress:
          input.request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
          input.request.headers.get('x-real-ip'),
        clientUserAgent: input.request.headers.get('user-agent'),
        fbp: attribution.fbp as string | undefined,
        fbc: attribution.fbc as string | undefined,
      },
      customData: {
        content_name: TRAINING_LEAD_NAME,
        content_category: TRAINING_LEAD_CATEGORY,
        source: 'training_registration',
      },
    });
  } catch (error) {
    // Analytics failure must never turn a saved registration into an error.
    console.error('Training Meta lead delivery failed', {
      eventId: input.eventId,
      status:
        (error as { status?: number }).status || 'network_or_acknowledgement',
    });
  }
}
