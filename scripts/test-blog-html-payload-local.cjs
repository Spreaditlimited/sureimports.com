const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const cp = require('node:child_process');
const crypto = require('node:crypto');
const zlib = require('node:zlib');
const { parseEnv } = require('node:util');
const root = path.resolve(__dirname, '..');
const admin = path.resolve(root, '../admin.sureimports.com');
const scratch = '/private/tmp/sureimports-blog-payload-20261222';
const output = root + '/deliverables/blog-html-payload-2026-12-22';
const local = parseEnv(
  fs.readFileSync(admin + '/.env.development.local', 'utf8'),
);
const target = new URL(local.DATABASE_URL);
assert.equal(target.hostname, '127.0.0.1');
assert.equal(target.port, '13317');
assert.equal(target.pathname, '/sureimports_cms_preview');
const { PrismaClient } = require(admin + '/node_modules/@prisma/client');
const db = new PrismaClient({ datasources: { db: { url: target.href } } });
const publicRows = JSON.parse(
  fs.readFileSync(
    '/private/tmp/sureimports-blog-contextual-links-20261222/after-records.json',
    'utf8',
  ),
);
const prefix = 'QA_PAYLOAD_' + crypto.randomUUID().slice(0, 8);
const ownedIds = [],
  categories = [];
let server, serverLog, authorId;
fs.mkdirSync(scratch, { recursive: true, mode: 0o700 });
fs.mkdirSync(output, { recursive: true });
const variables = {
  ...process.env,
  ...parseEnv(fs.readFileSync(root + '/.env.local', 'utf8')),
  DATABASE_URL: target.href,
  NODE_ENV: 'production',
  NEXT_TELEMETRY_DISABLED: '1',
  NODE_OPTIONS: '--max-old-space-size=4096',
};
function prepare(name) {
  const dir = scratch + '/' + name;
  fs.mkdirSync(dir, { recursive: true });
  const files = cp
    .execFileSync(
      'git',
      ['ls-files', '-z', '--cached', '--others', '--exclude-standard'],
      { cwd: root, encoding: 'utf8' },
    )
    .split('\0')
    .filter(Boolean);
  for (const relative of new Set(files)) {
    if (
      relative.startsWith('.') ||
      relative.startsWith('public/') ||
      relative.startsWith('node_modules/') ||
      relative.startsWith('deliverables/') ||
      relative.split('/').some((x) => x.startsWith('.env'))
    )
      continue;
    const source = path.join(root, relative);
    if (!fs.existsSync(source) || !fs.statSync(source).isFile()) continue;
    const dest = path.join(dir, relative);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.copyFileSync(source, dest);
  }
  for (const entry of ['node_modules', 'public'])
    if (!fs.existsSync(dir + '/' + entry))
      fs.symlinkSync(root + '/' + entry, dir + '/' + entry, 'dir');
  const config = fs.readFileSync(dir + '/next.config.mjs', 'utf8');
  assert.equal((config.match(/inlineCss:\s*(?:true|false)/g) || []).length, 1);
  fs.writeFileSync(
    dir + '/next.config.mjs',
    config.replace(
      /inlineCss:\s*(?:true|false)/,
      'inlineCss: ' + (name === 'before' ? 'true' : 'false'),
    ),
  );
  return dir;
}
async function build(name, dir) {
  console.log('Building matched production variant: ' + name);
  const descriptor = fs.openSync(scratch + '/' + name + '-build.log', 'w');
  const child = cp.spawn(
    process.execPath,
    [root + '/node_modules/next/dist/bin/next', 'build', '--webpack'],
    { cwd: dir, env: variables, stdio: ['ignore', descriptor, descriptor] },
  );
  const code = await new Promise((resolve, reject) => {
    child.once('error', reject);
    child.once('exit', resolve);
  });
  fs.closeSync(descriptor);
  assert.equal(
    code,
    0,
    'Production build failed: ' + scratch + '/' + name + '-build.log',
  );
}
async function stop() {
  if (server && server.exitCode === null) {
    server.kill('SIGTERM');
    await Promise.race([
      new Promise((r) => server.once('exit', r)),
      new Promise((r) => setTimeout(r, 10000)),
    ]);
    if (server.exitCode === null) server.kill('SIGKILL');
  }
  server = null;
  if (serverLog !== undefined) {
    fs.closeSync(serverLog);
    serverLog = undefined;
  }
}
async function start(name, dir, port) {
  serverLog = fs.openSync(scratch + '/' + name + '-server.log', 'w');
  server = cp.spawn(
    process.execPath,
    [
      root + '/node_modules/next/dist/bin/next',
      'start',
      '--hostname',
      '127.0.0.1',
      '--port',
      String(port),
    ],
    { cwd: dir, env: variables, stdio: ['ignore', serverLog, serverLog] },
  );
  for (let i = 0; i < 90; i++) {
    if (server.exitCode !== null) throw Error('Production test server exited');
    try {
      const r = await fetch('http://127.0.0.1:' + port + '/robots.txt', {
        signal: AbortSignal.timeout(1500),
      });
      await r.body?.cancel();
      if (r.ok) return;
    } catch {}
    await new Promise((r) => setTimeout(r, 500));
  }
  throw Error('Production test server did not become ready');
}
function inlineCss(html) {
  return [
    ...html.matchAll(
      /<style\b[^>]*data-precedence="next"[^>]*>([\s\S]*?)<\/style>/g,
    ),
  ]
    .map((m) => m[1])
    .join('');
}
function linkedCss(html) {
  return [
    ...new Set(
      [...html.matchAll(/<link\b[^>]*>/g)]
        .filter((m) => /rel="stylesheet"/.test(m[0]))
        .map((m) => m[0].match(/href="([^"]+)"/)?.[1])
        .filter(Boolean),
    ),
  ];
}
async function measure(name, port) {
  const raw = scratch + '/' + name + '-html';
  fs.mkdirSync(raw, { recursive: true });
  const metrics = [],
    assets = new Map();
  let index = 0;
  async function worker() {
    while (index < publicRows.length) {
      const row = publicRows[index++],
        endpoint = 'http://127.0.0.1:' + port + '/blog/' + row.blogSlug;
      const response = await fetch(endpoint, {
        signal: AbortSignal.timeout(30000),
      });
      const body = await response.text();
      assert.equal(response.status, 200, row.blogSlug);
      const css = linkedCss(body);
      for (const href of css)
        if (!assets.has(href)) {
          const r = await fetch(new URL(href, endpoint), {
            signal: AbortSignal.timeout(15000),
          });
          const content = await r.text();
          assert.equal(r.status, 200);
          assert(r.headers.get('content-type')?.includes('text/css'));
          assets.set(href, {
            href,
            bytes: Buffer.byteLength(content),
            gzipBytes: zlib.gzipSync(content).length,
            cacheControl: r.headers.get('cache-control'),
            content,
          });
        }
      fs.writeFileSync(raw + '/' + row.blogSlug + '.gz', zlib.gzipSync(body));
      metrics.push({
        slug: row.blogSlug,
        htmlBytes: Buffer.byteLength(body),
        htmlGzipBytes: zlib.gzipSync(body).length,
        inlineStylesheetBytes: Buffer.byteLength(inlineCss(body)),
        stylesheetUrls: css,
        firstLoadHtmlAndCssGzipBytes:
          zlib.gzipSync(body).length +
          css.reduce((n, href) => n + assets.get(href).gzipBytes, 0),
      });
      if (metrics.length % 50 === 0)
        console.log(
          JSON.stringify({
            variant: name,
            articlesMeasured: metrics.length,
            total: publicRows.length,
          }),
        );
    }
  }
  await Promise.all([worker(), worker(), worker()]);
  fs.writeFileSync(
    output + '/' + name + '-measurements.json',
    JSON.stringify(metrics, null, 2),
  );
  fs.writeFileSync(
    scratch + '/' + name + '-css.json',
    JSON.stringify([...assets.values()]),
  );
  return metrics;
}
(async () => {
  assert.equal(publicRows.length, 155);
  const conflicts = await db.blog.count({
    where: { blogSlug: { in: publicRows.map((r) => r.blogSlug) } },
  });
  assert.equal(
    conflicts,
    0,
    'Preview articles already exist; refusing to replace them',
  );
  authorId = prefix + '_AUTHOR';
  const publication = JSON.parse(
    fs.readFileSync(
      '/private/tmp/sureimports-ncc-publication-20261222/before.json',
      'utf8',
    ),
  );
  await db.blog_publisher.create({
    data: {
      pidPublisher: authorId,
      publisherName: 'Tochukwu Nkwocha',
      publisherRole: 'Founder',
      publisherImage: publication.publisher?.image || null,
      status: 'active',
    },
  });
  const categoryIds = new Map();
  for (const row of publicRows) {
    const label = JSON.parse(row.blogExt2 || '{}').category || 'Import Guide';
    if (!categoryIds.has(label)) {
      const id = prefix + '_CAT_' + categoryIds.size;
      await db.blog_category.create({
        data: { pidCategory: id, categoryName: label, status: 'active' },
      });
      categoryIds.set(label, id);
      categories.push(id);
    }
  }
  await db.blog.createMany({
    data: publicRows.map((row, i) => ({
      pidBlog: prefix + '_' + i,
      blogTitle: row.blogTitle,
      blogContent: row.blogContent,
      blogSlug: row.blogSlug,
      blogPublished: true,
      blogFeatured: Boolean(row.blogFeatured),
      blogImage: row.blogImage,
      blogBy: row.blogBy,
      blogExt1: row.blogExt1,
      blogExt2: row.blogExt2,
      xStaus: 'active',
      publisherId: authorId,
      categoryId: categoryIds.get(
        JSON.parse(row.blogExt2 || '{}').category || 'Import Guide',
      ),
      createdAt: row.createdAt ? new Date(row.createdAt) : null,
      updatedAt: row.updatedAt ? new Date(row.updatedAt) : null,
    })),
  });
  ownedIds.push(...publicRows.map((_, i) => prefix + '_' + i));
  const variants = { before: prepare('before'), after: prepare('after') };
  for (const [name, dir] of Object.entries(variants)) {
    await build(name, dir);
    await start(name, dir, name === 'before' ? 3043 : 3044);
    await measure(name, name === 'before' ? 3043 : 3044);
    await stop();
  }
  console.log('Matched production measurements complete: ' + output);
  if (process.argv.includes('--visual')) {
    await start('after', variants.after, 3044);
    console.log(
      'VISUAL REVIEW READY: http://127.0.0.1:3044/blog/ncc-device-checker-phone-registration-nigeria — send a newline or create stop-visual-review in the scratch directory to stop and clean up.',
    );
    const stopFile = scratch + '/stop-visual-review';
    if (fs.existsSync(stopFile)) fs.unlinkSync(stopFile);
    await new Promise((resolve) => {
      const timer = setInterval(() => {
        if (fs.existsSync(stopFile)) {
          clearInterval(timer);
          resolve();
        }
      }, 500);
      process.stdin.once('data', () => {
        clearInterval(timer);
        resolve();
      });
    });
  }
})()
  .catch((e) => {
    console.error(e.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await stop();
    if (ownedIds.length)
      await db.blog.deleteMany({ where: { pidBlog: { in: ownedIds } } });
    if (categories.length)
      await db.blog_category.deleteMany({
        where: { pidCategory: { in: categories } },
      });
    if (authorId)
      await db.blog_publisher.deleteMany({ where: { pidPublisher: authorId } });
    await db.$disconnect();
  });
