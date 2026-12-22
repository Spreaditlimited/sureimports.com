const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const cp = require('node:child_process');
const crypto = require('node:crypto');
const { parseEnv } = require('node:util');
const root = path.resolve(__dirname, '..'),
  admin = path.resolve(root, '../admin.sureimports.com');
const env = parseEnv(
  fs.readFileSync(admin + '/.env.development.local', 'utf8'),
);
const url = new URL(env.DATABASE_URL);
assert.equal(url.hostname, '127.0.0.1');
assert.equal(url.port, '13317');
assert.equal(url.pathname, '/sureimports_cms_preview');
const { PrismaClient } = require(admin + '/node_modules/@prisma/client');
const db = new PrismaClient({ datasources: { db: { url: url.href } } });
const prefix = 'QA_HTTP_BLOG_' + crypto.randomUUID().slice(0, 8),
  fixture = prefix + '_NEW';
const log = '/private/tmp/sureimports-blog-cache-http-local.log';
let server, logging;
const base = 'http://127.0.0.1:3042';
async function page(n = 1) {
  const response = await fetch(base + '/blog' + (n > 1 ? '?page=' + n : ''), {
    signal: AbortSignal.timeout(90000),
  });
  const body = await response.text();
  assert.equal(response.status, 200, 'Page ' + n + ' failed');
  // Only the real Latest Articles section, not scripts or Featured cards.
  const start = body.indexOf('Latest Articles');
  const end = body.indexOf('</section>', start);
  assert(start >= 0 && end > start, 'Missing server-rendered Latest Articles');
  const section = body.slice(start, end);
  const slugs = [...section.matchAll(/href="\/blog\/([^"?#]+)/g)].map(
    (m) => m[1],
  );
  assert(slugs.length > 0, 'No article links in Latest Articles');
  return { body, slugs };
}
async function allPages(expected) {
  const pages = Math.ceil(expected / 9),
    slugs = [];
  for (let n = 1; n <= pages; n++) slugs.push(...(await page(n)).slugs);
  assert.equal(slugs.length, expected);
  assert.equal(
    new Set(slugs).size,
    expected,
    'Duplicate or omitted article across HTTP pages',
  );
  return slugs;
}
(async () => {
  const [state] =
    await db.$queryRaw`SELECT revision FROM blog_listing_revision WHERE id=1`;
  assert(state);
  const existing = await db.blog.count({
    where: {
      blogPublished: true,
      xStaus: 'active',
      OR: [{ createdAt: null }, { createdAt: { lte: new Date() } }],
    },
  });
  const now = Date.now();
  await db.blog.createMany({
    data: Array.from({ length: 155 }, (_, i) => ({
      pidBlog: prefix + '_' + i,
      blogSlug: (prefix + '-' + i).toLowerCase(),
      blogTitle: 'Local HTTP article ' + i,
      blogContent: '<p>Temporary local HTTP pagination fixture.</p>',
      blogPublished: true,
      blogBy: 'Tochukwu Nkwocha',
      xStaus: 'active',
      createdAt: new Date(now - (i + 1) * 1000),
      updatedAt: new Date(now),
    })),
  });
  logging = fs.openSync(log, 'w');
  server = cp.spawn(
    process.execPath,
    [
      root + '/node_modules/next/dist/bin/next',
      'dev',
      '--webpack',
      '--hostname',
      '127.0.0.1',
      '--port',
      '3042',
    ],
    {
      cwd: root,
      env: {
        ...process.env,
        DATABASE_URL: url.href,
        NEXT_TELEMETRY_DISABLED: '1',
      },
      stdio: ['ignore', logging, logging],
    },
  );
  let ready = false;
  for (let attempt = 0; attempt < 120; attempt++) {
    if (server.exitCode !== null)
      throw Error('Local Next server exited; see ' + log);
    try {
      const r = await fetch(base + '/robots.txt', {
        signal: AbortSignal.timeout(2000),
      });
      await r.body?.cancel();
      if (r.ok) {
        ready = true;
        break;
      }
    } catch {}
    await new Promise((r) => setTimeout(r, 500));
  }
  assert(ready, 'Temporary server did not become ready');
  const total = existing + 155;
  await allPages(total);
  console.log(
    'PASS real Next Data Cache: all baseline pages are complete and unique',
  );
  const logOffset = fs.statSync(log).size;
  await page();
  await new Promise((resolve) => setTimeout(resolve, 100));
  const warmLog = fs.readFileSync(log).subarray(logOffset).toString('utf8');
  assert.equal(
    (warmLog.match(/FROM blog_listing_revision r WHERE r.id=1/g) || []).length,
    1,
  );
  assert(
    !warmLog.includes('SELECT `sureimports_cms_preview`.`blog`.`pidBlog`'),
    'Warm cache repeated the article listing query',
  );
  assert(
    !warmLog.includes(
      'SELECT COUNT(*) FROM (SELECT `sureimports_cms_preview`.`blog`',
    ),
    'Warm cache repeated the count query',
  );
  console.log(
    'PASS real Next Data Cache: warm request performs one revision query and no listing/count query',
  );

  await db.blog.create({
    data: {
      pidBlog: fixture,
      blogSlug: fixture.toLowerCase(),
      blogTitle: 'Newly published HTTP article',
      blogContent: '<p>A direct database publication fixture.</p>',
      blogPublished: true,
      blogBy: 'Tochukwu Nkwocha',
      xStaus: 'active',
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  });
  const after = await allPages(total + 1);
  assert(after.includes(fixture.toLowerCase()));
  console.log(
    'PASS real Next Data Cache: direct publication refreshes all pages without omitted or repeated cards',
  );
  await db.$executeRaw`UPDATE blog SET blogTitle='Updated without a refresh webhook' WHERE pidBlog=${fixture}`;
  assert((await page()).body.includes('Updated without a refresh webhook'));
  console.log(
    'PASS real Next Data Cache: direct SQL edit is immediately visible',
  );
  await db.blog.update({
    where: { pidBlog: fixture },
    data: { blogPublished: false },
  });
  assert(!(await page()).slugs.includes(fixture.toLowerCase()));
  console.log(
    'PASS real Next Data Cache: unpublish removes the card immediately',
  );
  console.log(
    JSON.stringify({
      initialArticles: total,
      afterPublish: total + 1,
      pagesCheckedPerPass: Math.ceil(total / 9),
      productionChanges: 0,
      temporaryServerStoppedOnExit: true,
      log,
    }),
  );
})()
  .catch((e) => {
    console.error(e.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    if (server && server.exitCode === null) {
      server.kill('SIGTERM');
      await Promise.race([
        new Promise((r) => server.once('exit', r)),
        new Promise((r) => setTimeout(r, 10000)),
      ]);
      if (server.exitCode === null) server.kill('SIGKILL');
    }
    if (logging !== undefined) fs.closeSync(logging);
    await db.blog.deleteMany({ where: { pidBlog: { startsWith: prefix } } });
    await db.$disconnect();
  });
