// Local preview setup only. Production setup requires its own reviewed migration/release.
const fs = require('node:fs'),
  assert = require('node:assert/strict'),
  ts = require('typescript');
require('@next/env').loadEnvConfig(process.cwd(), true);
const { PrismaClient } = require('@prisma/client');
const url = new URL(process.env.DATABASE_URL);
assert(
  ['127.0.0.1', 'localhost'].includes(url.hostname) &&
    url.port === '13317' &&
    url.pathname === '/sureimports_cms_preview',
  'Only the isolated local preview may be seeded.',
);
const exportsPolicy = {};
new Function(
  'exports',
  ts.transpileModule(fs.readFileSync('lib/faqs/policy.ts', 'utf8'), {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
    },
  }).outputText,
)(exportsPolicy);
const doc = exportsPolicy.validateFaqDocument(
  require('../../content/faqs/defaults.json'),
);
const db = new PrismaClient();
(async () => {
  await db.$executeRawUnsafe(
    fs.readFileSync(
      'prisma/migrations/20261230190000_website_faq_content/migration.sql',
      'utf8',
    ),
  );
  const rows =
    await db.$queryRaw`SELECT revision FROM website_faq_content WHERE id=1`;
  if (!rows.length)
    await db.$executeRaw`INSERT INTO website_faq_content(id,draftJson,publishedJson,revision,publishedAt,updatedBy) VALUES(1,${JSON.stringify(doc)},${JSON.stringify(exportsPolicy.publicFaqDocument(doc))},0,CURRENT_TIMESTAMP(3),'LOCAL_FAQ_REVIEW')`;
  console.log(
    JSON.stringify({
      answers: exportsPolicy.faqCount(doc),
      groups: doc.sections.length,
      localSnapshotCreated: !rows.length,
      existingContentPreserved: !!rows.length,
    }),
  );
})()
  .catch((e) => {
    console.error(e.code || e.message);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
