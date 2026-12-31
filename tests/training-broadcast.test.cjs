const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const ts = require('typescript');
function load(file, modules = {}) {
  const exports = {};
  vm.runInNewContext(
    ts.transpileModule(fs.readFileSync(file, 'utf8'), {
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ES2022,
        esModuleInterop: true,
      },
    }).outputText,
    {
      exports,
      Date,
      Intl,
      require: (id) => {
        if (!(id in modules)) throw Error('Unexpected module: ' + id);
        return modules[id];
      },
    },
  );
  return exports;
}
const broadcast = load('lib/training/broadcast.ts');
const url = 'https://www.youtube.com/watch?v=-4J9iyDJql8';
const startsAt = new Date('2027-01-02T18:00:00Z');
const policy = load('lib/training/policy.ts');
let template;
const { trainingEmail } = load('lib/training/email.ts', {
  '@/lib/email/temp/mailTemplate2': {
    default: (props) => {
      template = props;
      return JSON.stringify(props);
    },
    __esModule: true,
  },
  './policy': policy,
  './broadcast': broadcast,
  './tokens': {
    publicUrl: (path) => 'https://www.sureimports.com' + path,
    trainingToken: () => 'fixture-token',
    trainingEmailProof: () => 'fixture-proof',
  },
});
const registration = {
  id: 'fixture',
  pidUser: 'fixture',
  startsAt,
  fullName: 'Training attendee',
  email: 'fixture@example.invalid',
  setupAccount: false,
  status: 'REGISTERED',
  sessionStatus: 'OPEN',
};
test('scheduled broadcast belongs only to the exact training session', () => {
  assert.equal(broadcast.trainingBroadcastUrl(startsAt), url);
  for (const date of [
    '2027-01-09T18:00:00Z',
    '2027-01-02T17:00:00Z',
    '2026-12-26T18:00:00Z',
  ]) {
    assert.equal(broadcast.trainingBroadcastUrl(new Date(date)), null);
  }
});
test('confirmation and all three reminders contain the overflow link while retaining Zoom joining details', () => {
  for (const kind of [
    'CONFIRMATION',
    'DAY_BEFORE',
    'ONE_HOUR',
    'FIFTEEN_MINUTES',
  ]) {
    const mail = trainingEmail(registration, kind);
    assert(mail.html.includes(url), kind);
    assert(template.zBody2.includes('If Zoom is full'));
    assert(template.zBody2.includes('live chat'));
    assert(
      template.zButtonLink.includes('/register/booking?token=fixture-token'),
    );
    assert.equal(template.zButtonTitle, 'View my joining details');
    assert(mail.calendar.includes('DTSTART:20270102T180000Z'));
  }
});
test('cancelled and future sessions never advertise this broadcast', () => {
  assert(!trainingEmail(registration, 'CANCELLED').html.includes(url));
  assert(
    !trainingEmail(
      { ...registration, startsAt: new Date('2027-01-09T18:00:00Z') },
      'ONE_HOUR',
    ).html.includes(url),
  );
  assert(
    !trainingEmail(
      { ...registration, status: 'CANCELLED' },
      'ONE_HOUR',
    ).html.includes(url),
  );
  assert(
    !trainingEmail(
      { ...registration, sessionStatus: 'CANCELLED' },
      'ONE_HOUR',
    ).html.includes(url),
  );
});
test('first-session reminders are queued at the stated UK and WAT times', () => {
  const times = policy.reminderSchedule(
    startsAt,
    new Date('2026-12-31T12:00:00Z'),
  );
  assert.deepEqual(
    Array.from(times, (row) => row.dueAt.toISOString()),
    [
      '2027-01-01T18:00:00.000Z',
      '2027-01-02T17:00:00.000Z',
      '2027-01-02T17:45:00.000Z',
    ],
  );
});
