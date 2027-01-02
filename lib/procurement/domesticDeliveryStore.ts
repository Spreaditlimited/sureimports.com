import type { Prisma } from '@prisma/client';
import {
  deliveryAmount,
  type DomesticDeliveryDocument,
} from './domesticDelivery';
type Reader = Pick<Prisma.TransactionClient, '$queryRaw'>;
type Writer = Pick<Prisma.TransactionClient, '$queryRaw' | '$executeRaw'>;
export async function readDomesticDelivery(
  db: Reader,
  pidOrder: string,
  lock = false,
): Promise<DomesticDeliveryDocument | null> {
  try {
    const rows = lock
      ? await db.$queryRaw<
          { data: string | DomesticDeliveryDocument }[]
        >`SELECT data FROM procurement_domestic_delivery WHERE pidOrder=${pidOrder} FOR UPDATE`
      : await db.$queryRaw<
          { data: string | DomesticDeliveryDocument }[]
        >`SELECT data FROM procurement_domestic_delivery WHERE pidOrder=${pidOrder}`;
    if (!rows[0]) return null;
    const document =
      typeof rows[0].data === 'string'
        ? JSON.parse(rows[0].data)
        : rows[0].data;
    if (
      document.version !== 2 ||
      !['CNY', 'USD'].includes(document.currency) ||
      !document.costs ||
      typeof document.costs !== 'object' ||
      Array.isArray(document.costs)
    )
      throw Error('Saved delivery charges are invalid.');
    return document;
  } catch (error) {
    // Additive rollout: unmigrated environments keep the historical calculation.
    const failure = error as { code?: string; meta?: { code?: string } };
    if (failure.code === 'P2010' && failure.meta?.code === '1146') return null;
    throw error;
  }
}
/** Call inside the same transaction as the product mutation; always lock the order first. */
export async function saveDomesticDelivery(
  db: Writer,
  pidOrder: string,
  currency: string,
  entries: Array<{ pidProduct: string; amount: unknown }>,
) {
  if (!['CNY', 'USD'].includes(currency))
    throw Error('Use the order currency for delivery charges.');
  const [order] = await db.$queryRaw<
    { status: string; currencyType: string }[]
  >`SELECT status,currencyType FROM orders WHERE pidOrder=${pidOrder} FOR UPDATE`;
  if (
    !order ||
    !['saved', 'on-hold'].includes(order.status) ||
    order.currencyType !== currency
  )
    throw Error(
      'This order changed. Refresh before saving its delivery charges.',
    );
  const existing = await readDomesticDelivery(db, pidOrder, true);
  if (existing && existing.currency !== currency)
    throw Error('Delivery charges must use the order currency.');
  const document: DomesticDeliveryDocument = existing || {
    version: 2,
    currency: currency as 'CNY' | 'USD',
    costs: {},
  };
  document.costs = Object.assign(Object.create(null), document.costs);
  for (const entry of entries) {
    const amount = deliveryAmount(entry.amount);
    if (amount === '') delete document.costs[entry.pidProduct];
    else document.costs[entry.pidProduct] = amount;
  }
  await db.$executeRaw`INSERT INTO procurement_domestic_delivery(pidOrder,data) VALUES(${pidOrder},${JSON.stringify(document)}) ON DUPLICATE KEY UPDATE data=VALUES(data),updatedAt=NOW(3)`;
  // Checkout snapshots already check the order timestamp for concurrent edits.
  await db.$executeRaw`UPDATE orders SET updatedAt=NOW(3) WHERE pidOrder=${pidOrder}`;
}
