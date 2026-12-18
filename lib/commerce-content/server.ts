import 'server-only';
import { cache } from 'react';
import { cookies } from 'next/headers';
import { prisma } from '@/lib/prisma';
import registry from './defaults.json';
import { listingDefinition } from './listing';
import {
  validateContent,
  type ContentDocument,
  type ContentValue,
} from './policy';
import { readCommercePreview } from './preview';

export const commerceDefaults = registry as ContentDocument[];
export const commercePreview = cache(async () =>
  readCommercePreview(
    (await cookies()).get('commerce_preview')?.value,
    process.env.COMMERCE_CONTENT_PREVIEW_SECRET,
  ),
);
const published = cache(async () => {
  try {
    return await prisma.$queryRaw<
      Array<{ documentKey: string; published: unknown }>
    >`SELECT c.documentKey,c.published FROM commerce_content_documents c LEFT JOIN store s ON c.documentKey=CONCAT('listing.retail.',s.pidProduct) LEFT JOIN vehicle_models v ON c.documentKey=CONCAT('listing.vehicle.',v.slug) WHERE c.published IS NOT NULL AND (c.documentKey NOT LIKE 'listing.%' OR s.productVisibility=TRUE OR v.published=TRUE)`;
  } catch (error) {
    // Pre-migration local builds retain the existing shop. A read failure never
    // exposes drafts or replaces a known published record with a draft.
    console.error(
      'Commerce content unavailable; using bundled content',
      (error as { code?: string }).code || 'READ_FAILED',
    );
    return [];
  }
});
function parse(value: unknown) {
  return typeof value === 'string' ? JSON.parse(value) : value;
}
export const commerceDocuments = cache(async (area: 'shop' | 'cars') => {
  const rows = await published();
  const map = new Map(rows.map((r) => [r.documentKey, r.published]));
  const preview = await commercePreview();
  if (preview) {
    const [row] = await prisma.$queryRaw<
      Array<{ draft: unknown }>
    >`SELECT draft FROM commerce_content_documents WHERE documentKey=${preview.key} AND revision=${preview.revision}`;
    if (row) map.set(preview.key, row.draft);
  }
  return Object.fromEntries(
    [
      ...commerceDefaults,
      ...[...map.keys()].flatMap((key) => {
        const doc = listingDefinition(key);
        return doc ? [doc] : [];
      }),
    ]
      .filter((d) => d.area === area)
      .map((d) => {
        let data = d.data;
        if (map.has(d.key))
          try {
            data = validateContent(
              parse(map.get(d.key)) as ContentValue,
              d.data,
              d.key,
            );
          } catch {
            console.error('Invalid published commerce document', d.key);
          }
        return [d.key, data];
      }),
  );
});
export async function commerceData<T>(key: string, fallback: T): Promise<T> {
  const doc =
    commerceDefaults.find((d) => d.key === key) ?? listingDefinition(key);
  if (!doc) return fallback;
  return ((await commerceDocuments(doc.area))[key] as T) ?? fallback;
}
