import { invitationProfile, invitationsEnabled } from './invitations';
import { randomUUID } from 'node:crypto';
import type { PrismaClient } from '@prisma/client';
import { brevoFetch, isBrevoRelayConfigured } from '@/lib/brevo-transport.mjs';
import { prisma } from '@/lib/prisma';
import { trainingEmail } from './email';
import { findRegistration, programme } from './store';
import type { NoticeKind } from './policy';

type Mail = ReturnType<typeof trainingEmail>;
type Send = (mail: Mail, key: string) => Promise<string>;
export async function sendTrainingEmail(mail: Mail, key: string) {
  const response = await brevoFetch('/smtp/email', {
    method: 'POST',
    body: JSON.stringify({
      sender: {
        name: 'Sure Imports',
        email: process.env.TRAINING_FROM_EMAIL || 'insights@sureimports.com',
      },
      to: [{ email: mail.to }],
      subject: mail.subject,
      htmlContent: mail.html,
      headers: { 'X-Mailin-custom': `training:${key}` },
      ...(mail.calendar
        ? {
            attachment: [
              {
                name: 'Sure-Imports-Training.ics',
                content: Buffer.from(mail.calendar).toString('base64'),
              },
            ],
          }
        : {}),
    }),
  });
  if (!response.ok) {
    const data = await response.json().catch(() => null);
    const code = data?.code;
    // A positive rejection is safe to retry; a lost acknowledgement is not.
    throw Object.assign(Error('EMAIL_REJECTED'), {
      retryable: response.status === 429 || response.status >= 500,
      providerStatus: response.status,
      providerCode:
        typeof code === 'string' && /^[A-Za-z_][A-Za-z0-9_.-]{0,63}$/.test(code)
          ? code
          : undefined,
      relayRequestId: response.headers.get('x-brevo-relay-request-id'),
    });
  }
  const result = await response.json();
  if (typeof result.messageId !== 'string')
    throw Error('EMAIL_OUTCOME_UNCONFIRMED');
  return result.messageId.slice(0, 191);
}

