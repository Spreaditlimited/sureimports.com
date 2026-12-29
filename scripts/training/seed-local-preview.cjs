const fs = require('node:fs'),
  path = require('node:path'),
  crypto = require('node:crypto'),
  ts = require('typescript');
require('@next/env').loadEnvConfig(process.cwd(), true);
const { PrismaClient } = require('@prisma/client');
const db = new PrismaClient();
const url = new URL(process.env.DATABASE_URL);
if (
  url.hostname !== '127.0.0.1' ||
  url.port !== '13317' ||
  url.pathname !== '/sureimports_cms_preview'
)
  throw Error('Only the isolated local preview is allowed.');
const cache = new Map();
function load(file) {
  const full = path.resolve(file);
  if (cache.has(full)) return cache.get(full).exports;
  const m = { exports: {} };
  cache.set(full, m);
  new Function(
    'require',
    'module',
    'exports',
    ts.transpileModule(fs.readFileSync(full, 'utf8'), {
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ES2022,
        esModuleInterop: true,
      },
    }).outputText,
  )(
    (name) => {
      if (name === '@/lib/prisma') return { prisma: db };
      if (name.startsWith('@/')) return load(name.slice(2) + '.ts');
      if (name.startsWith('.'))
        return load(path.resolve(path.dirname(full), name) + '.ts');
      return require(name);
    },
    m,
    m.exports,
  );
  return m.exports;
}
(async () => {
  const bcrypt = require('bcryptjs');
  await db.admin.upsert({
    where: { userEmail: 'training-admin@example.invalid' },
    create: {
      pidUser: 'TRAINING_PREVIEW_ADMIN',
      userEmail: 'training-admin@example.invalid',
      userFirstname: 'Training',
      userLastname: 'Preview',
      userPassword: await bcrypt.hash('Local-training-preview-2027!', 8),
      userStatus: 'L1',
      userCid: 'VERIFIED',
    },
    update: {},
  });
  await db.$executeRaw`UPDATE training_programmes SET enabled=TRUE,zoomMeetingId='00000000000',zoomJoinUrl='https://zoom.us/j/00000000000',zoomVerifiedAt=NOW(3),zoomProvisionStatus='READY' WHERE id='china-import-training'`;
  const store = load('lib/training/store.ts'),
    policy = load('lib/training/policy.ts'),
    tokens = load('lib/training/tokens.ts'),
    email = load('lib/training/email.ts');
  const result = await store.enrol(
    {
      name: 'Chinwe Okafor',
      email: 'training-preview@example.invalid',
      whatsapp: '+2348000000000',
    },
    db,
  );
  const row = await store.findRegistration(result.id, db),
    user = await db.users.findUnique({ where: { pidUser: row.pidUser } });
  await db.$executeRaw`UPDATE training_outbox SET status='PENDING',sentAt=NULL,providerId=NULL WHERE registrationId=${row.id} AND providerId LIKE 'local-preview:%'`;
  process.env.NEXT_PUBLIC_SITE_URL = 'http://localhost:3024';
  const folder = path.join(process.cwd(), '.local/training-preview');
  fs.mkdirSync(folder, { recursive: true, mode: 0o700 });
  for (const kind of [
    'CONFIRMATION',
    'DAY_BEFORE',
    'ONE_HOUR',
    'FIFTEEN_MINUTES',
    'CANCELLED',
  ]) {
    const mail = email.trainingEmail(row, kind, user);
    fs.writeFileSync(
      path.join(folder, kind.toLowerCase() + '.html'),
      mail.html,
      { mode: 0o600 },
    );
    if (mail.calendar)
      fs.writeFileSync(path.join(folder, 'Training.ics'), mail.calendar, {
        mode: 0o600,
      });
  }
  fs.writeFileSync(
    path.join(folder, 'review-links.json'),
    JSON.stringify(
      {
        registration: 'http://localhost:3024/register',
        booking:
          'http://localhost:3024/register/booking?token=' +
          tokens.trainingToken(row.id),
        admin: 'http://localhost:3025/dashboard/training',
        adminEmail: 'training-admin@example.invalid',
        adminPassword: 'Local-training-preview-2027!',
        zoomIsPlaceholder: true,
        emailsSent: 0,
        session: policy.sessionLabel(row.startsAt),
      },
      null,
      2,
    ),
    { mode: 0o600 },
  );
  console.log(
    'Created a synthetic local registration, private email/calendar previews and a local-only admin review account. Real email and Zoom calls: 0.',
  );
})()
  .catch((e) => {
    console.error(e.message);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
