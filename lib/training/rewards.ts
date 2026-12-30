import { TRAINING_REWARD_FEE } from '@/lib/procurement/feePolicy';
import { type Prisma, type PrismaClient } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { confirmedCount, invitationsEnabled } from './invitations';
type Db = Prisma.TransactionClient;
// Bind once to a saved first order. A failed checkout leaves the reward on that
// same order; it never makes it available to a second concurrent order.
export async function applyTrainingReward(
  pidUser: string,
  pidOrder: string,
  code: string,
  db: PrismaClient = prisma,
) {
  if (!/^WELCOME-[A-F0-9]{16}$/.test(code))
    throw Error('Check your personal invitation reward code.');
  return db.$transaction(
    async (tx) => {
      await tx.$queryRaw`SELECT pidOrder FROM orders WHERE pidOrder=${pidOrder} FOR UPDATE`;
      const [account] = await tx.$queryRaw<
        Array<{ userStatus: string }>
      >`SELECT userStatus FROM users WHERE pidUser=${pidUser} FOR UPDATE`;
      if (account?.userStatus !== 'AL1')
        throw Error(
          'This account is not available for a reward. Please contact our team.',
        );
      const order = await tx.orders.findUnique({ where: { pidOrder } });
      if (
        !order ||
        order.pidUser !== pidUser ||
        order.status !== 'saved' ||
        ['PARTNER_API', 'PARTNER_PROCUREMENT'].includes(order.orderType || '')
      )
        throw Error(
          'Apply your code to your own saved Buy from Chinese Websites order before paying.',
        );
      const [reward] = await tx.$queryRaw<
        Array<{
          registrationId: string;
          status: string;
          pidOrder: string | null;
        }>
      >`SELECT registrationId,status,pidOrder FROM training_rewards WHERE pidUser=${pidUser} AND code=${code} FOR UPDATE`;
      if (!reward) throw Error('This code is not available for your account.');
      if (reward.pidOrder === pidOrder && reward.status === 'RESERVED') return;
      if (reward.status !== 'AVAILABLE' || reward.pidOrder)
        throw Error('Your code has already been attached to an order.');
      if (
        !(await invitationsEnabled(tx)) ||
        (await confirmedCount(reward.registrationId, tx)) < 10
      )
        throw Error('Your invitation reward is not available yet.');
      const paid = await tx.payments.findFirst({
        where: {
          pidUser,
          serviceName: 'PROCUREMENT',
          paymentStatus: 'PAID',
          amount: { gt: 0 },
        },
      });
      if (paid)
        throw Error(
          'This reward is for your first Buy from Chinese Websites order. A previous order has already been paid.',
        );
      const checkouts = await tx.$queryRaw<
        Array<{ reference: string }>
      >`SELECT reference FROM procurement_paystack_checkouts WHERE pidUser=${pidUser} AND status IN ('PENDING','REVIEW') LIMIT 1`;
      const paypal = await tx.$queryRaw<
        Array<{ id: string }>
      >`SELECT id FROM paypal_procurement_checkouts WHERE pidUser=${pidUser} AND status IN ('PENDING','REVIEW') LIMIT 1`;
      if (checkouts.length || paypal.length)
        throw Error(
          'Finish checking your existing payment before applying a reward code.',
        );
      await tx.$executeRaw`UPDATE training_rewards SET pidOrder=${pidOrder},status='RESERVED',appliedAt=NOW(3) WHERE registrationId=${reward.registrationId} AND status='AVAILABLE'`;
      await tx.orders.update({
        where: { pidOrder },
        data: {
          serviceCharge: String(TRAINING_REWARD_FEE),
          updatedAt: new Date(),
        },
      });
    },
    { timeout: 15000 },
  );
}
export { consumeTrainingReward } from '@/lib/procurement/trainingReward';
