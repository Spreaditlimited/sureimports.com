const test = require('node:test'),
  assert = require('node:assert/strict'),
  fs = require('node:fs'),
  vm = require('node:vm'),
  ts = require('typescript');
const escape = (v) =>
  String(v).replace(
    /[&<>"']/g,
    (c) =>
      ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;',
      })[c],
  );
function fixture(options = {}) {
  let batch = null,
    assigned = false,
    blocked = false,
    leased = false,
    done = false,
    chain = Promise.resolve();
  const receipts = new Set(),
    sent = [],
    events = new Map(),
    attempts = [];
  const rows = options.rows || [
    {
      eventKey: 'available:a',
      eventType: 'COMMISSION_AVAILABLE',
      reference: 'aconv_SYNTHETIC',
      affiliateId: 1,
      referralCode: 'SYNTHETIC',
      currency: 'NGN',
      amount: '10000',
      status: 'AVAILABLE',
    },
  ];
  const execute = async (strings, ...values) => {
    const q = strings.join('?');
    if (q.includes('INSERT INTO affiliate_commission_notice_batches')) {
      batch = { id: values[0], attempts: 0 };
      return 1;
    }
    if (q.includes('UPDATE affiliate_commission_notice_items')) {
      assigned = true;
      return 1;
    }
    if (q.includes("status='SENDING'")) {
      leased = true;
      batch.attempts++;
      return 1;
    }
    if (q.includes('INSERT IGNORE INTO affiliate_commission_notice_receipts')) {
      receipts.add(values[1]);
      return 1;
    }
    if (q.includes("status='SENT'")) {
      done = true;
      leased = false;
      return 1;
    }
    if (q.includes('DELIVERY_RETRY_REQUIRED')) {
      blocked = true;
      leased = false;
      return 1;
    }
    throw Error('Unexpected test write ' + q);
  };
  const query = async (strings, ...values) => {
    const q = strings.sql || strings.join('?');
    if (q.includes('FROM affiliate_commission_notice_batches'))
      return batch && !done && !blocked && !leased ? [{ ...batch }] : [];
    if (q.includes('WHERE batchId IS NULL'))
      return assigned
        ? []
        : rows.map((r) => ({
            eventKey: r.eventKey,
            eventType: r.eventType,
            conversionId: 1,
            payoutId: null,
          }));
    if (q.includes('COALESCE(c.pidConversion')) return rows;
    if (q.includes('FROM affiliate_commission_notice_receipts'))
      return receipts.has(values[1]) ? [{ present: 1 }] : [];
    throw Error('Unexpected test query ' + q);
  };
  const db = {
    $executeRaw: execute,
    $queryRaw: query,
    $transaction: (fn) => {
      const task = chain.then(() =>
        fn({ $executeRaw: execute, $queryRaw: query }),
      );
      chain = task.catch(() => {});
      return task;
    },
    admin: {
      findMany: async () =>
        options.noAdmins
          ? []
          : [
              { userEmail: 'admin1@example.test' },
              { userEmail: 'admin2@example.test' },
            ],
    },
    affiliate_email_events: {
      findUnique: async ({ where }) => ({ status: events.get(where.eventKey) }),
    },
  };
  const exports = {};
  const source = ts.transpileModule(
    fs.readFileSync('lib/affiliate/releaseNotifications.ts', 'utf8'),
    {
      compilerOptions: {
        target: ts.ScriptTarget.ES2022,
        module: ts.ModuleKind.CommonJS,
        esModuleInterop: true,
      },
    },
  ).outputText;
  vm.runInNewContext(source, {
    exports,
    require: (id) => {
      if (id === 'server-only') return {};
      if (id === '@/lib/email/config/nodemailerConfig')
        return {
          sendMail: () => {
            throw Error('REAL SMTP FORBIDDEN IN TEST');
          },
        };
      if (id === '@/lib/email/temp/mailTemplate2')
        return {
          default: (input) => input.zBody1 + '\n' + input.zBody2,
          escapeEmailText: escape,
          __esModule: true,
        };
      if (id === './emailNotifications')
        return {
          sendAffiliateAccountNotification: async (input) => {
            if (options.affiliateFails) throw Error('Synthetic failure');
            events.set(input.eventKey, 'SENT');
            return { sent: true };
          },
        };
      return require(id);
    },
    process,
    Date,
    console,
  });
  const deliver = async (mail) => {
    attempts.push(mail);
    if (options.failAdmin2 && mail.to === 'admin2@example.test')
      throw Error('Synthetic recipient failure');
    if (options.pause) await options.pause();
    sent.push(mail);
  };
  return {
    db,
    exports,
    sent,
    attempts,
    receipts,
    events,
    deliver,
    retry: () => {
      blocked = false;
    },
    options,
    get done() {
      return done;
    },
  };
}
test('available commissions alert admins and the affiliate once', async () => {
  const f = fixture();
  await f.exports.deliverCommissionDueNotices(f.db, { deliver: f.deliver });
  assert.equal(f.sent.length, 2);
  assert.equal(f.events.size, 1);
  assert.equal(f.done, true);
  await f.exports.deliverCommissionDueNotices(f.db, { deliver: f.deliver });
  assert.equal(f.sent.length, 2);
});
test('one recipient failure does not resend to an admin who already received the batch', async () => {
  const options = { failAdmin2: true };
  const f = fixture(options);
  const first = await f.exports.deliverCommissionDueNotices(f.db, {
    deliver: f.deliver,
  });
  assert.equal(first.failed, 1);
  assert.equal(f.done, false);
  assert.equal(f.sent.length, 1);
  options.failAdmin2 = false;
  f.retry();
  await f.exports.deliverCommissionDueNotices(f.db, { deliver: f.deliver });
  assert.equal(f.sent.filter((m) => m.to === 'admin1@example.test').length, 1);
  assert.equal(f.sent.filter((m) => m.to === 'admin2@example.test').length, 1);
  assert.equal(f.done, true);
  const secondAttempts = f.attempts.filter(
    (m) => m.to === 'admin2@example.test',
  );
  assert.equal(secondAttempts[0].messageId, secondAttempts[1].messageId);
});
test('affiliate-mail failure keeps the batch retryable without repeating admin alerts', async () => {
  const options = { affiliateFails: true };
  const f = fixture(options);
  await f.exports.deliverCommissionDueNotices(f.db, { deliver: f.deliver });
  assert.equal(f.done, false);
  assert.equal(f.sent.length, 2);
  options.affiliateFails = false;
  f.retry();
  await f.exports.deliverCommissionDueNotices(f.db, { deliver: f.deliver });
  assert.equal(f.done, true);
  assert.equal(f.sent.length, 2);
});
test('missing admin recipients retains the notice for later delivery', async () => {
  const options = { noAdmins: true };
  const f = fixture(options);
  const r = await f.exports.deliverCommissionDueNotices(f.db, {
    deliver: f.deliver,
  });
  assert.equal(r.failed, 1);
  assert.equal(f.done, false);
  assert.equal(f.sent.length, 0);
  options.noAdmins = false;
  f.retry();
  await f.exports.deliverCommissionDueNotices(f.db, { deliver: f.deliver });
  assert.equal(f.sent.length, 2);
});
test('a held entry is described as held, not payable; currencies are never combined', () => {
  const f = fixture();
  const mail = f.exports.commissionDueMail([
    {
      eventKey: 'held:x',
      eventType: 'COMMISSION_HELD',
      reference: '<img src=x>',
      affiliateId: 1,
      referralCode: 'TEST',
      currency: 'NGN',
      amount: '10000',
      status: 'PENDING',
    },
    {
      eventKey: 'available:y',
      eventType: 'COMMISSION_AVAILABLE',
      reference: 'ref',
      affiliateId: 2,
      referralCode: 'TEST2',
      currency: 'USD',
      amount: '5',
      status: 'AVAILABLE',
    },
  ]);
  assert.match(mail.html, /Held for investigation/);
  assert.match(mail.html, /Commissions released/);
  assert.match(mail.html, /&lt;img src=x&gt;/);
  assert.ok(!mail.html.includes('<img src=x>'));
  assert.match(mail.html, /not automatic transfers/);
  assert.match(mail.html, /10,000/);
  assert.match(mail.html, /5\.00/);
});
test('voided commissions do not create a new payable alert', async () => {
  const f = fixture({
    rows: [
      {
        eventKey: 'available:x',
        eventType: 'COMMISSION_AVAILABLE',
        reference: 'old',
        affiliateId: 1,
        referralCode: 'TEST',
        currency: 'NGN',
        amount: '10000',
        status: 'VOIDED',
      },
    ],
  });
  await f.exports.deliverCommissionDueNotices(f.db, { deliver: f.deliver });
  assert.equal(f.sent.length, 0);
  assert.equal(f.done, true);
});
test('concurrent delivery respects the lease rather than sending duplicate batches', async () => {
  let unlock;
  const waiting = new Promise((resolve) => {
    unlock = resolve;
  });
  let reached;
  const started = new Promise((resolve) => {
    reached = resolve;
  });
  const f = fixture({
    pause: async () => {
      reached();
      await waiting;
    },
  });
  const first = f.exports.deliverCommissionDueNotices(f.db, {
    deliver: f.deliver,
  });
  await started;
  const second = await f.exports.deliverCommissionDueNotices(f.db, {
    deliver: f.deliver,
  });
  assert.equal(second.adminEmails, 0);
  unlock();
  await first;
  assert.equal(f.sent.length, 2);
});