export async function deliverTrainingEmails(
  db: PrismaClient = prisma,
  options: { send?: Send; limit?: number } = {},
) {
  // Local previews never transmit real messages. Tests inject a recording sender.
  if (
    !options.send &&
    (process.env.NODE_ENV !== 'production' ||
      process.env.TRAINING_EMAILS_ENABLED !== '1' ||
      !isBrevoRelayConfigured())
  )
    return { disabled: true, checked: 0, sent: 0 };
  // A large class must not outgrow the 15-minute reminder window. Keep the
  // batch bounded and use at most five concurrent claims/provider requests.
  const limit = Math.min(200, Math.max(1, options.limit || 200));
  await db.$executeRaw`UPDATE training_outbox SET status='REVIEW',lastError='EMAIL_OUTCOME_UNCONFIRMED',leaseToken=NULL,leaseUntil=NULL,updatedAt=NOW(3) WHERE channel='EMAIL' AND status='SENDING' AND leaseUntil<NOW(3)`;
  await db.$executeRaw`UPDATE training_outbox n JOIN training_registrations r ON r.id=n.registrationId LEFT JOIN training_rebookings b ON b.id=n.bookingKey AND b.registrationId=r.id SET n.status='EXPIRED',n.updatedAt=NOW(3) WHERE n.channel='EMAIL' AND n.status='PENDING' AND n.kind<>'CANCELLED' AND COALESCE(b.startsAt,r.startsAt)<=NOW(3)`;
  const rows = await db.$queryRaw<
    Array<{
      id: string;
      registrationId: string;
      kind: NoticeKind;
      bookingKey: string;
    }>
  >`SELECT n.id,n.registrationId,n.kind,n.bookingKey FROM training_outbox n WHERE n.status='PENDING' AND n.channel='EMAIL' AND n.dueAt<=NOW(3) AND (n.kind IN ('CONFIRMATION','CANCELLED') OR EXISTS(SELECT 1 FROM training_outbox c WHERE c.registrationId=n.registrationId AND c.bookingKey=n.bookingKey AND c.channel='EMAIL' AND c.kind='CONFIRMATION' AND c.status='SENT')) ORDER BY n.dueAt,n.createdAt LIMIT ${limit}`;
  let sent = 0;
  const deadline = Date.now() + 45000;
  async function deliverRow(row: (typeof rows)[number]) {
    const lease = randomUUID();
    const claimed = await db.$transaction(async (tx) => {
      await programme(tx, true);
      const registration = await findRegistration(
        row.registrationId,
        tx,
        row.bookingKey || '',
      );
      if (!registration) return null;
      const contact = await tx.marketing_contacts.findUnique({
        where: { email: registration.email },
        select: {
          bouncedAt: true,
          complainedAt: true,
          status: true,
          consentStatus: true,
        },
      });
      const user = await tx.users.findUnique({
        where: { pidUser: registration.pidUser },
        select: {
          userStatus: true,
          loginKey: true,
          loginStamp: true,
          cidStatus: true,
        },
      });
      const blocked =
        !user ||
        user.userStatus !== 'AL1' ||
        contact?.bouncedAt ||
        contact?.complainedAt ||
        ['BOUNCED', 'COMPLAINED', 'ARCHIVED', 'SUPPRESSED'].includes(
          contact?.status || '',
        ) ||
        ['SUPPRESSED', 'TEST_ONLY'].includes(contact?.consentStatus || '');
      const cancelled =
        row.kind !== 'CANCELLED' &&
        (registration.status !== 'REGISTERED' ||
          registration.sessionStatus !== 'OPEN' ||
          (row.kind !== 'CONFIRMATION' && registration.remindersStoppedAt));
      if (blocked || cancelled) {
        await tx.$executeRaw`UPDATE training_outbox SET status=${blocked ? 'SUPPRESSED' : 'CANCELLED'},updatedAt=NOW(3) WHERE id=${row.id} AND status='PENDING'`;
        return null;
      }
      const count =
        await tx.$executeRaw`UPDATE training_outbox SET status='SENDING',attempts=attempts+1,leaseToken=${lease},leaseUntil=DATE_ADD(NOW(3),INTERVAL 2 MINUTE),updatedAt=NOW(3) WHERE id=${row.id} AND status='PENDING' AND dueAt<=NOW(3)`;
      return count === 1 ? { registration, user } : null;
    });
    if (!claimed) return;
    try {
      const providerId = await (options.send || sendTrainingEmail)(
        trainingEmail(
          claimed.registration,
          row.kind,
          claimed.user,
          (await invitationsEnabled(db))
            ? (await invitationProfile(claimed.registration.id, db)).url
            : undefined,
        ),
        row.id,
      );
      const recorded =
        await db.$executeRaw`UPDATE training_outbox SET status='SENT',providerId=${providerId},sentAt=NOW(3),lastError=NULL,leaseToken=NULL,leaseUntil=NULL,updatedAt=NOW(3) WHERE id=${row.id} AND status='SENDING' AND leaseToken=${lease}`;
      if (recorded !== 1) throw Error('EMAIL_OUTCOME_UNCONFIRMED');
      sent++;
    } catch (error) {
      const knownRejection =
        error instanceof Error && error.message === 'EMAIL_REJECTED';
      const retryable =
        knownRejection && (error as { retryable?: boolean }).retryable;
      if (knownRejection) {
        const details = error as {
          providerStatus?: number;
          providerCode?: string;
          relayRequestId?: string;
        };
        console.error('Training confirmation/reminder rejected', {
          noticeId: row.id,
          status: details.providerStatus,
          code: details.providerCode,
          relayRequestId: details.relayRequestId,
        });
      }
      await db.$executeRaw`UPDATE training_outbox SET status=IF(${Boolean(retryable)} AND attempts<5,'PENDING',${knownRejection ? 'FAILED' : 'REVIEW'}),lastError=${knownRejection ? 'EMAIL_REJECTED' : 'EMAIL_OUTCOME_UNCONFIRMED'},dueAt=DATE_ADD(NOW(3),INTERVAL 5 MINUTE),leaseToken=NULL,leaseUntil=NULL,updatedAt=NOW(3) WHERE id=${row.id} AND status='SENDING' AND leaseToken=${lease}`;
    }
  }
  let cursor = 0;
  const workers = await Promise.allSettled(
    Array.from({ length: Math.min(5, rows.length) }, async () => {
      while (cursor < rows.length && Date.now() < deadline) {
        const row = rows[cursor++];
        await deliverRow(row);
      }
    }),
  );
  // Finish all in-flight work before surfacing a database failure. Claimed
  // messages retain the existing lease/review rules on uncertain outcomes.
  const failure = workers.find((result) => result.status === 'rejected');
  if (failure?.status === 'rejected') throw failure.reason;
  return { disabled: false, checked: rows.length, sent };
}
