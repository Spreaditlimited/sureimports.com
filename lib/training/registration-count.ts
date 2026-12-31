import 'server-only';
import { unstable_cache } from 'next/cache';
import { prisma } from '@/lib/prisma';
import { PROGRAMME } from './policy';

// Aggregate only: no registrant information leaves the server. Share one count
// across page visits instead of repeating the query for every ad click.
const readCount = unstable_cache(
  async () => {
    const [row] = await prisma.$queryRaw<Array<{ total: bigint }>>`
      SELECT COUNT(*) AS total FROM training_registrations
      WHERE programmeId=${PROGRAMME}
    `;
    return Number(row.total);
  },
  ['training-public-registration-count-v1', PROGRAMME],
  { revalidate: 60 },
);

export async function trainingRegistrationCount() {
  try {
    return await readCount();
  } catch {
    // A missing count must not interfere with registration or imply zero demand.
    return null;
  }
}
