import { cache } from 'react';
import { prisma } from '@/lib/prisma';
import { nextSaturday, PROGRAMME } from './policy';
import { programmeReady, type Programme } from './store';
export const trainingPromotionFor = cache(
  async (pidUser: string, email = '') => {
    const first = nextSaturday();
    try {
      const rows = await prisma.$queryRaw<
        Array<
          Programme & {
            registered: number;
            invitesEnabled: number;
            blockedAt: Date | null;
          }
        >
      >`
      SELECT p.*, COALESCE(i.enabled,0) invitesEnabled, EXISTS(SELECT 1 FROM training_registrations r
        WHERE r.programmeId=${PROGRAMME} AND (r.pidUser=${pidUser} OR r.email=${email.trim().toLowerCase()})) registered,
        s.startsAt blockedAt
      FROM training_programmes p LEFT JOIN training_invite_settings i ON i.programmeId=p.id LEFT JOIN training_sessions s ON s.startsAt>=${first} AND s.status<>'OPEN'
      WHERE p.id=${PROGRAMME} ORDER BY s.startsAt LIMIT 52`;
      const blocked = new Set(
        rows.filter((r) => r.blockedAt).map((r) => r.blockedAt!.toISOString()),
      );
      const start = new Date(first);
      for (let i = 0; i < 52; i++) {
        if (!blocked.has(start.toISOString()))
          return {
            registered: !!rows[0]?.registered,
            invitesEnabled: !!rows[0]?.invitesEnabled,
            open: programmeReady(rows[0]),
            start,
          };
        start.setUTCDate(start.getUTCDate() + 7);
      }
    } catch {
      /* The overview must remain usable if training is unavailable. */
    }
    return {
      registered: false,
      invitesEnabled: false,
      open: false,
      start: first,
    };
  },
);
export type TrainingPromotionState = Awaited<
  ReturnType<typeof trainingPromotionFor>
>;
