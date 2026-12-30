import 'server-only';
import { unstable_cache } from 'next/cache';
import { cache } from 'react';
import { prisma } from '@/lib/prisma';
import { normalizeProcurementMinimumOrderNgn } from '@/lib/procurement/minimumOrder';
import { resolveFaqFinancialSettings } from './settings';
import { publicFaqDocument, validateFaqDocument } from './policy';
const snapshot = unstable_cache(
  async () => {
    const rows = await prisma.$queryRaw<
      Array<{ publishedJson: string | null; publishedAt: Date | null }>
    >`SELECT publishedJson,publishedAt FROM website_faq_content WHERE id=1`;
    if (!rows[0]?.publishedJson) return null;
    return {
      document: publicFaqDocument(
        validateFaqDocument(JSON.parse(rows[0].publishedJson)),
      ),
      publishedAt: rows[0].publishedAt,
    };
  },
  ['website-faq-public-v4'],
  { revalidate: 60, tags: ['website-faqs'] },
);
export const getPublicFaqs = cache(async () => {
  const published = await snapshot();
  if (!published) return null;
  // Read outside the content cache: changing the admin setting must not leave
  // an old minimum or purchasing fee in the public answers or structured data.
  const financial = await prisma.exchange_rate.findUnique({
    where: { id: 1 },
    select: {
      procurementMinimumOrderNgn: true,
      service_charge: true,
      exNairaToYuan: true,
    },
  });
  return {
    ...published,
    financial,
    document: resolveFaqFinancialSettings(
      published.document,
      normalizeProcurementMinimumOrderNgn(
        financial?.procurementMinimumOrderNgn,
      ),
      financial?.service_charge,
      financial?.exNairaToYuan,
    ),
  };
});
