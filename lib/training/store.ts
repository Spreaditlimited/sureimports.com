import { emailIdentity } from './invitation-policy';
import { Prisma, type PrismaClient } from '@prisma/client';
import { createHash, randomBytes, randomUUID } from 'node:crypto';
import bcrypt from 'bcryptjs';
import { prisma } from '@/lib/prisma';
import randomGenerator from '@/lib/helpers/randomGenerator';
import { nextSaturday, PROGRAMME, reminderSchedule, SETUP_KEY } from './policy';
import { attachInvitation, invitationProfile } from './invitations';
import { validTrainingZoomUrl } from './zoom-policy';
import type { trainingMeasurement } from './acquisition';

export type Programme = {
  id: string;
  enabled: boolean | number;
  zoomMeetingId: string | null;
  zoomJoinUrl: string | null;
  zoomVerifiedAt: Date | null;
  zoomProvisionStatus: string;
};
export type Registration = {
  id: string;
  bookingKey?: string;
  originalStartsAt?: Date;
  pidUser: string;
  email: string;
  fullName: string;
  whatsapp: string;
  startsAt: Date;
  status: string;
  setupAccount: boolean | number;
  remindersStoppedAt: Date | null;
  joinedAt: Date | null;
  confirmedAt?: Date | null;
  sessionStatus: string;
};
type Db = Prisma.TransactionClient;

