// Integration tests against the isolated local preview, never a remote database.
const fs = require('node:fs'),
  path = require('node:path'),
  assert = require('node:assert/strict'),
  crypto = require('node:crypto'),
  ts = require('typescript');
require('@next/env').loadEnvConfig(process.cwd(), true);
const { PrismaClient } = require('@prisma/client');
const url = new URL(process.env.DATABASE_URL);
assert(
  ['127.0.0.1', 'localhost'].includes(url.hostname) &&
    url.port === '13317' &&
    url.pathname === '/sureimports_cms_preview',
  'Only the isolated local preview is permitted',
);
const db = new PrismaClient();
const cache = new Map();
function load(file) {
  const full = path.resolve(file);
  if (cache.has(full)) return cache.get(full).exports;
  const m = { exports: {} };
  cache.set(full, m);
  const source = ts.transpileModule(fs.readFileSync(full, 'utf8'), {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      esModuleInterop: true,
    },
  }).outputText;
  new Function('require', 'module', 'exports', source)(
    (name) => {
      if (name === '@/lib/prisma') return { prisma: db };
      if (name === 'next/cache') return { revalidatePath() {} };
      if (name === '@/lib/brevo-transport.mjs')
        return {
          isBrevoRelayConfigured: () => false,
          brevoFetch: () => {
            throw Error('Real email is forbidden in tests');
          },
        };
      if (name.startsWith('@/'))
        return load(name.slice(2) + (path.extname(name) ? '' : '.ts'));
      if (name.startsWith('.'))
        return load(
          path.resolve(path.dirname(full), name) +
            (path.extname(name) ? '' : '.ts'),
        );
      return require(name);
    },
    m,
    m.exports,
  );
  return m.exports;
}
const store = load('lib/training/store.ts'),
  measurement = load('lib/training/measurement-store.ts'),
  policy = load('lib/training/policy.ts'),
  tokens = load('lib/training/tokens.ts'),
  delivery = load('lib/training/delivery.ts');
const users = [],
  registrations = [],
  sessions = [];
