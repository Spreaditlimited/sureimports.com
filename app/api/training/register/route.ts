import {
  INVITE_COOKIE,
  inviteFromCookie,
} from '@/lib/training/invitation-policy';
import {
  invitationProfile,
  invitationsEnabled,
} from '@/lib/training/invitations';
import { guardPublicForm } from '@/lib/security/publicFormGuard';
import { after, type NextRequest } from 'next/server';
import { resolveAffiliateReference } from '@/lib/affiliate/attribution';
import { CAPTCHA_ACTION, registrationInput } from '@/lib/training/policy';
import { enrol } from '@/lib/training/store';
import { deliverTrainingEmails } from '@/lib/training/delivery';
import { trainingToken } from '@/lib/training/tokens';
import { trainingMeasurement } from '@/lib/training/acquisition';
import {
  deliverTrainingLead,
  trainingLeadEventId,
} from '@/lib/training/marketing';

export const maxDuration = 60;

export async function POST(request: NextRequest) {
  const securityFailure = await guardPublicForm(request, {
    scope: 'training-registration',
    action: CAPTCHA_ACTION,
    ipMax: 8,
    identityMax: 3,
  });
  if (securityFailure) return securityFailure;

  const headers = { 'Cache-Control': 'no-store' };
  let input;
  let attribution: unknown;
  let measurement;
  try {
    const body = await request.json();
    input = registrationInput(body);
    attribution = body.facebookAttribution;
    measurement = trainingMeasurement(request, body.registrationSource);
  } catch (error) {
    return Response.json(
      { error: (error as Error).message },
      { status: 400, headers },
    );
  }
  try {
    // Check required signing configuration before persisting an enrolment.
    trainingToken('00000000-0000-0000-0000-000000000000');
    const affiliateRef = await resolveAffiliateReference(request, input.email);
    const inviteCode =
      inviteFromCookie(request.cookies?.get(INVITE_COOKIE)?.value) || undefined;
    // An account created concurrently through another entry point is safely reused.
    let registration;
    try {
      registration = await enrol({
        ...input,
        affiliateRef,
        inviteCode,
        measurement,
      });
    } catch (error) {
      if ((error as { code?: string }).code !== 'P2002') throw error;
      registration = await enrol({
        ...input,
        affiliateRef,
        inviteCode,
        measurement,
      });
    }
    const leadEventId = trainingLeadEventId(request, registration);
    after(async () => {
      await Promise.allSettled([
        deliverTrainingEmails(),
        deliverTrainingLead({
          request,
          registrationId: registration.queued ? registration.id : null,
          eventId: leadEventId,
          email: input.email,
          whatsapp: input.whatsapp,
          attribution,
        }),
      ]);
    });
    // No account-existence disclosure, tokens, private details or session reassignment.
    return Response.json(
      {
        ok: true,
        leadEventId,
        inviteUrl:
          registration.queued && registration.id && (await invitationsEnabled())
            ? (await invitationProfile(registration.id)).url
            : undefined,
        message:
          process.env.NODE_ENV === 'development'
            ? 'Local preview: your registration is saved. Emails are held for review and have not been sent.'
            : 'Please check your email for your training details. If you have already registered, your existing registration stays unchanged.',
      },
      { headers },
    );
  } catch (error) {
    if ((error as Error).message === 'TRAINING_NOT_OPEN')
      return Response.json(
        {
          code: 'TRAINING_NOT_OPEN',
          error: 'Registration is not open yet. Please check back shortly.',
        },
        { status: 409, headers },
      );
    console.error('Training registration unavailable', {
      code: (error as { code?: string }).code || 'REGISTRATION_UNAVAILABLE',
    });
    return Response.json(
      {
        error: 'We could not save your registration. Please try again shortly.',
      },
      { status: 503, headers },
    );
  }
}
