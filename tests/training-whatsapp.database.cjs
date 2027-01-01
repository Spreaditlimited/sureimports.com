require('../scripts/group-buy/local-db.cjs');
const assert = require('node:assert/strict');
const { randomUUID } = require('node:crypto');
const { PrismaClient } = require('@prisma/client');
process.env.TRAINING_TOKEN_SECRET = 'local-whatsapp-reminder-test-secret-only';
const load = require('./warehouse/retention-loader.cjs');
const { deliverTrainingWhatsApp, trainingWhatsAppDue } = load(
  'lib/training/whatsapp.ts',
);
const {
  recordWhatsAppEvents,
  recordTrainingWhatsAppInteraction,
  validWhatsAppSignature,
  whatsappEvents,
} = load('lib/training/whatsapp-events.ts');
const { trainingToken } = load('lib/training/tokens.ts');
const db = new PrismaClient(),
  owner = 'LOCAL-WA-' + Date.now(),
  registrationId = randomUUID();
const startsAt = new Date('2097-01-05T18:00:00Z'),
  now = new Date('2097-01-05T17:00:00Z');
let createdSession = false;
async function status() {
  return db.$queryRaw`SELECT id,kind,channel,status,providerId FROM training_outbox WHERE registrationId=${registrationId} ORDER BY channel,kind`;
}
(async () => {
  assert(trainingWhatsAppDue('ONE_HOUR', startsAt, now, now));
  assert(
    !trainingWhatsAppDue(
      'ONE_HOUR',
      startsAt,
      new Date(now.getTime() - 600001),
      now,
    ),
  );
  assert(!trainingWhatsAppDue('CONFIRMATION', startsAt, now, now));
  assert(
    !trainingWhatsAppDue(
      'ONE_HOUR',
      startsAt,
      new Date(now.getTime() + 1),
      now,
    ),
  );
  assert(!trainingWhatsAppDue('ONE_HOUR', now, now, now));
  const disabled = await deliverTrainingWhatsApp({});
  assert.equal(disabled.disabled, true, 'Local preview never sends by default');
  await db.users.create({
    data: {
      pidUser: owner,
      userEmail: owner.toLowerCase() + '@example.invalid',
      userFirstname: 'Synthetic WhatsApp',
      userStatus: 'AL1',
    },
  });
  createdSession =
    (await db.$executeRaw`INSERT IGNORE INTO training_sessions(startsAt) VALUES(${startsAt})`) ===
    1;
  await db.$executeRaw`INSERT INTO training_registrations(id,programmeId,pidUser,email,fullName,whatsapp,startsAt,consentVersion,consentAt) VALUES(${registrationId},'china-import-training',${owner},${owner.toLowerCase() + '@example.invalid'},'Synthetic WhatsApp','+2348000000000',${startsAt},'training-reminders-v1',NOW(3))`;
  for (const [kind, minutes] of [
    ['DAY_BEFORE', 1440],
    ['ONE_HOUR', 60],
    ['FIFTEEN_MINUTES', 15],
  ]) {
    const due = new Date(startsAt.getTime() - minutes * 60000);
    await db.$executeRaw`INSERT INTO training_outbox(id,registrationId,kind,dueAt) VALUES(${randomUUID()},${registrationId},${kind},${due})`;
  }
  const calls = [];
  const send = async (payload) => {
    assert.equal(payload.whatsappNumber, '+2348000000000');
    assert(!('email' in payload), 'Only necessary reminder data reaches n8n');
    calls.push(payload);
    const providerId = 'wamid.SYNTHETIC-ONLY-' + payload.eventId;
    const callback = {
      object: 'whatsapp_business_account',
      entry: [
        {
          changes: [
            {
              value: {
                metadata: { phone_number_id: '1173116285878673' },
                statuses: [
                  {
                    id: providerId,
                    status: 'read',
                    timestamp: String(Math.floor(now.getTime() / 1000) + 1),
                  },
                  {
                    id: providerId,
                    status: 'delivered',
                    timestamp: String(Math.floor(now.getTime() / 1000)),
                  },
                ],
              },
            },
          ],
        },
      ],
    };
    await recordWhatsAppEvents(db, callback, '1173116285878673');
    assert.equal(
      (await recordWhatsAppEvents(db, callback, '1173116285878673')).recorded,
      0,
      'Repeated Meta callbacks are idempotent',
    );
    assert.equal(whatsappEvents(callback, 'another-account').length, 0);
    return 'wamid.SYNTHETIC-ONLY-' + payload.eventId;
  };
  const options = { now, registrationId, send };
  await Promise.all([
    deliverTrainingWhatsApp(db, options),
    deliverTrainingWhatsApp(db, options),
  ]);
  assert.equal(calls.length, 1, 'Concurrent workers claim only once');
  assert.equal(calls[0].kind, 'ONE_HOUR');
  const [linked] =
    await db.$queryRaw`SELECT COUNT(*) count FROM training_whatsapp_events WHERE noticeId=${calls[0].eventId}`;
  assert.equal(
    Number(linked.count),
    2,
    'Callbacks arriving before the provider acknowledgement are linked to the notice',
  );
  const token = trainingToken(registrationId);
  assert(
    await recordTrainingWhatsAppInteraction(
      db,
      token,
      calls[0].eventId,
      'PAGE_OPEN',
    ),
  );
  assert(
    await recordTrainingWhatsAppInteraction(
      db,
      token,
      calls[0].eventId,
      'PAGE_OPEN',
    ),
  );
  assert(
    !(await recordTrainingWhatsAppInteraction(
      db,
      trainingToken(randomUUID()),
      calls[0].eventId,
      'PAGE_OPEN',
    )),
    'Cross-registration interaction rejected',
  );
  const [views] =
    await db.$queryRaw`SELECT COUNT(*) count FROM training_whatsapp_events WHERE noticeId=${calls[0].eventId} AND eventType='PAGE_OPEN'`;
  assert.equal(Number(views.count), 1, 'Page opens count once per notice');
  const reply = {
    object: 'whatsapp_business_account',
    entry: [
      {
        changes: [
          {
            value: {
              metadata: { phone_number_id: '1173116285878673' },
              messages: [
                {
                  id: 'wamid.REPLY-' + registrationId,
                  from: '2348000000000',
                  timestamp: String(Math.floor(now.getTime() / 1000)),
                  context: { id: 'wamid.SYNTHETIC-ONLY-' + calls[0].eventId },
                  type: 'text',
                  text: { body: 'Thank you — synthetic reply' },
                },
              ],
            },
          },
        ],
      },
    ],
  };
  assert.equal(
    (await recordWhatsAppEvents(db, reply, '1173116285878673')).recorded,
    1,
  );
  const raw = JSON.stringify(reply),
    secret = 'test-only-whatsapp-app-secret';
  const signature =
    'sha256=' +
    require('crypto').createHmac('sha256', secret).update(raw).digest('hex');
  assert(validWhatsAppSignature(raw, signature, secret));
  assert(!validWhatsAppSignature(raw + ' ', signature, secret));
  assert(!validWhatsAppSignature(raw, null, secret));
  const rows = await status();
  assert.equal(
    rows.filter((x) => x.channel === 'WHATSAPP').length,
    2,
    'No old day-before reminder is replayed',
  );
  assert(
    rows
      .filter((x) => x.channel === 'EMAIL')
      .every((x) => x.status === 'PENDING'),
    'Email notices remain untouched',
  );
  await deliverTrainingWhatsApp(db, options);
  assert.equal(calls.length, 1, 'Repeated ticks do not resend');
  await db.$executeRaw`UPDATE training_registrations SET remindersStoppedAt=NOW(3) WHERE id=${registrationId}`;
  await deliverTrainingWhatsApp(db, {
    ...options,
    now: new Date('2097-01-05T17:45:00Z'),
  });
  assert.equal(calls.length, 1, 'Stopped reminders do not send');
  assert(
    (await status()).some(
      (x) =>
        x.channel === 'WHATSAPP' &&
        x.kind === 'FIFTEEN_MINUTES' &&
        x.status === 'CANCELLED',
    ),
  );
  await db.$executeRaw`UPDATE training_registrations SET remindersStoppedAt=NULL WHERE id=${registrationId}`;
  await db.$executeRaw`UPDATE training_outbox SET status='PENDING' WHERE registrationId=${registrationId} AND channel='WHATSAPP' AND kind='FIFTEEN_MINUTES'`;
  let uncertain = 0;
  const failure = {
    ...options,
    now: new Date('2097-01-05T17:45:00Z'),
    send: async () => {
      uncertain++;
      throw Error('Simulated timeout after possible acceptance');
    },
  };
  await deliverTrainingWhatsApp(db, failure);
  await deliverTrainingWhatsApp(db, failure);
  assert.equal(
    uncertain,
    1,
    'Uncertain acceptance is held, never retried automatically',
  );
  assert(
    (await status()).some(
      (x) => x.channel === 'WHATSAPP' && x.status === 'REVIEW',
    ),
  );
  console.log(
    'PASS: real isolated SQL, scheduling windows, existing registrations, email isolation, concurrent claims, cancellation, idempotency and uncertain-delivery holds. No external messages sent.',
  );
})()
  .finally(async () => {
    await db.$executeRaw`DELETE FROM training_whatsapp_messages WHERE noticeId IN (SELECT id FROM training_outbox WHERE registrationId=${registrationId})`;
    await db.$executeRaw`DELETE FROM training_whatsapp_events WHERE noticeId IN (SELECT id FROM training_outbox WHERE registrationId=${registrationId})`;
    await db.$executeRaw`DELETE FROM training_outbox WHERE registrationId=${registrationId}`;
    await db.$executeRaw`DELETE FROM training_registrations WHERE id=${registrationId}`;
    await db.users.deleteMany({ where: { pidUser: owner } });
    if (createdSession)
      await db.$executeRaw`DELETE FROM training_sessions WHERE startsAt=${startsAt}`;
    await db.$disconnect();
  })
  .catch((e) => {
    console.error(e.stack);
    process.exitCode = 1;
  });
