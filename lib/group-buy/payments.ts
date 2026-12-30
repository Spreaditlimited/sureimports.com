import { prisma } from '@/lib/prisma';
import { settle, type Purchase, event } from './store';
import { GroupBuyError, validatePayment } from './policy';
export function localSimulationAllowed() {
  if (
    process.env.NODE_ENV === 'production' ||
    process.env.VERCEL === '1' ||
    process.env.GROUP_BUY_LOCAL_SIMULATION !== '1'
  )
    return false;
  try {
    const u = new URL(process.env.DATABASE_URL || '');
    return (
      ['127.0.0.1', 'localhost'].includes(u.hostname) &&
      u.pathname === '/sureimports_cms_preview'
    );
  } catch {
    return false;
  }
}
async function provider(path: string, body?: unknown) {
  if (process.env.NODE_ENV !== 'production')
    throw new GroupBuyError(
      'Live payments are disabled in local previews.',
      503,
    );
  const secret = process.env.NEXT_SECRET_PAYSTACK_SECRET_KEY;
  if (!secret)
    throw new GroupBuyError('Payment service is not configured.', 503);
  const response = await fetch('https://api.paystack.co/transaction/' + path, {
    method: body ? 'POST' : 'GET',
    headers: {
      authorization: `Bearer ${secret}`,
      'content-type': 'application/json',
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
    signal: AbortSignal.timeout(6000),
    cache: 'no-store',
  });
  const result = await response.json();
  if (!response.ok || result.status !== true)
    throw new GroupBuyError(
      'Payment confirmation is unavailable. Keep your reference and check again; do not pay twice.',
      503,
    );
  return result.data;
}
export async function initialize(
  reference: string,
  pidUser: string,
  origin: string,
) {
  const [p] = await prisma.$queryRaw<
    Purchase[]
  >`SELECT * FROM group_buy_purchases WHERE reference=${reference} AND pidUser=${pidUser}`;
  if (!p) throw new GroupBuyError('Purchase not found.', 404);
  if (p.paidAt) return { reference, status: p.status };
  if (p.status !== 'RESERVED' || new Date(p.expiresAt) <= new Date())
    throw new GroupBuyError(
      'This reservation expired. Check its payment status before starting another.',
    );
  if (p.authorizationUrl)
    return { reference, status: p.status, url: p.authorizationUrl };
  if (localSimulationAllowed())
    return { reference, status: p.status, simulation: true };
  if (process.env.NODE_ENV !== 'production')
    throw new GroupBuyError(
      'Live payments are disabled in this preview. Use the isolated demonstration.',
      503,
    );
  const claimed =
    await prisma.$executeRaw`UPDATE group_buy_purchases SET initializationStartedAt=NOW(3) WHERE id=${p.id} AND initializationStartedAt IS NULL`;
  if (!claimed)
    throw new GroupBuyError(
      'This checkout is being checked. Use Check payment before trying again.',
    );
  const user = await prisma.users.findUnique({
    where: { pidUser },
    select: { userEmail: true },
  });
  const result = await provider('initialize', {
    email: user?.userEmail,
    amount: Number(p.amountMinor),
    currency: 'NGN',
    reference,
    callback_url: `${origin}/dashboard/group-buy?reference=${encodeURIComponent(reference)}`,
    metadata: {
      service_name: 'GROUP_BUY',
      consumer_id: pidUser,
      campaign_id: p.campaignId,
    },
  });
  const url = new URL(result.authorization_url);
  if (
    url.protocol !== 'https:' ||
    url.hostname !== 'checkout.paystack.com' ||
    result.reference !== reference
  )
    throw new GroupBuyError('Unexpected payment checkout response.', 503);
  await prisma.$executeRaw`UPDATE group_buy_purchases SET authorizationUrl=${url.toString()},updatedAt=NOW(3) WHERE id=${p.id}`;
  return { reference, status: p.status, url: url.toString() };
}
export async function verify(reference: string, pidUser?: string) {
  const [p] = await prisma.$queryRaw<
    Purchase[]
  >`SELECT * FROM group_buy_purchases WHERE reference=${reference}`;
  if (!p || (pidUser && p.pidUser !== pidUser))
    throw new GroupBuyError('Purchase not found.', 404);
  if (p.paidAt) return p;
  await prisma.$executeRaw`UPDATE group_buy_purchases SET lastVerifiedAt=NOW(3) WHERE id=${p.id}`;
  const evidence = await provider('verify/' + encodeURIComponent(reference));
  if (evidence.status !== 'success') return p;
  validatePayment(p, evidence);
  return settle(reference, evidence);
}
export async function simulate(reference: string, pidUser: string) {
  if (!localSimulationAllowed())
    throw new GroupBuyError('Local payment simulation is not available.', 403);
  const [p] = await prisma.$queryRaw<
    Purchase[]
  >`SELECT * FROM group_buy_purchases WHERE reference=${reference} AND pidUser=${pidUser}`;
  if (!p) throw new GroupBuyError('Purchase not found.', 404);
  return settle(reference, {
    status: 'success',
    reference,
    currency: 'NGN',
    amount: Number(p.amountMinor),
    id: 'LOCAL_' + p.id,
    paid_at: new Date().toISOString(),
    metadata: {
      service_name: 'GROUP_BUY',
      consumer_id: pidUser,
      campaign_id: p.campaignId,
    },
  });
}
