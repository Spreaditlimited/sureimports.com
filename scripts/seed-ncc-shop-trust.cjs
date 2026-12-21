// Run locally first. Production execution requires the owner's release approval.
const { loadEnvConfig } = require('@next/env');
const { PrismaClient } = require('@prisma/client');
const defaults = require('../lib/commerce-content/defaults.json');
const production = process.argv.includes('--production');
loadEnvConfig(process.cwd(), !production);
const url = new URL(process.env.DATABASE_URL);
if (
  !production &&
  (!['127.0.0.1', 'localhost'].includes(url.hostname) ||
    url.port !== '13317' ||
    url.pathname !== '/sureimports_cms_preview')
) {
  throw Error('Refusing to seed outside the isolated local preview');
}
const db = new PrismaClient();
const doc = defaults.find((entry) => entry.key === 'trust.ncc');
if (!doc) throw Error('Missing NCC content definition');
(async () => {
  if (!process.argv.includes('--apply')) {
    const rows =
      await db.$queryRaw`SELECT documentKey FROM commerce_content_documents WHERE documentKey=${doc.key}`;
    console.log(
      JSON.stringify({
        key: doc.key,
        action: rows.length ? 'preserve existing content' : 'seed new content',
        mode: 'dry-run',
      }),
    );
    return;
  }
  const result = await db.$transaction(async (tx) => {
    const rows =
      await tx.$queryRaw`SELECT documentKey FROM commerce_content_documents WHERE documentKey=${doc.key} FOR UPDATE`;
    if (rows.length) return 'preserved existing content';
    const encoded = JSON.stringify(doc.data);
    const actor = 'ncc-shop-trust-seed';
    await tx.$executeRaw`INSERT INTO commerce_content_documents (documentKey,draft,published,revision,publishedRevision,updatedBy,publishedAt) VALUES (${doc.key},${encoded},${encoded},1,1,${actor},NOW(3))`;
    await tx.$executeRaw`INSERT INTO commerce_content_revisions (documentKey,revision,action,content,actor) VALUES (${doc.key},1,'seed',${encoded},${actor})`;
    return 'seeded';
  });
  console.log(JSON.stringify({ key: doc.key, result }));
})()
  .catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
