# Blog listing cache consistency

The public blog listing now keys every cached page by a shared database revision and the newest eligible publication date. All main listing pages remain ordered by `createdAt`, then `id`. Article URLs, canonical rules, pagination links, filtering and the design are unchanged.

## Why the previous cache could omit articles

The previous cache stored page 1, page 2, and later pages independently, each with a 60-second stale-while-revalidate lifetime. After a publication changed page boundaries, a fresh first page could be combined with an older later page. An audit reached 152 distinct articles on its first pass and all 155 on its second pass.

The new key contains the shared `blog_listing_revision.revision`. Database triggers increment this row in the same transaction as ordinary INSERT/UPDATE/DELETE operations on `blog`, `blog_category` and `blog_publisher`. This covers the admin editor, SEO review, image changes and approved publishing scripts without requiring every writer to send an HTTP notification. Rolled-back writes also roll back the revision increment.

Scheduled articles are handled separately from edits: the version lookup finds the latest eligible `createdAt` through an indexed query. When a scheduled date arrives, the publication boundary changes even if no database row is edited. Every query that builds one cached page uses that same boundary.

The listing route explicitly uses dynamic rendering so a full-route cache cannot skip the revision check. The existing Next Data Cache still caches listing results. Cache hits perform one small SQL lookup, deduplicated within a React request. Cache misses perform one additional revision check after reading the cards and counts. A concurrent publication causes a bounded retry rather than persisting a mixed generation. During a staged migration, unavailable revision metadata causes fresh uncached listing reads rather than reuse of the old cache.

This prevents independent stale listing caches from surviving a committed publication. It does not freeze a reader's pagination session across a new publication that genuinely happens between their page requests.

## Migration and release

Shared migration: `20261222140000_blog_listing_revision`.

The exact migration is present in both the public-site and admin repositories because they share the same production schema. Apply it once, verify its checksum, and keep both repositories aligned. It creates:

- One revision table and singleton row.
- One publication lookup index on the existing blog table.
- Nine revision triggers, covering article, category and author inserts, updates and deletes.

Use the established database-owner migration connection. On MySQL with binary logging enabled, creating triggers may require database-owner privileges. Do not grant SUPER to the application user, disable binary logging, or change `log_bin_trust_function_creators` to get past migration errors. `CREATE TRIGGER` also needs MySQL's normal statement protocol; it cannot be sent as a Prisma prepared query. The Prisma migration engine or MySQL client can execute the supplied statements. Each trigger is a single statement, so the migration does not need client `DELIMITER` commands.

Release order, after the owner's approval:

1. Reconcile live deployments with their Git commits and preserve unrelated work.
2. Apply only the reviewed migration through the established migration workflow. Verify the singleton row, index definition, nine trigger definitions and migration checksum. MySQL DDL is not transactionally reversible; inspect any partial migration before retrying it.
3. Commit and push the intended code through Git and the hosting provider's Git integration. No direct Vercel deployment.
4. Verify the exact pushed commit, listing coverage, scheduled visibility and normal article access.

No new environment secret or refresh endpoint is required. No production schema changes or code deployment were made during local implementation.

## Operational notes

Normal application and approved script writes are covered automatically. Administrative operations that bypass row triggers, such as restoring a database or using `TRUNCATE`, require explicitly advancing the revision before reopening traffic. The singleton row must remain present. Editing publisher/category records increments the revision even when they have no public articles; this favours correctness over avoiding a rare harmless cache refresh.

If the code needs rollback, use Git. Leaving the additive revision table/index/triggers in place is compatible with the previous application. Never drop triggers while revised code is serving cached listings, because subsequent edits could otherwise retain an old cache identity.

## Local verification

`node scripts/test-blog-listing-revision-local.cjs` validates the isolated preview database host, port and schema, installs/verifies the local migration, creates disposable fixtures and cleans them up. It tests:

- Complete, unique pagination before and after publication.
- Direct SQL title/feature changes.
- Concurrent writes between count/card queries.
- Unpublish, delete and reschedule.
- Scheduled publication without a write.
- Transaction rollback.
- Author/category edits.
- Revision metadata failure and uncached fallback.
- The publication-boundary query plan and warm-cache query count.

`node scripts/test-blog-listing-http-local.cjs` uses the real Next.js Data Cache on a temporary localhost-only server at port 3042. It checks all 18 pages with 155 disposable articles, then 156 after direct publication, and checks title changes/unpublishing. The server is stopped and all fixtures are removed on exit. It must not be run against production.

The only persistent development server left running is the existing admin preview.
