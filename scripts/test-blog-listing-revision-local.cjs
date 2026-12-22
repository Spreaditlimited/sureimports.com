const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const vm = require('node:vm');
const cp = require('node:child_process');
const { parseEnv } = require('node:util');
const root = path.resolve(__dirname, '..');
const adminRoot = path.resolve(root, '../admin.sureimports.com');
const env = parseEnv(
  fs.readFileSync(adminRoot + '/.env.development.local', 'utf8'),
);
const target = new URL(env.DATABASE_URL);
assert.equal(target.hostname, '127.0.0.1');
assert.equal(target.port, '13317');
assert.equal(target.pathname, '/sureimports_cms_preview');
const { PrismaClient } = require(adminRoot + '/node_modules/@prisma/client');
const ts = require(root + '/node_modules/typescript');
const db = new PrismaClient({ datasources: { db: { url: target.href } } });
const fixture = 'QA_BLOG_REVISION_' + crypto.randomUUID().slice(0, 8);
const migration = '20261222140000_blog_listing_revision';
let clock = Date.now(),
  request = 0,
  failRevision = false,
  race = null;
let versionReads = 0,
  listingReads = 0,
  cacheHits = 0,
  cacheMisses = 0;
const errors = [],
  warnings = [],
  entries = new Map();
class Clock extends Date {
  constructor(...args) {
    super(...(args.length ? args : [clock]));
  }
  static now() {
    return clock;
  }
}
function compile(file, modules) {
  const context = {
    exports: {},
    require: (id) => {
      assert.ok(modules[id], id);
      return modules[id];
    },
    Date: Clock,
    URL,
    process: { env: {} },
    console: {
      error: (...a) => errors.push(a),
      warn: (...a) => warnings.push(a),
      log: () => {},
    },
  };
  vm.runInNewContext(
    ts.transpileModule(fs.readFileSync(root + '/' + file, 'utf8'), {
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ES2022,
      },
    }).outputText,
    context,
  );
  return context.exports;
}
const proxy = {
  $queryRaw: (...args) => {
    versionReads++;
    if (failRevision) throw Error('Simulated revision metadata outage');
    return db.$queryRaw(...args);
  },
  blog: {
    count: (args) => {
      listingReads++;
      return db.blog.count(args);
    },
    findMany: async (args) => {
      listingReads++;
      if (race && args.select?.id) {
        const callback = race;
        race = null;
        await callback();
      }
      return db.blog.findMany(args);
    },
  },
};
const revision = compile('lib/blogListingRevision.ts', {});
const actions = compile('app/(home)/actions/blogActions.ts', {
  react: {
    cache: (fn) => {
      let previous = -1,
        promise;
      return (...args) => {
        if (previous !== request) {
          previous = request;
          promise = fn(...args);
        }
        return promise;
      };
    },
  },
  'next/cache': {
    unstable_cache:
      (fn) =>
      async (...args) => {
        const key = JSON.stringify(args);
        if (entries.has(key)) {
          cacheHits++;
          return entries.get(key);
        }
        cacheMisses++;
        const value = await fn(...args);
        entries.set(key, value);
        return value;
      },
  },
  '@/lib/prisma': { prisma: proxy },
  '@/lib/blogListingRevision': revision,
  '@/lib/blogMedia': compile('lib/blogMedia.ts', {}),
  '@/lib/blogReadingTime': compile('lib/blogReadingTime.ts', {}),
  '@/lib/blogSourcingRouting': compile('lib/blogSourcingRouting.ts', {}),
});
async function listing(page = 1) {
  request++;
  const result = await actions.fetchPublishedBlogsLite(page, 9);
  assert.ok(
    result.posts.length,
    'Unexpected empty listing: ' +
      JSON.stringify(errors.map((a) => a.map((v) => v?.message || String(v)))),
  );
  return result;
}
async function verifyPages() {
  const first = await listing();
  const ids = [];
  for (let page = 1; page <= first.totalPages; page++) {
    const result = page === 1 ? first : await listing(page);
    assert.equal(result.totalPosts, first.totalPosts);
    ids.push(...result.posts.map((p) => p.id));
  }
  assert.equal(ids.length, first.totalPosts);
  assert.equal(new Set(ids).size, ids.length, 'Duplicate cards across pages');
  return { first, ids };
}
async function installLocalMigration() {
  const sql = fs.readFileSync(
    root + '/prisma/migrations/' + migration + '/migration.sql',
    'utf8',
  );
  const checksum = crypto.createHash('sha256').update(sql).digest('hex');
  const applied =
    await db.$queryRaw`SELECT checksum FROM _prisma_migrations WHERE migration_name=${migration} AND finished_at IS NOT NULL AND rolled_back_at IS NULL`;
  if (applied.length) {
    assert.equal(applied[0].checksum, checksum);
    return;
  }
  for (const statement of sql
    .split(';')
    .map((x) => x.replace(/^\s*--[^\n]*\n/gm, '').trim())
    .filter(Boolean)) {
    const trigger = statement.match(/^CREATE TRIGGER `([^`]+)`/);
    if (trigger) {
      const existing =
        await db.$queryRaw`SELECT ACTION_STATEMENT actionText FROM information_schema.TRIGGERS WHERE TRIGGER_SCHEMA=DATABASE() AND TRIGGER_NAME=${trigger[1]}`;
      if (existing.length) {
        const expected = statement
          .split('FOR EACH ROW ')[1]
          .replace(/\s+/g, ' ')
          .trim();
        assert.equal(
          existing[0].actionText.replace(/\s+/g, ' ').trim(),
          expected,
        );
        continue;
      }
      // MySQL does not support CREATE TRIGGER through prepared statements.
      cp.execFileSync(
        '/opt/homebrew/bin/mysql',
        [
          '--defaults-extra-file=/private/tmp/sureimports-local-cms-20261218/root.cnf',
          target.pathname.slice(1),
        ],
        { input: statement + ';', stdio: ['pipe', 'pipe', 'pipe'] },
      );
      continue;
    }
    if (statement.startsWith('CREATE TABLE')) {
      const [count] =
        await db.$queryRaw`SELECT COUNT(*) total FROM information_schema.TABLES WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='blog_listing_revision'`;
      if (Number(count.total)) continue;
    }
    if (statement.startsWith('INSERT INTO')) {
      const [count] =
        await db.$queryRaw`SELECT COUNT(*) total FROM blog_listing_revision WHERE id=1`;
      if (Number(count.total)) continue;
    }
    if (statement.startsWith('CREATE INDEX')) {
      const [count] =
        await db.$queryRaw`SELECT COUNT(*) total FROM information_schema.STATISTICS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='blog' AND INDEX_NAME='blog_publication_listing'`;
      if (Number(count.total)) continue;
    }
    await db.$executeRawUnsafe(statement);
  }
  await db.$executeRaw`INSERT INTO _prisma_migrations(id,checksum,migration_name,started_at,finished_at,applied_steps_count) VALUES(${crypto.randomUUID()},${checksum},${migration},NOW(3),NOW(3),1)`;
}
(async () => {
  await installLocalMigration();
  const triggers =
    await db.$queryRaw`SELECT TRIGGER_NAME triggerName FROM information_schema.TRIGGERS WHERE TRIGGER_SCHEMA=DATABASE() AND TRIGGER_NAME IN ('blog_listing_insert','blog_listing_update','blog_listing_delete','blog_publisher_listing_insert','blog_publisher_listing_update','blog_publisher_listing_delete','blog_category_listing_insert','blog_category_listing_update','blog_category_listing_delete')`;
  assert.equal(triggers.length, 9);
  // Public preview data is intentionally absent; use disposable rows to exercise all 18 pages.
  await db.blog.createMany({
    data: Array.from({ length: 155 }, (_, i) => ({
      pidBlog: fixture + '_BASE_' + i,
      blogSlug: (fixture + '-base-' + i).toLowerCase(),
      blogTitle: 'Synthetic listing article ' + i,
      blogContent: '<p>Disposable local pagination test article.</p>',
      blogBy: 'Tochukwu Nkwocha',
      blogPublished: true,
      xStaus: 'active',
      createdAt: new Date(clock - (i + 1) * 1000),
      updatedAt: new Date(clock),
    })),
  });
  const baseline = await verifyPages();
  const reads = listingReads,
    lookups = versionReads,
    hits = cacheHits;
  await listing();
  assert.equal(listingReads, reads);
  assert.equal(versionReads, lookups + 1);
  assert.equal(cacheHits, hits + 1);
  console.log(
    'PASS warm listing uses one revision lookup and no listing queries',
  );
  await db.blog.create({
    data: {
      pidBlog: fixture,
      blogSlug: fixture.toLowerCase(),
      blogTitle: 'Synthetic cache fixture',
      blogContent: '<p>Local cache integration fixture.</p>',
      blogBy: 'Tochukwu Nkwocha',
      blogPublished: false,
      xStaus: 'active',
      createdAt: new Date(clock - 1000),
      updatedAt: new Date(clock),
    },
  });
  const beforePublish = await revision.readBlogListingRevision(db, new Clock());
  await db.blog.update({
    where: { pidBlog: fixture },
    data: { blogPublished: true, createdAt: new Date(clock) },
  });
  assert.notEqual(
    (await revision.readBlogListingRevision(db, new Clock())).key,
    beforePublish.key,
  );
  const published = await verifyPages();
  assert.equal(published.first.totalPosts, baseline.first.totalPosts + 1);
  assert(published.ids.includes(fixture));
  console.log(
    'PASS publish refreshes all pages; every eligible article appears exactly once',
  );
  await db.$executeRaw`UPDATE blog SET blogTitle='Changed by a direct publishing script',blogFeatured=1 WHERE pidBlog=${fixture}`;
  const edited = await listing();
  assert.equal(
    edited.featuredPosts.find((p) => p.id === fixture).title,
    'Changed by a direct publishing script',
  );
  console.log(
    'PASS direct SQL title/feature update bypasses every old cached page',
  );
  // A write between count/card queries must not become a cached mixed result.
  await db.blog.update({
    where: { pidBlog: fixture },
    data: { blogTitle: 'Before concurrent edit' },
  });
  race = () =>
    db.blog.update({
      where: { pidBlog: fixture },
      data: { blogTitle: 'Concurrent edit wins' },
    });
  assert.equal(
    (await listing()).featuredPosts.find((p) => p.id === fixture).title,
    'Concurrent edit wins',
  );
  console.log(
    'PASS concurrent changes retry before storing a listing generation',
  );
  await db.blog.update({
    where: { pidBlog: fixture },
    data: { blogPublished: false },
  });
  const hidden = await verifyPages();
  assert.equal(hidden.first.totalPosts, baseline.first.totalPosts);
  assert(!hidden.ids.includes(fixture));
  console.log('PASS unpublish removes the article from all cached pages');
  const due = clock + 60_000;
  await db.blog.update({
    where: { pidBlog: fixture },
    data: { blogPublished: true, createdAt: new Date(due) },
  });
  const scheduledBefore = await revision.readBlogListingRevision(
    db,
    new Clock(),
  );
  assert(!(await verifyPages()).ids.includes(fixture));
  clock = due;
  const scheduledAfter = await revision.readBlogListingRevision(
    db,
    new Clock(),
  );
  assert.notEqual(scheduledAfter.key, scheduledBefore.key);
  assert.equal(
    scheduledAfter.key.split(':')[0],
    scheduledBefore.key.split(':')[0],
  );
  assert((await verifyPages()).ids.includes(fixture));
  console.log(
    'PASS scheduled publication refreshes all pages without a database edit',
  );
  await db.blog.update({
    where: { pidBlog: fixture },
    data: { createdAt: new Date(clock + 60_000) },
  });
  assert(!(await verifyPages()).ids.includes(fixture));
  console.log(
    'PASS rescheduling an article removes it until its new publication time',
  );
  const beforeRollback = await revision.readBlogListingRevision(
    db,
    new Clock(),
  );
  await assert.rejects(
    db.$transaction(async (tx) => {
      await tx.blog.update({
        where: { pidBlog: fixture },
        data: { blogTitle: 'Must roll back' },
      });
      throw Error('rollback fixture');
    }),
    /rollback fixture/,
  );
  assert.equal(
    (await revision.readBlogListingRevision(db, new Clock())).key,
    beforeRollback.key,
  );
  console.log('PASS rolled-back edits do not advance the shared revision');
  await db.blog.delete({ where: { pidBlog: fixture } });
  assert.notEqual(
    (await revision.readBlogListingRevision(db, new Clock())).key,
    beforeRollback.key,
  );
  assert.equal(
    (await verifyPages()).first.totalPosts,
    baseline.first.totalPosts,
  );
  console.log('PASS delete invalidates cached listings');
  await db.blog_category.create({
    data: {
      pidCategory: fixture,
      categoryName: 'Synthetic category',
      categorySlug: fixture.toLowerCase(),
    },
  });
  const categoryBefore = await revision.readBlogListingRevision(
    db,
    new Clock(),
  );
  await db.blog_category.update({
    where: { pidCategory: fixture },
    data: { categoryName: 'Updated synthetic category' },
  });
  assert.notEqual(
    (await revision.readBlogListingRevision(db, new Clock())).key,
    categoryBefore.key,
  );
  await db.blog_category.delete({ where: { pidCategory: fixture } });
  await db.blog_publisher.create({
    data: { pidPublisher: fixture, publisherName: 'Synthetic author' },
  });
  const authorBefore = await revision.readBlogListingRevision(db, new Clock());
  await db.blog_publisher.update({
    where: { pidPublisher: fixture },
    data: { publisherName: 'Updated synthetic author' },
  });
  assert.notEqual(
    (await revision.readBlogListingRevision(db, new Clock())).key,
    authorBefore.key,
  );
  await db.blog_publisher.delete({ where: { pidPublisher: fixture } });
  console.log('PASS category and author edits invalidate listing cards');
  failRevision = true;
  const misses = cacheMisses;
  assert.equal((await listing()).totalPosts, baseline.first.totalPosts);
  assert.equal(cacheMisses, misses);
  assert.equal(warnings.length, 1);
  failRevision = false;
  assert.equal(errors.length, 0, JSON.stringify(errors));
  console.log(
    'PASS missing revision metadata falls back to uncached data, never an old page',
  );
  const [plan] = await db.$queryRawUnsafe(
    "EXPLAIN FORMAT=TRADITIONAL SELECT createdAt FROM blog WHERE blogPublished=1 AND xStaus='active' AND createdAt<=NOW(3) ORDER BY createdAt DESC,id DESC LIMIT 1",
  );
  assert.equal(plan.key ?? plan.f6, 'blog_publication_listing');
  console.log('PASS publication boundary uses the supporting index');
  console.log(
    JSON.stringify({
      baselineArticles: baseline.first.totalPosts,
      baselinePages: baseline.first.totalPages,
      cacheHits,
      cacheMisses,
      versionReads,
      productionChanges: 0,
      persistentServersStarted: 0,
    }),
  );
})()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(async () => {
    await db.blog.deleteMany({ where: { pidBlog: { startsWith: fixture } } });
    await db.blog_category.deleteMany({ where: { pidCategory: fixture } });
    await db.blog_publisher.deleteMany({ where: { pidPublisher: fixture } });
    await db.$disconnect();
  });
