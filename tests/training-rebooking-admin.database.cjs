require('../scripts/group-buy/local-db.cjs');
const fs = require('fs'),
  ts = require('typescript'),
  assert = require('assert/strict'),
  { randomUUID } = require('crypto'),
  { PrismaClient } = require('@prisma/client');
const db = new PrismaClient(),
  owner = 'LOCAL-REBOOK-ADMIN-' + Date.now(),
  id = randomUUID(),
  pastId = randomUUID(),
  futureId = randomUUID(),
  originalNotice = randomUUID(),
  futureNotice = randomUUID();
const original = new Date('2026-12-12T18:00:00Z'),
  past = new Date('2026-12-19T18:00:00Z'),
  future = new Date('2098-11-08T18:00:00Z'),
  created = [];
const modules = {
  'node:crypto': require('crypto'),
  'next/cache': { revalidatePath() {} },
  '@/lib/trainingAccess': { trainingAccess: async () => ({ ok: true }) },
  '@/lib/activity/action': {
    runAdminAction: async (_route, _input, work) => work(),
  },
  '@/lib/prisma': { prisma: db },
};
const m = { exports: {} };
new Function(
  'require',
  'module',
  'exports',
  ts.transpileModule(
    fs.readFileSync(
      '../admin.sureimports.com/app/(dashboard)/dashboard/training/actions.ts',
      'utf8',
    ),
    {
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ES2022,
      },
    },
  ).outputText,
)(
  (key) => {
    if (key in modules) return modules[key];
    throw Error('Unexpected dependency ' + key);
  },
  m,
  m.exports,
);
function form(values) {
  const x = new FormData();
  for (const [k, v] of Object.entries(values)) x.set(k, v);
  return x;
}
(async () => {
  await db.users.create({
    data: {
      pidUser: owner,
      userEmail: owner.toLowerCase() + '@example.invalid',
      userStatus: 'AL1',
    },
  });
  for (const date of [original, past, future])
    if (
      await db.$executeRaw`INSERT IGNORE INTO training_sessions(startsAt) VALUES(${date})`
    )
      created.push(date);
  if (!created.some((x) => +x === +future))
    throw Error('The future cancellation fixture must be isolated');
  await db.$executeRaw`INSERT INTO training_registrations(id,programmeId,pidUser,email,fullName,whatsapp,startsAt,consentVersion,consentAt) VALUES(${id},'china-import-training',${owner},${owner.toLowerCase() + '@example.invalid'},'Admin booking test','+2348000000000',${original},'training-reminders-v1',NOW(3))`;
  for (const [key, start] of [
    [pastId, past],
    [futureId, future],
  ])
    await db.$executeRaw`INSERT INTO training_rebookings(id,registrationId,previousStartsAt,startsAt,source,consentVersion,consentAt) VALUES(${key},${id},${original},${start},'DASHBOARD','training-reminders-v1',NOW(3))`;
  await db.$executeRaw`INSERT INTO training_outbox(id,registrationId,kind,dueAt,status,providerId) VALUES(${originalNotice},${id},'CONFIRMATION',${original},'SENT','LOCAL-ORIGINAL')`;
  await db.$executeRaw`INSERT INTO training_outbox(id,registrationId,bookingKey,kind,dueAt) VALUES(${futureNotice},${id},${futureId},'ONE_HOUR',${future})`;
  await m.exports.trainingAction(
    form({ action: 'attendance', id, bookingKey: pastId, status: 'ATTENDED' }),
  );
  const [returned] =
    await db.$queryRaw`SELECT status FROM training_rebookings WHERE id=${pastId}`;
  const [initial] =
    await db.$queryRaw`SELECT status FROM training_registrations WHERE id=${id}`;
  assert.equal(returned.status, 'ATTENDED');
  assert.equal(initial.status, 'REGISTERED');
  await assert.rejects(
    () =>
      m.exports.trainingAction(
        form({
          action: 'attendance',
          id: randomUUID(),
          bookingKey: pastId,
          status: 'NO_SHOW',
        }),
      ),
    /Attendance/,
  );
  await m.exports.trainingAction(
    form({ action: 'cancel_session', id: future.toISOString() }),
  );
  const [notice] =
    await db.$queryRaw`SELECT status FROM training_outbox WHERE id=${futureNotice}`;
  assert.equal(notice.status, 'CANCELLED');
  const [cancellation] =
    await db.$queryRaw`SELECT bookingKey,status FROM training_outbox WHERE registrationId=${id} AND kind='CANCELLED'`;
  assert.equal(cancellation.bookingKey, futureId);
  assert.equal(cancellation.status, 'PENDING');
  const [retained] =
    await db.$queryRaw`SELECT status,providerId FROM training_outbox WHERE id=${originalNotice}`;
  assert.equal(retained.status, 'SENT');
  assert.equal(retained.providerId, 'LOCAL-ORIGINAL');
  console.log(
    'PASS: admin attendance updates the correct return booking; session cancellation queues its own notice and preserves original history.',
  );
})()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(async () => {
    await db.$executeRaw`DELETE FROM training_outbox WHERE registrationId=${id}`;
    await db.$executeRaw`DELETE FROM training_rebookings WHERE registrationId=${id}`;
    await db.$executeRaw`DELETE FROM training_registrations WHERE id=${id}`;
    await db.users.deleteMany({ where: { pidUser: owner } });
    for (const date of created)
      await db.$executeRaw`DELETE FROM training_sessions WHERE startsAt=${date}`;
    await db.$disconnect();
  });
