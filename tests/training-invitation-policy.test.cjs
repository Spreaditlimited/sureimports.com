const { test } = require('node:test'),
  assert = require('node:assert/strict'),
  fs = require('node:fs'),
  ts = require('typescript');
function load(file) {
  const m = { exports: {} };
  new Function(
    'require',
    'module',
    'exports',
    ts.transpileModule(fs.readFileSync(file, 'utf8'), {
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ES2022,
      },
    }).outputText,
  )(require, m, m.exports);
  return m.exports;
}
const p = load('lib/training/invitation-policy.ts'),
  t = load('lib/training/tokens.ts');
test('recognition uses first name and last initial, never full contact data', () => {
  assert.equal(p.publicName('Chinwe Okafor'), 'Chinwe O.');
  assert.equal(p.publicName('Chinwe'), 'Chinwe');
});
test('gmail dots, plus aliases and googlemail map to a single duplicate identity', () => {
  assert.equal(
    p.emailIdentity('Chi.nwe+training@Googlemail.com'),
    'chinwe@gmail.com',
  );
  assert.equal(
    p.emailIdentity('chinwe+training@example.com'),
    'chinwe@example.com',
  );
});
test('signed invitation cookie is separate from booking access, tamper-resistant and time-limited', () => {
  const previous = process.env.TRAINING_TOKEN_SECRET;
  try {
    process.env.TRAINING_TOKEN_SECRET = 'fixture-only-'.repeat(4);
    const code = 'a'.repeat(24),
      now = Date.now(),
      value = p.inviteCookie(code, now);
    assert.equal(p.inviteFromCookie(value, now), code);
    assert.equal(p.inviteFromCookie(value, now + 31 * 86400000), null);
    assert.equal(p.inviteFromCookie(value.replace(/^a/, 'b'), now), null);
    assert.equal(t.registrationId(value), null);
  } finally {
    if (previous === undefined) delete process.env.TRAINING_TOKEN_SECRET;
    else process.env.TRAINING_TOKEN_SECRET = previous;
  }
});
test('email confirmation proof cannot be obtained from a normal dashboard booking token', () => {
  const previous = process.env.TRAINING_TOKEN_SECRET;
  try {
    process.env.TRAINING_TOKEN_SECRET = 'fixture-only-'.repeat(4);
    const id = '00000000-0000-0000-0000-000000000000';
    assert.equal(
      t.validTrainingEmailProof(id, t.trainingToken(id).split('.')[1]),
      false,
    );
    assert.equal(t.validTrainingEmailProof(id, t.trainingEmailProof(id)), true);
    assert.equal(
      t.validTrainingEmailProof(id + '1', t.trainingEmailProof(id)),
      false,
    );
  } finally {
    if (previous === undefined) delete process.env.TRAINING_TOKEN_SECRET;
    else process.env.TRAINING_TOKEN_SECRET = previous;
  }
});

test('invitation levels follow confirmed lifetime totals at the 1, 5 and 10 thresholds', () => {
  const { trainingLevel } = load('lib/training/milestones.ts');
  assert.equal(trainingLevel(0), null);
  assert.equal(trainingLevel(-1), null);
  for (const count of [1, 2, 4]) assert.equal(trainingLevel(count).level, 1);
  for (const count of [5, 8, 9]) assert.equal(trainingLevel(count).level, 2);
  for (const count of [10, 12, 100])
    assert.equal(trainingLevel(count).level, 3);
});
