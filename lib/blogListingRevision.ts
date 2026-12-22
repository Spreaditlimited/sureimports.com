import type { PrismaClient } from '@prisma/client';

export type BlogListingRevision = {
  key: string;
  publishedThrough: string;
};

export class BlogListingChanged extends Error {
  constructor() {
    super('The blog changed while its listing was being read.');
    this.name = 'BlogListingChanged';
  }
}

/** Uncached: one indexed lookup ties every listing page to the same publication revision. */
export async function readBlogListingRevision(
  db: Pick<PrismaClient, '$queryRaw'>,
  now = new Date(),
): Promise<BlogListingRevision> {
  const [row] = await db.$queryRaw<
    Array<{ revision: bigint; publishedThrough: Date | null }>
  >`
    SELECT r.revision, (
      SELECT b.createdAt FROM blog b
      WHERE b.blogPublished=1 AND b.xStaus='active' AND b.createdAt<=${now}
      ORDER BY b.createdAt DESC,b.id DESC LIMIT 1
    ) publishedThrough
    FROM blog_listing_revision r WHERE r.id=1`;
  if (!row) throw new Error('The blog listing revision is not installed.');
  const boundary = row.publishedThrough?.toISOString();
  return {
    key: `${row.revision}:${boundary || 'undated'}`,
    publishedThrough: boundary || '1970-01-01T00:00:00.000Z',
  };
}
