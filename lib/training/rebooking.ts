import { randomUUID } from 'node:crypto';
import type { PrismaClient } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import {
  findRegistration,
  nextOpenSession,
  programme,
  programmeReady,
} from './store';
import { DURATION, reminderSchedule } from './policy';

export async function reserveNextTraining(
  input: {
    id: string;
    previousStartsAt: string;
    source: 'DASHBOARD' | 'JOINING_LINK';
    consent: boolean;
  },
  db: PrismaClient = prisma,
  at?: Date,
) {
  if (!input.consent)
    throw Error(
      'Please agree to receive your new class details and reminders.',
    );
  if (!Number.isFinite(Date.parse(input.previousStartsAt)))
    throw Error('Please refresh your training details and try again.');
  return db.$transaction(
    async (tx) => {
      const settings = await programme(tx, true);
      const now = at || new Date();
      if (!programmeReady(settings))
        throw Error(
          'Registration is temporarily paused. Please try again later.',
        );
      const registration = await findRegistration(input.id, tx);
      if (!registration)
        throw Error('Your training registration could not be found.');
      const user = await tx.users.findUnique({
        where: { pidUser: registration.pidUser },
        select: { userStatus: true },
      });
      if (user?.userStatus !== 'AL1')
        throw Error('Your account is not available for registration.');
      if (registration.status === 'ATTENDED')
        throw Error(
          'Your attendance has already been recorded. You can still invite others to a future class.',
        );
      if (
        registration.startsAt.getTime() !== Date.parse(input.previousStartsAt)
      ) {
        // A second click or an old browser tab cannot create another booking.
        if (
          registration.startsAt > now &&
          registration.sessionStatus === 'OPEN'
        )
          return { startsAt: registration.startsAt, alreadyReserved: true };
        throw Error(
          'Your booking has changed. Refresh your training details before continuing.',
        );
      }
      if (
        registration.sessionStatus === 'OPEN' &&
        registration.startsAt.getTime() + DURATION * 60000 > now.getTime()
      )
        throw Error(
          'You can reserve another class once your current session has ended.',
        );
      const startsAt = await nextOpenSession(tx, now);
      await tx.$executeRaw`INSERT IGNORE INTO training_sessions(startsAt) VALUES(${startsAt})`;
      const id = randomUUID();
      await tx.$executeRaw`INSERT INTO training_rebookings(id,registrationId,previousStartsAt,startsAt,source,consentVersion,consentAt,createdAt,updatedAt) VALUES(${id},${registration.id},${registration.startsAt},${startsAt},${input.source},'training-reminders-v1',${now},${now},${now})`;
      await tx.$executeRaw`UPDATE training_outbox SET status='CANCELLED',updatedAt=NOW(3) WHERE registrationId=${registration.id} AND bookingKey=${registration.bookingKey || ''} AND status='PENDING'`;
      for (const notice of [
        { kind: 'CONFIRMATION', dueAt: now },
        ...reminderSchedule(startsAt, now),
      ])
        await tx.$executeRaw`INSERT INTO training_outbox(id,registrationId,bookingKey,kind,dueAt) VALUES(${randomUUID()},${registration.id},${id},${notice.kind},${notice.dueAt})`;
      return { startsAt, alreadyReserved: false };
    },
    { timeout: 10000, maxWait: 10000 },
  );
}
export async function trainingBookingHistory(id: string, db = prisma) {
  return db.$queryRaw<
    Array<{
      startsAt: Date;
      status: string;
      sessionStatus: string;
      joinedAt: Date | null;
      createdAt: Date | null;
      bookingKey: string;
    }>
  >`
    SELECT r.startsAt,r.status,s.status sessionStatus,r.joinedAt,r.createdAt,'' bookingKey FROM training_registrations r JOIN training_sessions s ON s.startsAt=r.startsAt WHERE r.id=${id}
    UNION ALL SELECT b.startsAt,b.status,s.status sessionStatus,b.joinedAt,b.createdAt,b.id bookingKey FROM training_rebookings b JOIN training_sessions s ON s.startsAt=b.startsAt WHERE b.registrationId=${id}
    ORDER BY startsAt DESC LIMIT 20`;
}
