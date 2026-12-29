import { createHash, randomBytes } from 'node:crypto';
import { type Prisma, type PrismaClient } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { PROGRAMME } from './policy';
import { programme } from './store';
import { emailIdentity, publicName } from './invitation-policy';
import { publicUrl } from './tokens';
type Db = Prisma.TransactionClient;
export async function invitationsEnabled(db: Db = prisma) {
  const [row] = await db.$queryRaw<
    Array<{ enabled: number }>
  >`SELECT enabled FROM training_invite_settings WHERE programmeId=${PROGRAMME}`;
  return Boolean(row?.enabled);
}
type ProfileRow = {
  code: string;
  publicRecognition: number;
  publicName: string;
  fullName: string;
  hidden: number;
};
export async function invitationProfile(id: string, db: Db = prisma) {
  const read = () =>
    db.$queryRaw<
      ProfileRow[]
    >`SELECT p.*,r.fullName FROM training_invite_profiles p JOIN training_registrations r ON r.id=p.registrationId WHERE p.registrationId=${id}`;
  let [row] = await read();
  if (!row) {
    const [registration] = await db.$queryRaw<
      Array<{ fullName: string }>
    >`SELECT fullName FROM training_registrations WHERE id=${id}`;
    if (!registration) throw Error('Registration not found.');
    await db.$executeRaw`INSERT IGNORE INTO training_invite_profiles(registrationId,code,publicName) VALUES(${id},${randomBytes(12).toString('hex')},${publicName(registration.fullName)})`;
    [row] = await read();
  }
  return { ...row, url: publicUrl(`/register/invite/${row.code}`) };
}
export async function attachInvitation(
  id: string,
  code: string | undefined,
  db: Db,
) {
  if (!code || !(await invitationsEnabled(db))) return;
  const [owner] = await db.$queryRaw<
    Array<{
      registrationId: string;
      pidUser: string;
      email: string;
      whatsapp: string;
    }>
  >`SELECT p.registrationId,r.pidUser,r.email,r.whatsapp FROM training_invite_profiles p JOIN training_registrations r ON r.id=p.registrationId JOIN users u ON u.pidUser=r.pidUser WHERE p.code=${code} AND p.hidden=FALSE AND r.status<>'CANCELLED' AND u.userStatus='AL1'`;
  const [row] = await db.$queryRaw<
    Array<{ pidUser: string; email: string; whatsapp: string }>
  >`SELECT pidUser,email,whatsapp FROM training_registrations WHERE id=${id}`;
  if (
    !owner ||
    !row ||
    owner.pidUser === row.pidUser ||
    emailIdentity(owner.email) === emailIdentity(row.email) ||
    owner.whatsapp === row.whatsapp
  )
    return;
  const key = createHash('sha256')
    .update(emailIdentity(row.email))
    .digest('hex');
  const duplicates = await db.$queryRaw<
    Array<{ id: string }>
  >`SELECT id FROM training_registrations WHERE programmeId=${PROGRAMME} AND id<>${id} AND (whatsapp=${row.whatsapp} OR emailIdentityKey=${key}) LIMIT 1`;
  const duplicate = duplicates.length > 0;
  await db.$executeRaw`INSERT IGNORE INTO training_referrals(referredId,referrerId,status,reason) VALUES(${id},${owner.registrationId},${duplicate ? 'REVIEW' : 'PENDING'},${duplicate ? 'Shared phone number or email alias; confirm this is a different person.' : null})`;
}
export async function confirmedCount(id: string, db: Db = prisma) {
  const [row] = await db.$queryRaw<
    Array<{ total: bigint }>
  >`SELECT COUNT(*) AS total FROM training_referrals f JOIN training_registrations r ON r.id=f.referredId JOIN training_sessions s ON s.startsAt=r.startsAt JOIN users u ON u.pidUser=r.pidUser WHERE f.referrerId=${id} AND f.status='CONFIRMED' AND r.confirmedAt IS NOT NULL AND r.status<>'CANCELLED' AND s.status='OPEN' AND u.userStatus='AL1'`;
  return Number(row.total);
}
export async function syncReward(id: string, db: Db) {
  const eligible = (await confirmedCount(id, db)) >= 10;
  if (eligible) {
    const [owner] = await db.$queryRaw<
      Array<{ pidUser: string }>
    >`SELECT pidUser FROM training_registrations WHERE id=${id}`;
    const paid = owner
      ? await db.payments.findFirst({
          where: {
            pidUser: owner.pidUser,
            serviceName: 'PROCUREMENT',
            paymentStatus: 'PAID',
            amount: { gt: 0 },
          },
        })
      : null;
    if (paid) {
      await db.$executeRaw`UPDATE training_rewards SET status='INELIGIBLE' WHERE registrationId=${id} AND pidOrder IS NULL AND status IN ('AVAILABLE','PAUSED')`;
      // Still show why an inviter with an earlier purchase cannot claim the first-order offer.
      await db.$executeRaw`INSERT IGNORE INTO training_rewards(registrationId,pidUser,code,status) SELECT id,pidUser,${'WELCOME-' + randomBytes(8).toString('hex').toUpperCase()},'INELIGIBLE' FROM training_registrations WHERE id=${id}`;
      return;
    }

    await db.$executeRaw`INSERT IGNORE INTO training_rewards(registrationId,pidUser,code) SELECT id,pidUser,${'WELCOME-' + randomBytes(8).toString('hex').toUpperCase()} FROM training_registrations WHERE id=${id}`;
    await db.$executeRaw`UPDATE training_rewards SET status='AVAILABLE' WHERE registrationId=${id} AND status='PAUSED' AND pidOrder IS NULL`;
  } else {
    // Preserve paid / reserved commitments; only unclaimed rewards can be paused.
    await db.$executeRaw`UPDATE training_rewards SET status='PAUSED' WHERE registrationId=${id} AND status='AVAILABLE' AND pidOrder IS NULL`;
  }
}
export async function confirmTrainingEmail(
  id: string,
  db: PrismaClient = prisma,
) {
  return db.$transaction(async (tx) => {
    await programme(tx, true);
    const [row] = await tx.$queryRaw<
      Array<{ startsAt: Date; status: string }>
    >`SELECT startsAt,status FROM training_registrations WHERE id=${id}`;
    if (
      !row ||
      row.status === 'CANCELLED' ||
      Date.now() > row.startsAt.getTime() + 7 * 86400000
    )
      throw Error('This confirmation link has expired.');
    await tx.$executeRaw`UPDATE training_registrations SET confirmedAt=COALESCE(confirmedAt,NOW(3)),updatedAt=NOW(3) WHERE id=${id}`;
    await tx.$executeRaw`UPDATE training_referrals SET status='CONFIRMED',confirmedAt=COALESCE(confirmedAt,NOW(3)) WHERE referredId=${id} AND status='PENDING'`;
    const [ref] = await tx.$queryRaw<
      Array<{ referrerId: string }>
    >`SELECT referrerId FROM training_referrals WHERE referredId=${id}`;
    if (ref) await syncReward(ref.referrerId, tx);
  });
}
export async function invitationStats(id: string) {
  const [profile, totals, rewards, enabled] = await Promise.all([
    invitationProfile(id),
    prisma.$queryRaw<
      Array<{ confirmed: bigint; pending: bigint; review: bigint }>
    >`SELECT COALESCE(SUM(f.status='CONFIRMED' AND r.confirmedAt IS NOT NULL AND r.status<>'CANCELLED' AND s.status='OPEN' AND u.userStatus='AL1'),0) AS confirmed,COALESCE(SUM(f.status='PENDING'),0) AS pending,COALESCE(SUM(f.status='REVIEW'),0) AS review FROM training_referrals f JOIN training_registrations r ON r.id=f.referredId JOIN training_sessions s ON s.startsAt=r.startsAt JOIN users u ON u.pidUser=r.pidUser WHERE f.referrerId=${id}`,
    prisma.$queryRaw<
      Array<{ code: string; status: string; pidOrder: string | null }>
    >`SELECT code,status,pidOrder FROM training_rewards WHERE registrationId=${id}`,
    invitationsEnabled(),
  ]);
  const confirmed = Number(totals[0].confirmed);
  let reward = rewards[0] || null;
  // Review decisions can alter eligibility. Only reconcile on a state transition;
  // ordinary page views do four indexed reads and never lock registration intake.
  if (
    (confirmed >= 10 && (!reward || reward.status === 'PAUSED')) ||
    (confirmed < 10 && reward?.status === 'AVAILABLE')
  ) {
    await prisma.$transaction(async (tx) => {
      await programme(tx, true);
      await syncReward(id, tx);
    });
    [reward] = await prisma.$queryRaw<
      typeof rewards
    >`SELECT code,status,pidOrder FROM training_rewards WHERE registrationId=${id}`;
  }
  return {
    profile,
    confirmed,
    pending: Number(totals[0].pending),
    review: Number(totals[0].review),
    reward,
    enabled,
  };
}
