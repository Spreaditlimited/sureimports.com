const fs = require('node:fs'),
  assert = require('node:assert/strict'),
  path = require('node:path');
const root = process.cwd(),
  ts = require(root + '/node_modules/typescript');
require.extensions['.ts'] = (m, f) =>
  m._compile(
    ts.transpileModule(fs.readFileSync(f, 'utf8'), {
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ES2022,
        esModuleInterop: true,
      },
    }).outputText,
    f,
  );
require(root + '/node_modules/@next/env').loadEnvConfig(root, true);
const u = new URL(process.env.DATABASE_URL);
assert.equal(u.hostname, '127.0.0.1');
assert.equal(u.port, '13317');
assert.equal(u.pathname, '/sureimports_cms_preview');
assert.equal(process.env.WARRANTY_NOTIFICATIONS_ENABLED, '0');
const { PrismaClient } = require(root + '/node_modules/@prisma/client'),
  db = new PrismaClient();
const { queueWarrantyReminders, deliverWarrantyNotifications } = require(
  root + '/lib/warranty/notifications.ts',
);
const fixture = JSON.parse(
  fs.readFileSync(
    '/private/tmp/sureimports-local-cms-20261218/warranty-fixtures.json',
  ),
);
(async () => {
  const id = fixture.phoneClaimId;
  await db.$executeRaw`UPDATE warranty_claims SET nextUpdateAt=DATE_SUB(NOW(3),INTERVAL 1 DAY),lastReminderAt=NULL WHERE id=${id}`;
  const a = await queueWarrantyReminders(db),
    b = await queueWarrantyReminders(db);
  assert.equal(a.queued, 1);
  assert.equal(b.queued, 0);
  const [reminder] =
    await db.$queryRaw`SELECT n.id,e.internal,e.actorKind,e.kind FROM warranty_notifications n JOIN warranty_events e ON e.id=n.eventId WHERE n.claimId=${id} AND e.kind='REMINDER' ORDER BY n.id DESC LIMIT 1`;
  assert.equal(Boolean(reminder.internal), true);
  assert.equal(reminder.actorKind, 'SYSTEM');
  // Drain local synthetic notices through an injected transport. No email provider is called.
  let calls = 0;
  for (let i = 0; i < 50; i++) {
    const r = await deliverWarrantyNotifications(
      db,
      async (n) => {
        calls++;
        assert.ok(n.messageId.startsWith('<warranty-'));
        assert.ok(n.url.startsWith('https://'));
      },
      'test-team@example.test',
    );
    if (!r.processed) break;
  }
  assert.ok(calls > 0);
  await db.$executeRaw`UPDATE warranty_notifications SET status='PENDING',attempts=0,nextAttemptAt=NOW(3),sentAt=NULL WHERE id=${reminder.id}`;
  let r = await deliverWarrantyNotifications(
    db,
    async () => {
      throw Error('Synthetic temporary delivery failure');
    },
    'test-team@example.test',
  );
  assert.equal(r.failed, 1);
  let [row] =
    await db.$queryRaw`SELECT status,attempts,nextAttemptAt FROM warranty_notifications WHERE id=${reminder.id}`;
  assert.equal(row.status, 'PENDING');
  assert.equal(row.attempts, 1);
  assert.ok(row.nextAttemptAt.getTime() > Date.now());
  await db.$executeRaw`UPDATE warranty_notifications SET attempts=4,nextAttemptAt=NOW(3) WHERE id=${reminder.id}`;
  r = await deliverWarrantyNotifications(
    db,
    async () => {
      throw Error('Synthetic persistent delivery failure');
    },
    'test-team@example.test',
  );
  assert.equal(r.failed, 1);
  [row] =
    await db.$queryRaw`SELECT status,attempts FROM warranty_notifications WHERE id=${reminder.id}`;
  assert.equal(row.status, 'FAILED');
  assert.equal(row.attempts, 5);
  await db.$executeRaw`UPDATE warranty_claims SET nextUpdateAt=DATE_ADD(NOW(3),INTERVAL 2 DAY) WHERE id=${id}`;
  fs.writeFileSync(
    root + '/deliverables/warranty-reminder-verification.json',
    JSON.stringify(
      {
        localOnly: true,
        checks: [
          'overdue reminder queued once per day',
          'reminders are internal staff notices',
          'bounded delivery uses deterministic message IDs',
          'temporary failures back off',
          'fifth failure enters dead-letter state',
        ],
        realEmails: 0,
      },
      null,
      2,
    ),
  );
  console.log(
    'PASS 5 reminder and delivery failure checks; no real email sent.',
  );
})()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
