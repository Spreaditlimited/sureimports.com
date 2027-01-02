import { randomUUID } from 'node:crypto';
import { Prisma, type PrismaClient } from '@prisma/client';
import { findRegistration, programme } from './store';
import { trainingToken } from './tokens';

export const TRAINING_WHATSAPP_KINDS = [
  'DAY_BEFORE',
  'ONE_HOUR',
  'FIFTEEN_MINUTES',
] as const;
export function trainingWhatsAppDue(
  kind: string,
  startsAt: Date,
  dueAt: Date,
  now = new Date(),
) {
  return (
    (TRAINING_WHATSAPP_KINDS as readonly string[]).includes(kind) &&
    Number.isFinite(startsAt.getTime()) &&
    Number.isFinite(dueAt.getTime()) &&
    startsAt > now &&
    dueAt <= now &&
    now.getTime() - dueAt.getTime() < (kind === 'DAY_BEFORE' ? 180 : 10) * 60000
  );
}
type Payload = {
  channel: 'training';
  eventId: string;
  kind: string;
  startsAt: string;
  whatsappNumber: string;
  contactPersonFullName: string;
  joiningUrl: string;
};
type Sender = (payload: Payload) => Promise<string>;
export async function sendTrainingWhatsApp(payload: Payload) {
  const endpoint = process.env.N8N_TRAINING_WHATSAPP_WEBHOOK_URL;
  const token =
    process.env.N8N_TRAINING_WHATSAPP_WEBHOOK_TOKEN ||
    process.env.N8N_WHATSAPP_WEBHOOK_TOKEN;
  if (!endpoint || !token) throw Error('WHATSAPP_NOT_CONFIGURED');
  const url = new URL(endpoint);
  if (
    url.origin !== 'https://n8n.sureimports.com' ||
    !url.pathname.startsWith('/webhook/training-reminders-')
  )
    throw Error('INVALID_TRAINING_WEBHOOK');
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
    cache: 'no-store',
    signal: AbortSignal.timeout(15000),
  });
  const result = await response.json().catch(() => null);
  if (
    !response.ok ||
    result?.accepted !== true ||
    result.eventId !== payload.eventId ||
    !String(result.providerId || '').startsWith('wamid.')
  )
    throw Error('WHATSAPP_OUTCOME_UNCONFIRMED');
  return String(result.providerId);
}
export async function deliverTrainingWhatsApp(
  db: PrismaClient,
  options: {
    send?: Sender;
    now?: Date;
    limit?: number;
    registrationId?: string;
  } = {},
) {
  // Explicit enablement is required after the workflow and template are ready.
  if (
    !options.send &&
    (process.env.NODE_ENV !== 'production' ||
      process.env.TRAINING_WHATSAPP_ENABLED !== '1' ||
      !process.env.N8N_TRAINING_WHATSAPP_WEBHOOK_URL)
  )
    return { disabled: true, checked: 0, sent: 0 };
  const now = options.now || new Date();
  if (
    options.registrationId &&
    !/^[a-f0-9-]{36}$/i.test(options.registrationId)
  )
    throw Error('Invalid registration scope.');
  const scope = options.registrationId;
  const limit = Math.min(200, Math.max(1, options.limit || 200));
  const settings = await programme(db);
  if (!settings?.enabled) return { disabled: true, checked: 0, sent: 0 };
  await db.$executeRaw`UPDATE training_outbox SET status='REVIEW',lastError='WHATSAPP_OUTCOME_UNCONFIRMED',leaseToken=NULL,leaseUntil=NULL,updatedAt=NOW(3) WHERE channel='WHATSAPP' AND status='SENDING' AND leaseUntil<${now} ${scope ? Prisma.sql`AND registrationId=${scope}` : Prisma.empty}`;
  // Reuse the registration's existing scheduled notices, not a second schedule.
  // Include future notices and only a short grace period for a delayed tick.
  await db.$executeRaw`INSERT IGNORE INTO training_outbox(id,registrationId,bookingKey,kind,channel,dueAt)
    SELECT UUID(),e.registrationId,e.bookingKey,e.kind,'WHATSAPP',e.dueAt FROM training_outbox e
    JOIN training_registrations r ON r.id=e.registrationId LEFT JOIN training_rebookings b ON b.id=e.bookingKey AND b.registrationId=r.id JOIN training_sessions s ON s.startsAt=COALESCE(b.startsAt,r.startsAt)
    JOIN users u ON u.pidUser=r.pidUser
    WHERE e.channel='EMAIL' AND e.kind IN ('DAY_BEFORE','ONE_HOUR','FIFTEEN_MINUTES')
      AND (e.dueAt>=DATE_SUB(${now},INTERVAL 10 MINUTE) OR (e.kind='DAY_BEFORE' AND e.dueAt>=DATE_SUB(${now},INTERVAL 3 HOUR))) AND COALESCE(b.startsAt,r.startsAt)>${now}
      AND r.programmeId=${settings.id} AND COALESCE(b.status,r.status)='REGISTERED' AND s.status='OPEN' AND (CASE WHEN b.id IS NULL THEN r.remindersStoppedAt ELSE b.remindersStoppedAt END) IS NULL
      AND COALESCE(b.consentAt,r.consentAt) IS NOT NULL AND COALESCE(b.consentVersion,r.consentVersion)='training-reminders-v1' AND u.userStatus='AL1'
      ${scope ? Prisma.sql`AND r.id=${scope}` : Prisma.empty}`;
  await db.$executeRaw`UPDATE training_outbox n JOIN training_registrations r ON r.id=n.registrationId LEFT JOIN training_rebookings b ON b.id=n.bookingKey AND b.registrationId=r.id
    SET n.status='EXPIRED',n.updatedAt=NOW(3) WHERE n.channel='WHATSAPP' AND n.status='PENDING'
      AND (COALESCE(b.startsAt,r.startsAt)<=${now} OR (n.kind='DAY_BEFORE' AND n.dueAt<=DATE_SUB(${now},INTERVAL 3 HOUR)) OR (n.kind<>'DAY_BEFORE' AND n.dueAt<=DATE_SUB(${now},INTERVAL 10 MINUTE)))
      ${scope ? Prisma.sql`AND r.id=${scope}` : Prisma.empty}`;
  const notices = await db.$queryRaw<
    Array<{
      id: string;
      registrationId: string;
      kind: string;
      dueAt: Date;
      bookingKey: string;
    }>
  >`SELECT id,registrationId,kind,dueAt,bookingKey FROM training_outbox WHERE channel='WHATSAPP' AND status='PENDING' AND dueAt<=${now} ${scope ? Prisma.sql`AND registrationId=${scope}` : Prisma.empty} ORDER BY dueAt,createdAt LIMIT ${limit}`;
  let sent = 0,
    cursor = 0;
  const deadline = Date.now() + 40000;
  async function deliver(notice: (typeof notices)[number]) {
    const lease = randomUUID();
    const claimed = await db.$transaction(async (tx) => {
      const config = await programme(tx, true);
      const registration = await findRegistration(
        notice.registrationId,
        tx,
        notice.bookingKey || '',
      );
      const user = registration
        ? await tx.users.findUnique({
            where: { pidUser: registration.pidUser },
            select: { userStatus: true },
          })
        : null;
      if (
        !config?.enabled ||
        !registration ||
        !user ||
        user.userStatus !== 'AL1' ||
        registration.status !== 'REGISTERED' ||
        registration.sessionStatus !== 'OPEN' ||
        registration.remindersStoppedAt ||
        !/^\+[1-9]\d{9,14}$/.test(registration.whatsapp) ||
        !trainingWhatsAppDue(
          notice.kind,
          new Date(registration.startsAt),
          new Date(notice.dueAt),
          options.now || new Date(),
        )
      ) {
        await tx.$executeRaw`UPDATE training_outbox SET status='CANCELLED',updatedAt=NOW(3) WHERE id=${notice.id} AND channel='WHATSAPP' AND status='PENDING'`;
        return null;
      }
      const count =
        await tx.$executeRaw`UPDATE training_outbox SET status='SENDING',attempts=attempts+1,leaseToken=${lease},leaseUntil=DATE_ADD(${now},INTERVAL 2 MINUTE),updatedAt=NOW(3) WHERE id=${notice.id} AND channel='WHATSAPP' AND status='PENDING'`;
      if (count === 1)
        await tx.$executeRaw`INSERT IGNORE INTO training_whatsapp_messages(noticeId,recipient,senderPhoneId,templateName,fullName,startsAt) VALUES(${notice.id},${registration.whatsapp},'1173116285878673','sureimports_training_reminder',${registration.fullName},${registration.startsAt})`;
      return count === 1 ? registration : null;
    });
    if (!claimed) return;
    try {
      const providerId = await (options.send || sendTrainingWhatsApp)({
        channel: 'training',
        eventId: notice.id,
        kind: notice.kind,
        startsAt: new Date(claimed.startsAt).toISOString(),
        whatsappNumber: claimed.whatsapp,
        contactPersonFullName: claimed.fullName,
        joiningUrl: `https://www.sureimports.com/register/booking?token=${encodeURIComponent(trainingToken(claimed.id))}&wa=${notice.id}`,
      });
      const saved =
        await db.$executeRaw`UPDATE training_outbox SET status='SENT',providerId=${providerId},sentAt=NOW(3),lastError=NULL,leaseToken=NULL,leaseUntil=NULL,updatedAt=NOW(3) WHERE id=${notice.id} AND channel='WHATSAPP' AND status='SENDING' AND leaseToken=${lease}`;
      if (saved !== 1) throw Error('WHATSAPP_OUTCOME_UNCONFIRMED');
      await db.$executeRaw`UPDATE training_whatsapp_events SET noticeId=${notice.id} WHERE providerId=${providerId} AND noticeId IS NULL`;
      sent++;
    } catch {
      // A webhook timeout may follow an accepted send. Never resend blindly.
      await db.$executeRaw`UPDATE training_outbox SET status='REVIEW',lastError='WHATSAPP_OUTCOME_UNCONFIRMED',leaseToken=NULL,leaseUntil=NULL,updatedAt=NOW(3) WHERE id=${notice.id} AND channel='WHATSAPP' AND status='SENDING' AND leaseToken=${lease}`;
    }
  }
  const workers = await Promise.allSettled(
    Array.from({ length: Math.min(5, notices.length) }, async () => {
      while (cursor < notices.length && Date.now() < deadline)
        await deliver(notices[cursor++]);
    }),
  );
  const failure = workers.find((x) => x.status === 'rejected');
  if (failure?.status === 'rejected') throw failure.reason;
  return { disabled: false, checked: notices.length, sent };
}