const report = [];
const dir = path.join(process.cwd(), '.local/training-preview');
fs.mkdirSync(dir, { recursive: true, mode: 0o700 });
const input = (suffix) => ({
  name: 'Training QA ' + suffix,
  email: `training-qa-${crypto.randomUUID()}@example.invalid`,
  whatsapp: '+2348000000000',
});
async function enrol(data, now) {
  const result = await store.enrol(data, db, now);
  if (result.id && !registrations.includes(result.id))
    registrations.push(result.id);
  const user = await db.users.findUnique({ where: { userEmail: data.email } });
  if (user && !users.includes(user.pidUser)) users.push(user.pidUser);
  return result;
}
async function run() {
  const settings = await store.programme(db);
  const priorSessions =
    await db.$queryRaw`SELECT startsAt,status FROM training_sessions`;
  const priorSessionStatus = new Map(
    priorSessions.map((row) => [row.startsAt.toISOString(), row.status]),
  );
  let cancelledSession;
  async function commerceCounts() {
    const found =
      await db.$queryRaw`SELECT TABLE_NAME AS name FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME IN ('store','orders','store_sales','invoice_payments')`;
    const result = {};
    for (const table of found) {
      const [row] = await db.$queryRawUnsafe(
        'SELECT COUNT(*) AS total FROM `' + table.name + '`',
      );
      result[table.name] = String(row.total);
    }
    return result;
  }
  const baseline = await commerceCounts();
  try {
    await db.$executeRaw`UPDATE training_programmes SET enabled=TRUE,zoomMeetingId='00000000000',zoomJoinUrl='https://zoom.us/j/00000000000',zoomVerifiedAt=NOW(3),zoomProvisionStatus='READY' WHERE id='china-import-training'`;
    const repeated = {
      ...input('concurrency'),
      measurement: {
        consent: 'ACCEPTED',
        source: {
          utm_source: 'whatsapp',
          utm_medium: 'conversation',
          utm_campaign: 'china_import_training_2027',
        },
      },
    };
    const concurrent = await Promise.all([
      enrol(repeated),
      enrol(repeated),
      enrol(repeated),
    ]);
    assert.equal(new Set(concurrent.map((r) => r.id)).size, 1);
    const [count] =
      await db.$queryRaw`SELECT COUNT(*) AS total FROM training_outbox WHERE registrationId=${concurrent[0].id}`;
    assert.equal(Number(count.total), 4);
    const id = concurrent[0].id;
    const [initialMeasurement] =
      await db.$queryRaw`SELECT * FROM training_measurement WHERE registrationId=${id}`;
    assert.equal(initialMeasurement.status, 'PENDING');
    assert.equal(initialMeasurement.consent, 'ACCEPTED');
    assert.equal(initialMeasurement.source.utm_source, 'whatsapp');
    const claim = {
      id,
      eventId: 'training_fixture',
      hasFbp: true,
      hasFbc: false,
    };
    assert.equal(await measurement.claimTrainingLead(claim), true);
    assert.equal(await measurement.claimTrainingLead(claim), false);
    await measurement.trainingLeadAttempt(id);
    await measurement.finishTrainingLead(id, {
      received: 1,
      trace: 'fixture_trace',
    });
    const [receipt] =
      await db.$queryRaw`SELECT * FROM training_measurement WHERE registrationId=${id}`;
    assert.equal(receipt.status, 'SENT');
    assert.equal(receipt.eventsReceived, 1);
    assert.equal(receipt.attempts, 1);
    assert.equal(receipt.providerTrace, 'fixture_trace');
    report.push(
      'Source saved atomically; one measurement per enrolment; duplicate sender claims denied; acknowledgment persisted. No Meta calls.',
    );
    report.push(
      'Concurrent retries create exactly one account, registration and four messages.',
    );
    const original = await store.findRegistration(concurrent[0].id, db);
    await enrol(repeated, new Date(Date.now() + 8 * 86400000));
    assert.equal(
      (
        await store.findRegistration(concurrent[0].id, db)
      ).startsAt.toISOString(),
      original.startsAt.toISOString(),
    );
    report.push(
      'Repeat registration preserves the original session, including after that session.',
    );
    const existing = input('existing');
    const user = await db.users.create({
      data: {
        pidUser: 'QA' + crypto.randomUUID(),
        userEmail: existing.email,
        userFirstname: 'Preserve',
        userLastname: 'Me',
        userPassword: 'already-owned-password-hash',
        userPhone: '+2348111111111',
        userStatus: 'AL1',
        userCid: 'VERIFIED',
      },
    });
    users.push(user.pidUser);
    await enrol(existing);
    const preserved = await db.users.findUnique({
      where: { pidUser: user.pidUser },
    });
    assert.equal(preserved.userPassword, user.userPassword);
    assert.equal(preserved.userFirstname, 'Preserve');
    assert.equal(preserved.userPhone, user.userPhone);
    report.push(
      'Existing accounts are reused without changing their names, phone, password or verification.',
    );
    const cancelled = policy.nextSaturday();
    cancelledSession = cancelled;
    sessions.push(cancelled);
    await db.$executeRaw`INSERT IGNORE INTO training_sessions(startsAt,status) VALUES(${cancelled},'OPEN')`;
    await db.$executeRaw`UPDATE training_sessions SET status='CANCELLED' WHERE startsAt=${cancelled}`;
    const moved = await enrol(input('cancelled-session'));
    assert.equal(
      (await store.findRegistration(moved.id, db)).startsAt.getTime(),
      cancelled.getTime() + 7 * 86400000,
    );
    await db.$executeRaw`UPDATE training_sessions SET status='OPEN' WHERE startsAt=${cancelled}`;
    report.push(
      'Cancelled Saturdays are skipped consistently for new enrolments.',
    );
    const lateStart = policy.nextSaturday(new Date(Date.now() + 30 * 86400000));
    sessions.push(lateStart);
    const late = await enrol(
      input('late'),
      new Date(lateStart.getTime() - 30 * 60000),
    );
    const [lateCount] =
      await db.$queryRaw`SELECT COUNT(*) AS total FROM training_outbox WHERE registrationId=${late.id}`;
    assert.equal(Number(lateCount.total), 2);
    report.push(
      'Late registration queues confirmation and only the future 15-minute reminder.',
    );
    const blocked = input('blocked');
    const blockedUser = await db.users.create({
      data: {
        pidUser: 'QA' + crypto.randomUUID(),
        userEmail: blocked.email,
        userStatus: 'AL2',
      },
    });
    users.push(blockedUser.pidUser);
    assert.equal((await enrol(blocked)).id, null);
    report.push('Blocked accounts are not reactivated or enrolled.');
    const mails = [];
    await Promise.all([
      delivery.deliverTrainingEmails(db, {
        send: async (mail, key) => {
          mails.push(key);
          fs.writeFileSync(path.join(dir, key + '.html'), mail.html, {
            mode: 0o600,
          });
          return 'local-preview:' + key;
        },
      }),
      delivery.deliverTrainingEmails(db, {
        send: async (mail, key) => {
          mails.push(key);
          fs.writeFileSync(path.join(dir, key + '.html'), mail.html, {
            mode: 0o600,
          });
          return 'local-preview:' + key;
        },
      }),
    ]);
    assert.equal(new Set(mails).size, mails.length);
    report.push(
      'Concurrent workers send each due confirmation once using an injected local recording sender.',
    );
    const uncertain = await enrol(input('uncertain'));
    let attempts = 0;
    await delivery.deliverTrainingEmails(db, {
      send: async () => {
        attempts++;
        throw Error('Acknowledgement lost');
      },
    });
    const [review] =
      await db.$queryRaw`SELECT status FROM training_outbox WHERE registrationId=${uncertain.id} AND kind='CONFIRMATION'`;
    assert.equal(review.status, 'REVIEW');
    await delivery.deliverTrainingEmails(db, {
      send: async () => {
        attempts++;
        return 'unexpected';
      },
    });
    assert.equal(attempts, 1);
    report.push(
      'Uncertain provider outcomes are held for review and never blindly resent.',
    );
    // A real HTTP call exercises the CAPTCHA guard and API against local data only.
    const data = { ...input('http'), whatsapp: '00234 (0) 800-000-0000' };
    const response = await fetch(
      'http://localhost:3024/api/training/register',
      {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          origin: 'http://localhost:3024',
        },
        body: JSON.stringify({ ...data, reminders: true }),
      },
    );
    assert.equal(response.status, 200);
    assert.equal((await response.json()).ok, true);
    const created = await db.users.findUnique({
      where: { userEmail: data.email },
    });
    users.push(created.pidUser);
    assert.equal(created.userPhone, '+2348000000000');
    assert.equal(created.phone, '+2348000000000');
    const [r] =
      await db.$queryRaw`SELECT id,whatsapp FROM training_registrations WHERE email=${data.email}`;
    assert.equal(r.whatsapp, '+2348000000000');
    registrations.push(r.id);
    const goodToken = tokens.trainingToken(r.id),
      booking = await fetch(
        'http://localhost:3024/register/booking?token=' +
          encodeURIComponent(goodToken),
      );
    assert.equal(booking.status, 200);
    assert.equal(
      (
        await fetch(
          'http://localhost:3024/register/booking?token=' +
            goodToken.replace(/^./, goodToken[0] === 'a' ? 'b' : 'a'),
        )
      ).status,
      404,
    );
    assert.equal(
      (
        await fetch(
          'http://localhost:3024/api/training/calendar?token=' + goodToken,
        )
      ).status,
      200,
    );
    const reset = () =>
      fetch('http://localhost:3024/api/auth/password-reset-link', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          pidUser: created.pidUser,
          resetCode: created.cidStatus,
          password: 'Preview-only-safe-password-2027',
          confirmPassword: 'Preview-only-safe-password-2027',
        }),
      });
    const resets = await Promise.all([reset(), reset()]);
    assert.equal(resets.filter((r) => r.status === 200).length, 1);
    assert.equal(
      (await db.users.findUnique({ where: { pidUser: created.pidUser } }))
        .cidStatus,
      null,
    );
    report.push(
      'HTTP registration, signed booking, calendar, tamper rejection and concurrent one-use account setup passed.',
    );
    const stop = load('app/(home)/register/booking/actions.ts');
    const stopForm = new FormData();
    stopForm.set('token', tokens.trainingToken(concurrent[0].id));
    await stop.stopTrainingReminders(stopForm);
    const [stopped] =
      await db.$queryRaw`SELECT status,remindersStoppedAt FROM training_registrations WHERE id=${concurrent[0].id}`;
    assert.equal(stopped.status, 'REGISTERED');
    assert(stopped.remindersStoppedAt);
    const [stoppedCount] =
      await db.$queryRaw`SELECT COUNT(*) AS total FROM training_outbox WHERE registrationId=${concurrent[0].id} AND kind<>'CONFIRMATION' AND status='PENDING'`;
    assert.equal(Number(stoppedCount.total), 0);
    report.push(
      'Stopping reminders cancels future notices without cancelling the registration.',
    );
    const expired = await enrol(
      input('expired'),
      new Date(Date.now() - 49 * 3600000),
    );
    const expiredRow = await store.findRegistration(expired.id, db),
      expiredUser = await db.users.findUnique({
        where: { pidUser: expiredRow.pidUser },
      });
    const expiredResponse = await fetch(
      'http://localhost:3024/api/auth/password-reset-link',
      {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          pidUser: expiredUser.pidUser,
          resetCode: expiredUser.cidStatus,
          password: 'Preview-password-2027!',
          confirmPassword: 'Preview-password-2027!',
        }),
      },
    );
    assert.equal(expiredResponse.status, 401);
    assert.equal(
      (await db.users.findUnique({ where: { pidUser: expiredUser.pidUser } }))
        .cidStatus,
      expiredUser.cidStatus,
    );
    const missingResponse = await fetch(
      'http://localhost:3024/api/auth/password-reset-link',
      {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          pidUser: expiredUser.pidUser,
          password: 'Preview-password-2027!',
          confirmPassword: 'Preview-password-2027!',
        }),
      },
    );
    assert.equal(missingResponse.status, 400);
    report.push(
      'Expired and missing setup tokens are rejected without changing the account.',
    );
    assert.deepEqual(await commerceCounts(), baseline);
    report.push(
      'Existing shop, order and payment tables are unchanged. No real email or Zoom API calls were made.',
    );
    fs.writeFileSync(
      path.join(dir, 'integration-report.json'),
      JSON.stringify(
        {
          passed: report,
          recordedEmails: mails.length,
          productionChanged: false,
        },
        null,
        2,
      ),
      { mode: 0o600 },
    );
    console.log(report.join('\n'));
  } finally {
    for (const id of registrations) {
      const [row] =
        await db.$queryRaw`SELECT startsAt FROM training_registrations WHERE id=${id}`;
      if (row) sessions.push(row.startsAt);
      await db.$executeRaw`DELETE FROM training_outbox WHERE registrationId=${id}`;
      await db.$executeRaw`DELETE FROM training_registrations WHERE id=${id}`;
    }
    for (const id of users)
      await db.users.deleteMany({
        where: { pidUser: id, userEmail: { endsWith: '@example.invalid' } },
      });
    for (const startsAt of sessions) {
      if (!priorSessionStatus.has(startsAt.toISOString()))
        await db.$executeRaw`DELETE FROM training_sessions WHERE startsAt=${startsAt} AND NOT EXISTS(SELECT 1 FROM training_registrations r WHERE r.startsAt=training_sessions.startsAt)`;
    }
    if (
      cancelledSession &&
      priorSessionStatus.has(cancelledSession.toISOString())
    )
      await db.$executeRaw`UPDATE training_sessions SET status=${priorSessionStatus.get(cancelledSession.toISOString())} WHERE startsAt=${cancelledSession}`;
    await db.$executeRaw`UPDATE training_programmes SET enabled=${Boolean(settings.enabled)},zoomMeetingId=${settings.zoomMeetingId},zoomJoinUrl=${settings.zoomJoinUrl},zoomVerifiedAt=${settings.zoomVerifiedAt},zoomProvisionStatus=${settings.zoomProvisionStatus} WHERE id='china-import-training'`;
  }
}
run()
  .catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
