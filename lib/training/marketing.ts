import { createHash } from 'node:crypto';
import { hasOptionalCookieConsent } from '@/lib/marketing/optionalConsent';
import { registrationAttribution } from '@/lib/marketing/registrationConversion';
import { sendFacebookLeadCapiEvent } from '@/lib/facebookCapi';
import {
  claimTrainingLead,
  finishTrainingLead,
  skipTrainingLead,
  trainingLeadAttempt,
} from './measurement-store';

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
    !hasOptionalCookieConsent(request.headers.get('cookie') || '', '/register') ||
    !registration.queued ||
    !registration.id
  )
    return null;
  return `training_${createHash('sha256').update(`sureimports:training:${registration.id}`).digest('hex')}`;
}

export async function deliverTrainingLead(input: {
  request: Request;
  registrationId: string | null;
  eventId: string | null;
  email: string;
  whatsapp: string;
  attribution: unknown;
}) {
  if (!input.registrationId) return;
  if (!hasOptionalCookieConsent(input.request.headers.get('cookie') || '', '/register'))
    return;
  const id = input.registrationId;
  // Measurement failures cannot affect the saved booking or its email delivery.
  try {
    if (!input.eventId || process.env.NODE_ENV !== 'production') {
      await skipTrainingLead(id, 'NON_PRODUCTION');
      return;
    }
    const pixelId = process.env.NEXT_PUBLIC_FACEBOOK_PIXEL_ID;
    const accessToken = process.env.FACEBOOK_CAPI_ACCESS_TOKEN;
    if (!pixelId || !accessToken) {
      await skipTrainingLead(id, 'NOT_CONFIGURED');
      console.warn('Training Meta CAPI not configured', {
        pixelConfigured: Boolean(pixelId),
        tokenConfigured: Boolean(accessToken),
      });
      return;
    }
    const attribution = registrationAttribution(
      input.request,
      input.attribution,
    );
    if (
      !(await claimTrainingLead({
        id,
        eventId: input.eventId,
        hasFbp: Boolean(attribution.fbp),
        hasFbc: Boolean(attribution.fbc),
      }))
    )
      return;
    const eventTime = Math.floor(Date.now() / 1000);
    for (let attempt = 0; attempt < 3; attempt++) {
      await trainingLeadAttempt(id);
      let result;
      try {
        result = await sendFacebookLeadCapiEvent({
          eventName: 'Lead',
          pixelId,
          accessToken,
          eventId: input.eventId,
          eventTime,
          // Never send query strings, emails or private booking/setup tokens as URLs.
          eventSourceUrl: `${new URL(input.request.url).origin}/register`,
          testEventCode: process.env.FACEBOOK_TEST_EVENT_CODE || null,
          userData: {
            email: input.email,
            phone: input.whatsapp,
            clientIpAddress:
              input.request.headers
                .get('x-forwarded-for')
                ?.split(',')[0]
                ?.trim() || input.request.headers.get('x-real-ip'),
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
        const { status, providerCode, providerSubcode } = error as {
          status?: number;
          providerCode?: number;
          providerSubcode?: number;
        };
        const retry = !status || status === 429 || status >= 500;
        if (retry && attempt < 2) {
          await new Promise((resolve) =>
            setTimeout(resolve, (attempt + 1) * 500),
          );
          continue;
        }
        const code = `HTTP_${status || 'NETWORK_OR_ACK'}${providerCode ? `_META_${providerCode}` : ''}${providerSubcode ? `_${providerSubcode}` : ''}`;
        await finishTrainingLead(id, { error: code.slice(0, 100) });
        console.error('Training Meta lead delivery failed', {
          eventId: input.eventId,
          status: code,
          attempts: attempt + 1,
        });
        return;
      }
      // Keep DB acknowledgment outside the network retry: a receipt write failure
      // must not trigger another send of an already acknowledged event.
      const trace =
        typeof result.fbtrace_id === 'string' &&
        /^[a-zA-Z0-9_-]{1,100}$/.test(result.fbtrace_id)
          ? result.fbtrace_id
          : null;
      await finishTrainingLead(id, {
        received: Number(result.events_received),
        trace,
      });
      console.info('Training Meta lead delivered', {
        eventId: input.eventId,
        eventsReceived: Number(result.events_received),
        trace,
      });
      return;
    }
  } catch {
    console.error('Training Meta measurement record unavailable', {
      registrationId: id,
      eventId: input.eventId,
    });
  }
}