export async function programme(db: Db = prisma, lock = false) {
  const rows = lock
    ? await db.$queryRaw<
        Programme[]
      >`SELECT * FROM training_programmes WHERE id=${PROGRAMME} FOR UPDATE`
    : await db.$queryRaw<
        Programme[]
      >`SELECT * FROM training_programmes WHERE id=${PROGRAMME}`;
  return rows[0];
}
export function programmeReady(p?: Programme) {
  return Boolean(
    p?.enabled &&
      p.zoomVerifiedAt &&
      p.zoomProvisionStatus === 'READY' &&
      validTrainingZoomUrl(p.zoomJoinUrl || '', p.zoomMeetingId || ''),
  );
}
export async function nextOpenSession(db: Db = prisma, now = new Date()) {
  const start = nextSaturday(now);
  const closed = await db.$queryRaw<
    Array<{ startsAt: Date }>
  >`SELECT startsAt FROM training_sessions WHERE startsAt>=${start} AND status<>'OPEN' ORDER BY startsAt LIMIT 52`;
  const blocked = new Set(closed.map((row) => row.startsAt.toISOString()));
  for (let i = 0; i < 52; i++) {
    if (!blocked.has(start.toISOString())) return start;
    start.setUTCDate(start.getUTCDate() + 7);
  }
  throw Error('No training session is available.');
}
export async function trainingAvailability() {
  try {
    const [settings, start] = await Promise.all([
      programme(),
      nextOpenSession(),
    ]);
    return { open: programmeReady(settings), start };
  } catch {
    return { open: false, start: nextSaturday() };
  }
}
export async function enrol(
  input: {
    name: string;
    email: string;
    whatsapp: string;
    affiliateRef?: string;
    inviteCode?: string;
    measurement?: ReturnType<typeof trainingMeasurement>;
  },
  db: PrismaClient = prisma,
  at?: Date,
) {
  // Generate a password nobody knows. The existing password-setup flow owns activation.
  const password = await bcrypt.hash(randomBytes(32).toString('base64url'), 8);
  const sessionSecret = await bcrypt.hash(
    randomBytes(24).toString('base64url'),
    8,
  );
  return db.$transaction(
    async (tx) => {
      const settings = await programme(tx, true);
      if (!programmeReady(settings)) throw Error('TRAINING_NOT_OPEN');
      const now = at || new Date();
      const previous = await tx.$queryRaw<
        Array<{ id: string }>
      >`SELECT id FROM training_registrations WHERE programmeId=${PROGRAMME} AND email=${input.email} LIMIT 1`;
      if (previous[0]) return { id: previous[0].id, queued: false };
      let user = await tx.users.findUnique({
        where: { userEmail: input.email },
      });
      if (user && user.userStatus !== 'AL1') return { id: null, queued: false };
      const setupAccount = !user;
      if (!user) {
        const [firstName, ...lastName] = input.name.split(/\s+/);
        user = await tx.users.create({
          data: {
            pidUser: `CUS${randomGenerator(10)}`,
            userFirstname: firstName,
            userLastname: lastName.join(' '),
            userEmail: input.email,
            email: input.email,
            userPassword: password,
            userSession: sessionSecret,
            userPhone: input.whatsapp,
            phone: input.whatsapp,
            userCid: 'PENDING',
            cidStatus: randomBytes(32).toString('base64url'),
            loginStatus: 'RESET',
            loginKey: SETUP_KEY,
            // Initial training account setup remains valid until consumed.
            loginStamp: null,
            userStatus: 'AL1',
            userAffiliateCode: randomGenerator(6),
            userAffiliateRef: input.affiliateRef || 'NO_REF',
            createdAt: now,
            updatedAt: now,
          },
        });
      }
      const existingAccount = await tx.$queryRaw<
        Array<{ id: string }>
      >`SELECT id FROM training_registrations WHERE programmeId=${PROGRAMME} AND pidUser=${user.pidUser} LIMIT 1`;
      if (existingAccount[0])
        return { id: existingAccount[0].id, queued: false };
      const startsAt = await nextOpenSession(tx, at || new Date());
      await tx.$executeRaw`INSERT IGNORE INTO training_sessions(startsAt) VALUES(${startsAt})`;
      const id = randomUUID();
      await tx.$executeRaw`INSERT INTO training_registrations(id,programmeId,pidUser,email,fullName,whatsapp,startsAt,setupAccount,consentVersion,consentAt) VALUES(${id},${PROGRAMME},${user.pidUser},${input.email},${input.name},${input.whatsapp},${startsAt},${setupAccount},'training-reminders-v1',${now})`;
      const measurement = input.measurement || {
        consent: 'UNSET',
        source: null,
      };
      const track = ['ACCEPTED', 'DEFAULT'].includes(measurement.consent);
      const reason = track ? null : `CONSENT_${measurement.consent}`;
      const source = measurement.source
        ? JSON.stringify(measurement.source)
        : null;
      await tx.$executeRaw`INSERT INTO training_measurement(registrationId,consent,source,status,reason) VALUES(${id},${measurement.consent},${source},${track ? 'PENDING' : 'SKIPPED'},${reason})`;
      await tx.$executeRaw`UPDATE training_registrations SET emailIdentityKey=${createHash('sha256').update(emailIdentity(input.email)).digest('hex')} WHERE id=${id}`;
      await invitationProfile(id, tx);
      await attachInvitation(id, input.inviteCode, tx);
      for (const notice of [
        { kind: 'CONFIRMATION', dueAt: now },
        ...reminderSchedule(startsAt, now),
      ]) {
        await tx.$executeRaw`INSERT INTO training_outbox(id,registrationId,kind,dueAt) VALUES(${randomUUID()},${id},${notice.kind},${notice.dueAt})`;
      }
      return { id, queued: true };
    },
    { timeout: 10000, maxWait: 10000 },
  );
}
export async function findRegistration(
  id: string,
  db: Db = prisma,
  bookingKey?: string,
) {
  const rows = await db.$queryRaw<
    Registration[]
  >(Prisma.sql`SELECT r.id,r.pidUser,r.email,r.fullName,r.whatsapp,r.setupAccount,r.confirmedAt,
    r.startsAt originalStartsAt,COALESCE(b.id,'') bookingKey,COALESCE(b.startsAt,r.startsAt) startsAt,
    COALESCE(b.status,r.status) status,CASE WHEN b.id IS NULL THEN r.remindersStoppedAt ELSE b.remindersStoppedAt END remindersStoppedAt,
    CASE WHEN b.id IS NULL THEN r.joinedAt ELSE b.joinedAt END joinedAt,s.status sessionStatus
    FROM training_registrations r
    LEFT JOIN training_rebookings b ON b.registrationId=r.id AND ${bookingKey === undefined ? Prisma.sql`b.id=(SELECT lastBooking.id FROM training_rebookings lastBooking WHERE lastBooking.registrationId=r.id ORDER BY lastBooking.startsAt DESC LIMIT 1)` : Prisma.sql`b.id=${bookingKey}`}
    JOIN training_sessions s ON s.startsAt=COALESCE(b.startsAt,r.startsAt)
    WHERE r.id=${id} ${bookingKey ? Prisma.sql`AND b.id IS NOT NULL` : Prisma.empty} LIMIT 1`);
  return rows[0] || null;
}
