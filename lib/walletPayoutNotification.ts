import { prisma } from '@/lib/prisma';
import xMail from '@/lib/email/xMail3';
import { payoutNetMinor, payoutServiceCharge } from './walletPayouts';
export async function notifyWalletPayout(pidPayout: string) {
  const row = await prisma.payoutrequest.findUnique({ where: { pidPayout } });
  if (!row?.pidUser || row.status !== 'Paid') return;
  const user = await prisma.users.findUnique({ where: { pidUser: row.pidUser } });
  if (!user?.userEmail) return;
  await xMail({ xEmail: user.userEmail, xTitle: 'Your wallet payout is complete', xBodyTitle: 'Payout confirmed', xBody: `Paystack has confirmed your payout. Wallet debit: NGN ${row.amount!.toFixed(2)}. Service charge: NGN ${payoutServiceCharge(row.amount!).toFixed(2)}. Bank payout: NGN ${(payoutNetMinor(row.amount!) / 100).toFixed(2)}. Request: ${pidPayout}.` });
}
