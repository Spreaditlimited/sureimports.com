import { Prisma } from '@prisma/client';
import { unstable_cache } from 'next/cache';
import { prisma } from '@/lib/prisma';
import { nextOpenSession } from './store';
import { invitationsEnabled } from './invitations';
export const trainingLeaderboard = unstable_cache(
  async () => {
    if (!(await invitationsEnabled())) return null;
    const startsAt = await nextOpenSession();
    const rows = await prisma.$queryRaw<
      Array<{ registrationId: string; publicName: string; total: bigint }>
    >`SELECT p.registrationId,p.publicName,COUNT(*) AS total FROM training_referrals f JOIN training_registrations r ON r.id=f.referredId JOIN training_sessions s ON s.startsAt=r.startsAt JOIN users u ON u.pidUser=r.pidUser JOIN training_invite_profiles p ON p.registrationId=f.referrerId JOIN training_registrations owner ON owner.id=p.registrationId JOIN users ou ON ou.pidUser=owner.pidUser WHERE f.status='CONFIRMED' AND r.confirmedAt IS NOT NULL AND r.startsAt=${startsAt} AND r.status<>'CANCELLED' AND s.status='OPEN' AND u.userStatus='AL1' AND p.publicRecognition=TRUE AND p.hidden=FALSE AND owner.status<>'CANCELLED' AND ou.userStatus='AL1' GROUP BY p.registrationId,p.publicName ORDER BY total DESC,p.createdAt ASC LIMIT 5`;
    // Batch lifetime totals for these five profiles only; never one query per person.
    const lifetime = rows.length
      ? await prisma.$queryRaw<Array<{ referrerId: string; total: bigint }>>(
          Prisma.sql`SELECT f.referrerId,COUNT(*) AS total FROM training_referrals f JOIN training_registrations r ON r.id=f.referredId JOIN training_sessions s ON s.startsAt=r.startsAt JOIN users u ON u.pidUser=r.pidUser WHERE f.referrerId IN (${Prisma.join(rows.map((row) => row.registrationId))}) AND f.status='CONFIRMED' AND r.confirmedAt IS NOT NULL AND r.status<>'CANCELLED' AND s.status='OPEN' AND u.userStatus='AL1' GROUP BY f.referrerId`,
        )
      : [];
    const lifetimeTotals = new Map(
      lifetime.map((row) => [row.referrerId, Number(row.total)]),
    );
    let previous = -1,
      rank = 0;
    return {
      startsAt: startsAt.toISOString(),
      rows: rows.map((row, index) => {
        const total = Number(row.total);
        if (total !== previous) rank = index + 1;
        previous = total;
        return {
          name: row.publicName,
          total,
          rank,
          lifetimeTotal: lifetimeTotals.get(row.registrationId) || total,
        };
      }),
    };
  },
  ['training-invitations-weekly-v2'],
  { revalidate: 60 },
);
