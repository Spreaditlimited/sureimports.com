const { test } = require('node:test');
const assert = require('node:assert/strict');
const ts = require('typescript');
const fs = require('node:fs');
const vm = require('node:vm');
function load(file, modules = {}, env = {}) {
  const exports = {};
  vm.runInNewContext(
    ts.transpileModule(fs.readFileSync(file, 'utf8'), {
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ES2022,
      },
    }).outputText,
    {
      exports,
      Date,
      URL,
      Buffer,
      Intl,
      process: { env },
      require: (id) => modules[id],
    },
  );
  return exports;
}
const policy = load('lib/training/policy.ts');
test('Saturday assignments use Nigeria time across year boundaries and UK DST', () => {
  for (const [now, expected] of [
    ['2026-12-29T12:00:00Z', '2027-01-02T18:00:00.000Z'],
    ['2027-01-02T17:59:59Z', '2027-01-02T18:00:00.000Z'],
    ['2027-01-02T18:00:00Z', '2027-01-09T18:00:00.000Z'],
    ['2027-03-28T00:30:00Z', '2027-04-03T18:00:00.000Z'],
  ])
    assert.equal(policy.nextSaturday(new Date(now)).toISOString(), expected);
});
test('late enrolments skip all missed reminders, never replaying a backlog', () => {
  const start = new Date('2027-01-02T18:00:00Z');
  assert.deepEqual(
    Array.from(
      policy.reminderSchedule(start, new Date('2027-01-02T17:30:00Z')),
      (n) => n.kind,
    ),
    ['FIFTEEN_MINUTES'],
  );
  assert.equal(
    policy.reminderSchedule(start, new Date('2027-01-02T17:45:00Z')).length,
    0,
  );
  assert.equal(
    policy.reminderSchedule(start, new Date('2027-01-01T18:00:00Z')).length,
    2,
  );
});
test('WhatsApp, reminder consent, name and email are validated and normalized', () => {
  const input = {
    name: ' Chinwe Okafor ',
    email: ' SAMPLE@EXAMPLE.INVALID ',
    whatsapp: '+234 806 123 4567',
    reminders: true,
  };
  assert.equal(policy.registrationInput(input).whatsapp, '+2348061234567');
  assert.equal(policy.registrationInput(input).email, 'sample@example.invalid');
  for (const patch of [
    { whatsapp: '' },
    { whatsapp: '+1234567890123456789' },
    { reminders: false },
    { name: '<script>' },
    { name: 'x'.repeat(81) },
    { email: 'bad' },
  ])
    assert.throws(() => policy.registrationInput({ ...input, ...patch }));
});
test('normal phone formatting is accepted and stored in a consistent international format', () => {
  for (const value of [
    '+2348061234567',
    '+234 806 123 4567',
    '+234 (806) 123-4567',
    '(234) 806.123.4567',
    '2348061234567',
    '00234 806 123 4567',
    '+234 (0) 806 123 4567',
    '+23408061234567',
    ' +234\u00a0806\u2011123\u20114567 ',
  ])
    assert.equal(policy.normalizeTrainingPhone(value), '+2348061234567');
  for (const value of [
    '+44 (0)20 7946 0958',
    '0044 (0)20 7946 0958',
    '44 20 7946-0958',
  ])
    assert.equal(policy.normalizeTrainingPhone(value), '+442079460958');
  assert.equal(
    policy.normalizeTrainingPhone('+1 (202) 555-0123'),
    '+12025550123',
  );
});
test('phone normalization still rejects missing country codes, letters and invalid lengths', () => {
  for (const value of [
    '',
    null,
    '08061234567',
    '+234 call me',
    '+2348061234567 ext 4',
    '+23480+61234567',
    '++2348061234567',
    '+1234',
    '+1234567890123456',
    ' '.repeat(64) + '+2348061234567' + '-'.repeat(64),
  ])
    assert.throws(() => policy.normalizeTrainingPhone(value));
});
test('registration links reject tampering and missing signing configuration', () => {
  const tokens = load(
    'lib/training/tokens.ts',
    { 'node:crypto': require('node:crypto') },
    { TRAINING_TOKEN_SECRET: 'a'.repeat(48) },
  );
  const id = '12345678-1234-1234-1234-123456789abc';
  assert.equal(tokens.registrationId(tokens.trainingToken(id)), id);
  assert.equal(
    tokens.registrationId(tokens.trainingToken(id).replace(/^1/, '2')),
    null,
  );
  assert.equal(tokens.registrationId('invalid'), null);
  assert.throws(() =>
    load('lib/training/tokens.ts', {
      'node:crypto': require('node:crypto'),
    }).trainingToken(id),
  );
});
test('Zoom join URLs cannot redirect to another website or a host start URL', () => {
  const { validTrainingZoomUrl: valid } = load('lib/training/zoom-policy.ts');
  assert(
    valid('https://us02web.zoom.us/j/12345678901?pwd=example', '12345678901'),
  );
  for (const url of [
    'https://zoom.us.attacker.invalid/j/12345678901',
    'https://zoom.us@attacker.invalid/j/12345678901',
    'http://zoom.us/j/12345678901',
    'https://zoom.us/s/12345678901',
    'https://zoom.us/j/11111111111',
  ])
    assert.equal(valid(url, '12345678901'), false);
});
test('calendar uses fixed UTC session times and a stable event identity', () => {
  const ics = policy.calendarInvite(
    'sample',
    new Date('2027-01-02T18:00:00Z'),
    'https://www.sureimports.com/register/booking',
  );
  assert(ics.includes('DTSTART:20270102T180000Z\r\nDTEND:20270102T190000Z'));
  assert(ics.includes('UID:training-sample@sureimports.com'));
});
