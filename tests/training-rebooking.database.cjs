require('../scripts/group-buy/local-db.cjs');
const assert = require('node:assert/strict'),
  { randomUUID } = require('node:crypto');
const { PrismaClient } = require('@prisma/client');
const load = require('./warehouse/retention-loader.cjs');
const { reserveNextTraining, trainingBookingHistory } = load(
  'lib/training/rebooking.ts',
);
const { findRegistration } = load('lib/training/store.ts');
const { nextSaturday, reminderSchedule } = load('lib/training/policy.ts');
const { trainingEmail } = load('lib/training/email.ts');
const { deliverTrainingWhatsApp } = load('lib/training/whatsapp.ts');
process.env.TRAINING_TOKEN_SECRET =
  'local-return-booking-integration-test-only';
const db = new PrismaClient(),
  owner = 'LOCAL-REBOOK-' + Date.now(),
  id = randomUUID(),
  initialId = randomUUID();
const now = new Date(),
  first = nextSaturday(new Date(now.getTime() - 8 * 86400000)),
  sessions = new Set();
async function ensure(date) {
  if (
    await db.$executeRaw`INSERT IGNORE INTO training_sessions(startsAt) VALUES(${date})`
  )
    sessions.add(date.toISOString());
}
(async () => {
  await db.users.create({
    data: {
      pidUser: owner,
      userEmail: owner.toLowerCase() + '@example.invalid',
      userFirstname: 'Return booking test',
      userStatus: 'AL1',
    },
  });
  await ensure(first);
  const originalStop = new Date(first.getTime() - 10000),
    originalClick = new Date(first.getTime() + 10000);
  await db.$executeRaw`INSERT INTO training_registrations(id,programmeId,pidUser,email,fullName,whatsapp,startsAt,remindersStoppedAt,joinedAt,consentVersion,consentAt) VALUES(${id},'china-import-training',${owner},${owner.toLowerCase() + '@example.invalid'},'Return booking test','+2348000000000',${first},${originalStop},${originalClick},'training-reminders-v1',NOW(3))`;
  await db.$executeRaw`INSERT INTO training_outbox(id,registrationId,kind,dueAt,status,providerId,sentAt) VALUES(${initialId},${id},'CONFIRMATION',${first},'SENT','LOCAL-ORIGINAL-EMAIL',${first})`;
  const input = {
    id,
    previousStartsAt: first.toISOString(),
    source: 'DASHBOARD',
    consent: true,
  };
  await assert.rejects(
    () => reserveNextTraining({ ...input, consent: false }, db, now),
    /agree/,
  );
  await db.users.update({
    where: { pidUser: owner },
    data: { userStatus: 'DISABLED' },
  });
  await assert.rejects(() => reserveNextTraining(input, db, now), /account/);
  await db.users.update({
    where: { pidUser: owner },
    data: { userStatus: 'AL1' },
  });
  const target = nextSaturday(now),
    [existingTarget] =
      await db.$queryRaw`SELECT startsAt FROM training_sessions WHERE startsAt=${target}`;
  const results = await Promise.all([
    reserveNextTraining(input, db, now),
    reserveNextTraining(input, db, now),
  ]);
  if (!existingTarget) sessions.add(target.toISOString());
  assert.equal(
    results.filter((x) => !x.alreadyReserved).length,
    1,
    'Concurrent clicks reserve exactly once',
  );
  const current = await findRegistration(id, db);
  assert(current.bookingKey);
  assert.equal(current.startsAt.toISOString(), target.toISOString());
  assert.equal(current.remindersStoppedAt, null);
  assert.equal(current.joinedAt, null);
  const original = await findRegistration(id, db, '');
  assert.equal(original.startsAt.toISOString(), first.toISOString());
  assert.equal(
    original.remindersStoppedAt.toISOString(),
    originalStop.toISOString(),
  );
  assert.equal(original.joinedAt.toISOString(), originalClick.toISOString());
  assert.equal((await trainingBookingHistory(id, db)).length, 2);
  const [oldNotice] =
    await db.$queryRaw`SELECT status,providerId FROM training_outbox WHERE id=${initialId}`;
  assert.equal(oldNotice.providerId, 'LOCAL-ORIGINAL-EMAIL');
  assert.equal(oldNotice.status, 'SENT');
  const queued =
    await db.$queryRaw`SELECT kind,status FROM training_outbox WHERE registrationId=${id} AND bookingKey=${current.bookingKey}`;
  assert.equal(queued.length, 1 + reminderSchedule(target, now).length);
  assert(queued.every((x) => x.status === 'PENDING'));
  const mail = trainingEmail(current, 'CONFIRMATION');
  assert(mail.html.includes('another Saturday'));
  assert(
    mail.calendar.includes(
      target
        .toISOString()
        .replace(/[-:]/g, '')
        .replace(/\.\d{3}/, ''),
    ),
  );
  assert(mail.calendar.includes(current.bookingKey));
  await assert.rejects(
    () =>
      reserveNextTraining(
        { ...input, previousStartsAt: target.toISOString() },
        db,
        now,
      ),
    /once.*ended/,
  );
  assert.equal(
    await findRegistration(randomUUID(), db, current.bookingKey),
    null,
    'Booking keys cannot cross registrations',
  );
  const calls = [];
  await deliverTrainingWhatsApp(db, {
    registrationId: id,
    now: new Date(target.getTime() - 3600000),
    send: async (p) => {
      calls.push(p);
      return 'wamid.LOCAL-RETURN-' + p.eventId;
    },
  });
  assert.equal(calls.length, 1);
  assert.equal(calls[0].startsAt, target.toISOString());
  assert.equal(calls[0].kind, 'ONE_HOUR');
  await db.$executeRaw`UPDATE training_rebookings SET status='ATTENDED' WHERE id=${current.bookingKey}`;
  await assert.rejects(
    () =>
      reserveNextTraining(
        { ...input, previousStartsAt: target.toISOString() },
        db,
        new Date(target.getTime() + 3600001),
      ),
    /attendance/,
  );
  await db.$executeRaw`UPDATE training_rebookings SET status='NO_SHOW' WHERE id=${current.bookingKey}`;
  const secondTarget = nextSaturday(new Date(target.getTime() + 3600001)),
    [existingSecond] =
      await db.$queryRaw`SELECT startsAt FROM training_sessions WHERE startsAt=${secondTarget}`;
  await reserveNextTraining(
    { ...input, previousStartsAt: target.toISOString() },
    db,
    new Date(target.getTime() + 3600001),
  );
  if (!existingSecond) sessions.add(secondTarget.toISOString());
  assert.equal((await trainingBookingHistory(id, db)).length, 3);
  const [count] =
    await db.$queryRaw`SELECT COUNT(*) total FROM training_registrations WHERE pidUser=${owner}`;
  assert.equal(
    Number(count.total),
    1,
    'Return bookings never inflate the all-time registration count',
  );
  console.log(
    'PASS: consent, active account, concurrent/idempotent reservations, original history, session-specific reminders, attendance, next-session eligibility and unique registration counts. No external messages sent.',
  );
})()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await db.$executeRaw`DELETE e FROM training_whatsapp_events e JOIN training_outbox n ON n.id=e.noticeId WHERE n.registrationId=${id}`;
    await db.$executeRaw`DELETE m FROM training_whatsapp_messages m JOIN training_outbox n ON n.id=m.noticeId WHERE n.registrationId=${id}`;
    await db.$executeRaw`DELETE FROM training_outbox WHERE registrationId=${id}`;
    await db.$executeRaw`DELETE FROM training_rebookings WHERE registrationId=${id}`;
    await db.$executeRaw`DELETE FROM training_registrations WHERE id=${id}`;
    await db.users.deleteMany({ where: { pidUser: owner } });
    for (const value of sessions)
      await db.$executeRaw`DELETE FROM training_sessions WHERE startsAt=${new Date(value)}`;
    await db.$disconnect();
  });
