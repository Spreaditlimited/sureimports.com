const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs'),
  vm = require('node:vm'),
  path = require('node:path');
const ts = require('typescript');
const { Prisma } = require('@prisma/client');
const root = path.resolve(__dirname, '..');
function load(file, mocks = {}) {
  const out = {};
  const code = ts.transpileModule(
    fs.readFileSync(path.join(root, file), 'utf8'),
    {
      compilerOptions: {
        target: ts.ScriptTarget.ES2022,
        module: ts.ModuleKind.CommonJS,
        esModuleInterop: true,
      },
    },
  ).outputText;
  vm.runInNewContext(code, {
    exports: out,
    require: (id) => {
      if (id === 'server-only') return {};
      if (id in mocks) return mocks[id];
      if (id.startsWith('.'))
        return load(
          path.relative(
            root,
            path.resolve(root, path.dirname(file), id + '.ts'),
          ),
          mocks,
        );
      return require(id);
    },
    Date,
    Buffer,
    URL,
    Response,
    AbortSignal,
    process,
    console,
  });
  return out;
}
const policy = load('lib/affiliate/releasePolicy.ts');
const now = new Date('2027-01-20T12:00:00.000Z');
const decimal = (n) => new Prisma.Decimal(n);
function conversion(overrides = {}) {
  return {
    id: 1,
    pidConversion: 'aconv_SYNTHETIC',
    affiliateId: 1,
    serviceId: 3,
    referralId: 7,
    externalOrderReference: 'shop:SYNTHETIC',
    externalPaymentReference: 'wallet:SYNTHETIC',
    paymentCurrency: 'NGN',
    grossAmount: decimal(100000),
    eligibleAmount: decimal(100000),
    commissionCurrency: 'NGN',
    commissionAmount: decimal(10000),
    commissionRate: decimal(10000),
    commissionBasisUnit: 'GADGET',
    commissionBasisQuantity: decimal(1),
    status: 'PENDING',
    releaseMode: 'AUTOMATIC',
    releaseAt: new Date(now.getTime() - 1),
    createdAt: new Date(now.getTime() - policy.AFFILIATE_REVIEW_MS),
    sourceSystem: 'SURE_IMPORTS',
    sourceEventKey: null,
    paymentLedgerEntryId: null,
    ...overrides,
  };
}
const evidence = () => ({
  paid: true,
  reference: 'wallet:SYNTHETIC',
  currency: 'NGN',
  amount: '100000',
  eligibleAmount: '100000',
  customerReference: 'SYNTHETIC_BUYER',
  customerEmail: 'buyer@example.test',
  billingUnit: 'GADGET',
  eligibleQuantity: 1,
  paidAt: new Date(now.getTime() - policy.AFFILIATE_REVIEW_MS),
});
test('14 complete days are required, including the exact boundary', () => {
  assert.equal(policy.releasePolicyReason(conversion(), now), null);
  assert.equal(
    policy.releasePolicyReason(
      conversion({
        createdAt: new Date(now.getTime() - policy.AFFILIATE_REVIEW_MS + 1),
      }),
      now,
    ),
    'REVIEW_PERIOD_NOT_COMPLETE',
  );
  assert.equal(
    policy.releasePolicyReason(
      conversion({ releaseAt: new Date(now.getTime() + 1) }),
      now,
    ),
    'REVIEW_PERIOD_NOT_COMPLETE',
  );
});
test('a shortened date cannot release early; manually held policies are not bypassed', () => {
  assert.equal(
    policy.releasePolicyReason(
      conversion({
        createdAt: new Date(now.getTime() - 86400000),
        releaseAt: new Date(now.getTime() - 86400000),
      }),
      now,
    ),
    'REVIEW_PERIOD_NOT_COMPLETE',
  );
  assert.equal(
    policy.releasePolicyReason(conversion({ releaseMode: 'MANUAL' }), now),
    'AUTOMATIC_RELEASE_NOT_ENABLED',
  );
});
test('a reward larger than the eligible customer payment is held rather than creating a cash-out loop', () => {
  assert.equal(
    policy.releasePolicyReason(
      conversion({ commissionAmount: decimal(100001) }),
      now,
    ),
    'INVALID_COMMISSION_AMOUNTS',
  );
});
test('missing references, invalid bases and unsupported currencies are rejected', () => {
  for (const [override, reason] of [
    [{ externalPaymentReference: null }, 'PAYMENT_REFERENCE_MISSING'],
    [{ grossAmount: decimal(0) }, 'INVALID_COMMISSION_AMOUNTS'],
    [{ eligibleAmount: decimal(100001) }, 'INVALID_COMMISSION_AMOUNTS'],
    [{ commissionCurrency: 'GBP' }, 'UNSUPPORTED_COMMISSION_CURRENCY'],
  ])
    assert.equal(policy.releasePolicyReason(conversion(override), now), reason);
});
test('source payment, amount, currency, units and quantity must match the recorded snapshot', () => {
  for (const [change, reason] of [
    [{ paid: false }, 'SOURCE_PAYMENT_NOT_PAID'],
    [{ reference: 'other' }, 'SOURCE_PAYMENT_MISMATCH'],
    [{ currency: 'USD' }, 'SOURCE_PAYMENT_MISMATCH'],
    [{ amount: '99999' }, 'SOURCE_AMOUNT_MISMATCH'],
    [{ eligibleAmount: '90000' }, 'ELIGIBLE_AMOUNT_MISMATCH'],
    [{ billingUnit: 'KG' }, 'BILLING_UNIT_MISMATCH'],
    [{ eligibleQuantity: 2 }, 'BILLABLE_QUANTITY_MISMATCH'],
  ])
    assert.equal(
      policy.paymentEvidenceReason(conversion(), { ...evidence(), ...change }),
      reason,
    );
  assert.equal(
    policy.paymentEvidenceReason(conversion(), null),
    'SOURCE_PAYMENT_UNVERIFIED',
  );
});
function fixture(options = {}) {
  const c = conversion(options.conversion),
    notices = new Set(),
    checks = [];
  let chain = Promise.resolve();
  const tx = {
    $queryRaw: async (strings, ...values) => {
      const q = strings.sql || strings.join('?');
      if (q.includes('SELECT * FROM affiliate_conversions')) return [c];
      if (q.includes('SELECT status,emailVerifiedAt,emailHash'))
        return [
          {
            status: options.inactive ? 'SUSPENDED' : 'ACTIVE',
            emailVerifiedAt: options.unverified ? null : new Date(),
            emailHash: options.self
              ? 'buyer@example.test'
              : 'affiliate@example.test',
          },
        ];
      if (q.includes('SELECT serviceKey'))
        return [
          {
            serviceKey: 'PHONES_AND_LAPTOPS',
            active: !options.serviceInactive,
            commissionType: 'FIXED',
          },
        ];
      if (q.includes('FROM affiliate_payout_items'))
        return options.reserved ? [{ id: 1 }] : [];
      if (q.includes('SELECT userEmail'))
        return [{ userEmail: 'buyer@example.test' }];
      if (q.includes('FROM affiliate_referrals'))
        return [
          {
            affiliateId: options.wrongOwner ? 2 : 1,
            customerReference: options.wrongCustomer
              ? 'OTHER'
              : 'SYNTHETIC_BUYER',
          },
        ];
      if (q.includes('SUM(amount)'))
        return [{ amount: decimal(options.fullyRecovered ? 10000 : 0) }];
      throw Error('Unhandled test query: ' + q);
    },
    $executeRaw: async (strings, ...values) => {
      const q = strings.join('?');
      if (q.includes('affiliate_release_checks')) {
        checks.push({ outcome: values[1], reason: values[2] });
        return 1;
      }
      if (q.includes('affiliate_commission_notice_items')) {
        if (options.noticeFails) throw Error('OUTBOX_FAILED');
        notices.add(values[0]);
        return 1;
      }
      throw Error('Unhandled test write: ' + q);
    },
    affiliate_conversions: {
      updateMany: async ({ where, data }) => {
        if (c.status !== where.status) return { count: 0 };
        Object.assign(c, data);
        return { count: 1 };
      },
    },
  };
  const db = {
    $transaction: (fn) => {
      const job = chain.then(async () => {
        const before = { ...c },
          count = checks.length,
          original = new Set(notices);
        try {
          return await fn(tx);
        } catch (e) {
          Object.assign(c, before);
          checks.splice(count);
          notices.clear();
          for (const n of original) notices.add(n);
          throw e;
        }
      });
      chain = job.catch(() => {});
      return job;
    },
  };
  const worker = load('lib/affiliate/automaticRelease.ts', {
    '@/lib/prisma': { prisma: db },
    './attribution': { affiliateEmailFingerprint: (e) => e.toLowerCase() },
    './releaseEvidence': {
      commissionPaymentEvidence: async () =>
        options.proofThrows
          ? Promise.reject(Error('Unavailable'))
          : options.noProof
            ? null
            : { ...evidence(), ...options.proof },
    },
    '@/lib/refunds/payout-guard': {
      assertRefundsReconciled: async () => {
        if (options.refund) throw Error('Unresolved refund');
      },
    },
  });
  return { c, notices, checks, worker };
}
test('an eligible commission becomes available once and queues its notice atomically', async () => {
  const f = fixture();
  const results = await Promise.all(
    Array.from({ length: 5 }, () => f.worker.releaseOneCommission(1, now)),
  );
  assert.equal(results.filter((r) => r.outcome === 'RELEASED').length, 1);
  assert.equal(f.c.status, 'AVAILABLE');
  assert.equal(f.notices.size, 1);
  assert.equal(Number(f.c.commissionAmount), 10000);
});
for (const [name, options, reason] of [
  ['inactive account', { inactive: true }, 'AFFILIATE_NOT_ACTIVE_AND_VERIFIED'],
  [
    'unverified account',
    { unverified: true },
    'AFFILIATE_NOT_ACTIVE_AND_VERIFIED',
  ],
  ['self referral', { self: true }, 'SELF_REFERRAL'],
  ['wrong affiliate', { wrongOwner: true }, 'REFERRAL_OWNER_MISMATCH'],
  ['wrong customer', { wrongCustomer: true }, 'CUSTOMER_REFERRAL_MISMATCH'],
  ['unresolved refund', { refund: true }, 'UNRESOLVED_REFUND_OR_DISPUTE'],
  [
    'fully recovered amount',
    { fullyRecovered: true },
    'COMMISSION_FULLY_RECOVERED',
  ],
  ['missing source', { noProof: true }, 'SOURCE_PAYMENT_UNVERIFIED'],
  [
    'verification outage',
    { proofThrows: true },
    'SOURCE_VERIFICATION_UNAVAILABLE',
  ],
  ['reserved commission', { reserved: true }, 'ALREADY_RESERVED_FOR_PAYOUT'],
  [
    'altered rate',
    { conversion: { commissionRate: decimal(20000) } },
    'COMMISSION_SNAPSHOT_MISMATCH',
  ],
  [
    'late actual payment',
    { proof: { paidAt: new Date(now.getTime() - 86400000) } },
    'PAYMENT_REVIEW_PERIOD_NOT_COMPLETE',
  ],
])
  test(name + ' remains pending with a reason', async () => {
    const f = fixture(options);
    const r = await f.worker.releaseOneCommission(1, now);
    assert.equal(r.outcome, 'HELD');
    assert.equal(r.reason, reason);
    assert.equal(f.c.status, 'PENDING');
    assert.equal(f.checks.at(-1).reason, reason);
    assert.ok([...f.notices][0].startsWith('held:'));
  });
test('an outbox failure rolls the availability transition back', async () => {
  const f = fixture({ noticeFails: true });
  await assert.rejects(f.worker.releaseOneCommission(1, now), /OUTBOX_FAILED/);
  assert.equal(f.c.status, 'PENDING');
  assert.equal(f.notices.size, 0);
});
test('historical commission amounts are preserved rather than replaced with the current rate', async () => {
  const f = fixture({
    conversion: {
      commissionAmount: decimal(20000),
      commissionRate: decimal(20000),
    },
  });
  const r = await f.worker.releaseOneCommission(1, now);
  assert.equal(r.outcome, 'RELEASED');
  assert.equal(Number(f.c.commissionAmount), 20000);
});
test('already paid and voided entries cannot be made available by a retry', async () => {
  for (const status of ['PAID', 'RESERVED', 'VOIDED', 'AVAILABLE']) {
    const f = fixture({ conversion: { status } });
    const r = await f.worker.releaseOneCommission(1, now);
    assert.equal(r.outcome, 'SKIPPED');
    assert.equal(f.c.status, status);
    assert.equal(f.notices.size, 0);
  }
});

test('ambiguous installment or procurement payment rows cannot prove a commission', async () => {
  const source = load('lib/affiliate/releaseEvidence.ts', {
    './gadgets': { isCommissionableGadget: () => true },
    './releaseLineScout': {},
  });
  const duplicates = [{ txRef: 'DUPLICATE' }, { txRef: 'DUPLICATE' }];
  const installment = await source.commissionPaymentEvidence(
    { $queryRaw: async () => duplicates },
    conversion({
      externalOrderReference: 'pay-small-small:PLAN',
      externalPaymentReference: 'wallet:DUPLICATE',
    }),
  );
  assert.equal(installment, null);
  let query = 0;
  const procurement = await source.commissionPaymentEvidence(
    { $queryRaw: async () => (++query === 1 ? [] : duplicates) },
    conversion({
      externalOrderReference: 'procurement:ORDER',
      externalPaymentReference: 'paystack:DUPLICATE',
    }),
  );
  assert.equal(procurement, null);
});
