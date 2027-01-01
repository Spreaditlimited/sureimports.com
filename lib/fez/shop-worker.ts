import { assertLegacyWarehouseGate } from '../warehouse/legacy-gates';
import { WarehouseError } from '../warehouse/policy';
import type { PrismaClient } from '@prisma/client';
import { isDeepStrictEqual } from 'node:util';
import { randomUUID } from 'node:crypto';
import { createFezClient, FezApiError, type FezClient } from './client';
import { fezAccountKey } from './config';
import { fezShipmentStatus } from './protocol';
import { assertPhoneImeis } from '../shop/devices';
import { DeviceError } from '../shop/device-policy';
import { queueDeliveryNotice } from './delivery-notifications';
import { deliveryNoticeStatus } from './delivery-email-template';
import {
  shopShipmentPayload,
  shopBookingEnabled,
  type ShopParcel,
  ShopDeliveryError,
} from './shop-policy';
import {
  deliveryReady,
  deliveryOrder,
  deliveryEvent,
  type DeliveryDb,
  type ShopFezJob,
} from './shop-store';
const decode = <T>(v: T | string): T =>
  typeof v === 'string' ? JSON.parse(v) : v;
async function completeDeliveredOrder(tx: DeliveryDb, j: ShopFezJob) {
  const order = await deliveryOrder(tx, j.orderId, true).catch(async (e) => {
    if (!(e instanceof ShopDeliveryError)) throw e;
    if (j.lastError !== 'FEZ_DELIVERED_ORDER_REVIEW_REQUIRED')
      await deliveryEvent(
        tx,
        j.id,
        'fez-shop-worker',
        'DELIVERY_REVIEW',
        'Fez confirmed delivery, but the linked order could not be verified. Review the order before completing it.',
      );
    return null;
  });
  if (!order) return 'FEZ_DELIVERED_ORDER_REVIEW_REQUIRED';
  if (order.kind === 'GENERAL' && order.source) {
    const s = order.source;
    if (s.completed) return null;
    if (!s.ready || order.hash !== j.orderHash) {
      if (j.lastError !== 'FEZ_DELIVERED_ORDER_REVIEW_REQUIRED')
        await deliveryEvent(
          tx,
          j.id,
          'fez-shop-worker',
          'DELIVERY_REVIEW',
          'Fez confirmed delivery, but the linked order changed or needs review. Its order status was not changed.',
        );
      return 'FEZ_DELIVERED_ORDER_REVIEW_REQUIRED';
    }
    try {
      await assertLegacyWarehouseGate(tx, s.type, s.id, 'COMPLETE', true);
    } catch (error) {
      if (!(error instanceof WarehouseError)) throw error;
      if (j.lastError !== 'FEZ_DELIVERED_ORDER_REVIEW_REQUIRED')
        await deliveryEvent(
          tx,
          j.id,
          'fez-shop-worker',
          'DELIVERY_REVIEW',
          'Fez confirmed this delivery. The whole order remains open because its warehouse receipts, balances or other consignments need review.',
        );
      return 'FEZ_DELIVERED_ORDER_REVIEW_REQUIRED';
    }
    const after =
        s.type === 'SHIPPING_ONLY' ? 'product-delivered' : 'completed',
      activityId = 'ACT_' + randomUUID(),
      details = JSON.stringify({
        orderId: s.id,
        sourceType: s.type,
        beforeStatus: s.status,
        afterStatus: after,
        trackingNumber: j.trackingId,
        deliveryReference: j.reference,
      });
    await tx.$executeRaw`INSERT INTO admin_activity_requests(id,actorId,actorName,actorEmail,module,action,route,method,targetId,details) VALUES(${activityId},'system:fez','Fez delivery automation','',${s.type === 'SHIPPING_ONLY' ? 'shipping' : 'procurement'},'Confirm linked order delivery from Fez','/api/cron/shop-deliveries','SYSTEM',${s.id},${details})`;
    const changed =
      s.type === 'SHIPPING_ONLY'
        ? await tx.$executeRaw`UPDATE shipping_only SET status='product-delivered',updatedAt=NOW(3) WHERE pidShippingOnly=${s.id} AND status=${s.status}`
        : await tx.$executeRaw`UPDATE orders SET status='completed',updatedAt=NOW(3) WHERE pidOrder=${s.id} AND status=${s.status}`;
    if (changed !== 1) throw new FezApiError('FEZ_ORDER_UPDATE_CONFLICT');
    await tx.$executeRaw`INSERT INTO admin_activity_results(requestId,outcome,httpStatus,details) VALUES(${activityId},'SUCCEEDED',200,${details})`;
    await deliveryEvent(
      tx,
      j.id,
      'fez-shop-worker',
      'ORDER_DELIVERED',
      'Fez confirmed delivery. The linked ' +
        (s.type === 'SHIPPING_ONLY'
          ? 'shipping request'
          : 'procurement order') +
        ' was marked completed. International tracking and customer payments were not changed.',
    );
    return null;
  }
  if (
    order.kind === 'GENERAL' ||
    order.items.every((i) => i.status === 'COMPLETED')
  )
    return null;
  try {
    if (
      order.hash !== j.orderHash ||
      order.items.some((i) => i.status !== 'DELIVERED')
    )
      throw new ShopDeliveryError('Order changed after booking.');
    await assertPhoneImeis(tx, order.orderId);
  } catch (e) {
    if (!(e instanceof ShopDeliveryError || e instanceof DeviceError)) throw e;
    if (j.lastError !== 'FEZ_DELIVERED_ORDER_REVIEW_REQUIRED')
      await deliveryEvent(
        tx,
        j.id,
        'fez-shop-worker',
        'DELIVERY_REVIEW',
        'Fez confirmed delivery, but the order or device records changed. Review the linked store order before marking it Delivered.',
      );
    return 'FEZ_DELIVERED_ORDER_REVIEW_REQUIRED';
  }
  const activityId = 'ACT_' + randomUUID();
  const details = JSON.stringify({
    orderId: order.orderId,
    beforeStatus: 'DELIVERED',
    afterStatus: 'COMPLETED',
    trackingNumber: j.trackingId,
    itemsUpdated: order.items.length,
  });
  await tx.$executeRaw`INSERT INTO admin_activity_requests(id,actorId,actorName,actorEmail,module,action,route,method,targetId,details) VALUES(${activityId},'system:fez','Fez delivery automation','','shop','Mark store order Delivered from Fez','/api/cron/shop-deliveries','SYSTEM',${order.orderId},${details})`;
  const changed =
    await tx.$executeRaw`UPDATE store_sales SET status='COMPLETED',updatedAt=NOW(3) WHERE (ext1=${order.orderId} OR pidStore=${order.orderId}) AND status='DELIVERED'`;
  if (changed !== order.items.length)
    throw new FezApiError('FEZ_ORDER_UPDATE_CONFLICT');
  await tx.$executeRaw`INSERT INTO admin_activity_results(requestId,outcome,httpStatus,details) VALUES(${activityId},'SUCCEEDED',200,${details})`;
  await deliveryEvent(
    tx,
    j.id,
    'fez-shop-worker',
    'ORDER_DELIVERED',
    'Fez confirmed delivery. All linked store items changed from Arrived to Delivered. Customer payments were not changed.',
  );
  return null;
}
async function booked(tx: DeliveryDb, j: ShopFezJob, id: string) {
  const [existing] = await tx.$queryRaw<
    ShopFezJob[]
  >`SELECT * FROM shop_fez_jobs WHERE id=${j.id} FOR UPDATE`;
  if (existing.status === 'BOOKED') return;
  const [conflict] = await tx.$queryRaw<
    any[]
  >`SELECT id FROM shop_fez_jobs WHERE trackingId=${id} AND id<>${j.id}`;
  if (conflict) throw new FezApiError('FEZ_TRACKING_CONFLICT', true);
  await tx.$executeRaw`UPDATE shop_fez_jobs SET status='BOOKED',trackingId=${id},providerStatus='Pending Pick-Up',leaseUntil=NULL,lastError=NULL,lastCheckedAt=NOW(3),availableAt=DATE_ADD(NOW(3),INTERVAL 10 MINUTE),updatedAt=NOW(3) WHERE id=${j.id}`;
  await deliveryEvent(
    tx,
    j.id,
    'fez-shop-worker',
    'BOOKED',
    'Fez booking confirmed. Tracking reference: ' +
      id +
      '. Order status has not been changed.',
  );
  await queueDeliveryNotice(
    tx,
    { ...j, trackingId: id },
    'BOOKED',
    'BOOKED',
    'SCHEDULED',
  );
}
async function tracked(tx: DeliveryDb, j: ShopFezJob, raw: string) {
  if (!raw) return;
  const [current] = await tx.$queryRaw<
    ShopFezJob[]
  >`SELECT * FROM shop_fez_jobs WHERE id=${j.id} FOR UPDATE`;
  j = current;
  const next = fezShipmentStatus(raw),
    prior = fezShipmentStatus(j.providerStatus || '');
  const noticeNext = deliveryNoticeStatus(raw),
    noticePrior = deliveryNoticeStatus(j.providerStatus || '');
  const ranks: Record<string, number> = {
    SCHEDULED: 1,
    COLLECTED: 2,
    IN_TRANSIT: 3,
    OUT_FOR_DELIVERY: 4,
    DELIVERED: 5,
  };
  if (
    (prior === 'DELIVERED' && next !== 'DELIVERED') ||
    (noticeNext &&
      ranks[noticeNext] &&
      ranks[noticePrior || ''] &&
      ranks[noticeNext] < ranks[noticePrior!])
  ) {
    await tx.$executeRaw`UPDATE shop_fez_jobs SET lastCheckedAt=NOW(3),availableAt=DATE_ADD(NOW(3),INTERVAL 10 MINUTE) WHERE id=${j.id}`;
    return;
  }
  const review =
    next === 'DELIVERED' ? await completeDeliveredOrder(tx, j) : null;
  await tx.$executeRaw`UPDATE shop_fez_jobs SET providerStatus=${raw.slice(0, 80)},lastError=${review || (next ? null : 'FEZ_UNKNOWN_STATUS')},lastCheckedAt=NOW(3),availableAt=DATE_ADD(NOW(3),INTERVAL 10 MINUTE),updatedAt=NOW(3) WHERE id=${j.id}`;
  if (raw !== j.providerStatus) {
    const eventId = await deliveryEvent(
      tx,
      j.id,
      'fez-shop-worker',
      'TRACKING',
      'Fez reported: ' +
        raw.slice(0, 80) +
        (next === 'DELIVERED'
          ? '. Delivery confirmation received.'
          : '. Awaiting confirmed delivery.'),
    );
    if (noticeNext && noticeNext !== noticePrior)
      await queueDeliveryNotice(
        tx,
        j,
        'STATUS:' + eventId,
        'STATUS',
        noticeNext,
      );
  }
}
export async function processShopFezJobs(
  db: PrismaClient,
  options: {
    source?: NodeJS.ProcessEnv;
    client?: FezClient;
    jobId?: string;
  } = {},
) {
  const source = options.source || process.env;
  if (source.FEZ_DELIVERIES_ENABLED !== '1') return { disabled: true };
  const token = randomUUID(),
    acquired =
      await db.$executeRaw`UPDATE shop_fez_control SET leaseToken=${token},leaseUntil=DATE_ADD(NOW(3),INTERVAL 45 SECOND) WHERE id=1 AND (leaseUntil IS NULL OR leaseUntil<NOW(3))`;
  if (acquired !== 1) return { deferred: true };
  try {
    await db.$executeRaw`UPDATE shop_fez_jobs SET status='UNCERTAIN',lastError='FEZ_BOOKING_CHECK_REQUIRED',leaseUntil=NULL,availableAt=NOW(3) WHERE status='BOOKING' AND leaseUntil<NOW(3)`;
    await db.$executeRaw`UPDATE shop_fez_jobs SET status=IF(attempts>=3,'FAILED','QUOTE_QUEUED'),leaseUntil=NULL WHERE status='QUOTING' AND leaseUntil<NOW(3)`;
    const jobs = options.jobId
      ? await db.$queryRaw<
          ShopFezJob[]
        >`SELECT * FROM shop_fez_jobs WHERE id=${options.jobId} AND status IN ('QUOTE_QUEUED','BOOK_QUEUED','UNCERTAIN','BOOKED') AND availableAt<=NOW(3) LIMIT 1`
      : await db.$queryRaw<
          ShopFezJob[]
        >`SELECT * FROM shop_fez_jobs WHERE status IN ('QUOTE_QUEUED','BOOK_QUEUED','UNCERTAIN','BOOKED') AND availableAt<=NOW(3) AND (status<>'BOOKED' OR COALESCE(providerStatus,'') NOT IN ('Delivered','Cancelled','Returned')) ORDER BY FIELD(status,'BOOK_QUEUED','QUOTE_QUEUED','UNCERTAIN','BOOKED'),availableAt LIMIT 1`;
    let processed = 0;
    for (const j of jobs) {
      let attempted = !!j.attemptedAt;
      try {
        const deadline = Date.now() + 25000,
          client = options.client || createFezClient(source, fetch, 'shop');
        const parcel = decode<ShopParcel>(j.input);
        const payload = shopShipmentPayload(parcel, j.reference);
        if (
          j.status !== 'QUOTE_QUEUED' &&
          j.accountKey !== fezAccountKey(source)
        )
          throw new FezApiError('FEZ_ACCOUNT_CHANGED_REVIEW_REQUIRED');
        if (j.status === 'QUOTE_QUEUED') {
          const claimed =
            await db.$executeRaw`UPDATE shop_fez_jobs SET status='QUOTING',attempts=attempts+1,leaseUntil=DATE_ADD(NOW(3),INTERVAL 45 SECOND) WHERE id=${j.id} AND status='QUOTE_QUEUED'`;
          if (claimed !== 1) continue;
          const quote = await client.quote({
            fromState: parcel.pickup.state,
            toState: parcel.recipient.state,
            weightKg: parcel.weightKg,
          });
          await db.$executeRaw`UPDATE shop_fez_jobs SET status='QUOTED',accountKey=${fezAccountKey(source)},payload=${JSON.stringify(payload)},quoteTotalMinor=${quote.totalMinor},quoteExpiresAt=DATE_ADD(NOW(3),INTERVAL 30 MINUTE),leaseUntil=NULL,lastError=NULL,updatedAt=NOW(3) WHERE id=${j.id}`;
          await deliveryEvent(
            db,
            j.id,
            'fez-shop-worker',
            'QUOTED',
            'Fez quote is ready. No shipment has been created.',
          );
        } else if (j.status === 'BOOK_QUEUED') {
          if (!shopBookingEnabled(source))
            throw new FezApiError('FEZ_LIVE_BOOKING_DISABLED');
          if (!j.quoteExpiresAt || j.quoteExpiresAt < new Date())
            throw new FezApiError('FEZ_QUOTE_EXPIRED');
          if (!isDeepStrictEqual(decode(j.payload), payload))
            throw new FezApiError('FEZ_PARCEL_CHANGED');
          await db.$transaction(
            (tx) => deliveryReady(tx, j.orderId, j.orderHash),
            { timeout: 15000 },
          );
          const quote = await client.quote({
            fromState: parcel.pickup.state,
            toState: parcel.recipient.state,
            weightKg: parcel.weightKg,
          });
          if (quote.totalMinor > Number(j.authorizedTotalMinor))
            throw new FezApiError('FEZ_PRICE_INCREASED_REVIEW_REQUIRED');
          if (Date.now() > deadline - 8500)
            throw new FezApiError('FEZ_TIME_BUDGET_REVIEW_REQUIRED');
          // Persist the single-attempt boundary before any chargeable network request.
          await db.$transaction(
            async (tx) => {
              await deliveryReady(tx, j.orderId, j.orderHash);
              await tx.$executeRaw`UPDATE shop_fez_jobs SET status='BOOKING',attemptedAt=NOW(3),attempts=attempts+1,leaseUntil=DATE_ADD(NOW(3),INTERVAL 45 SECOND),updatedAt=NOW(3) WHERE id=${j.id}`;
            },
            { timeout: 15000 },
          );
          attempted = true;
          const found = await client.create(payload);
          await db.$transaction((tx) => booked(tx, j, found.trackingId));
        } else if (j.status === 'UNCERTAIN') {
          const found = await client.search(j.reference);
          if (found.trackingId)
            await db.$transaction((tx) => booked(tx, j, found.trackingId));
          else
            await db.$executeRaw`UPDATE shop_fez_jobs SET lastCheckedAt=NOW(3),lastError='FEZ_UNCERTAIN_REQUIRES_RECONCILIATION',availableAt=DATE_ADD(NOW(3),INTERVAL 30 MINUTE) WHERE id=${j.id}`;
        } else if (j.status === 'BOOKED' && j.trackingId) {
          const found = await client.track(j.trackingId);
          await db.$transaction((tx) => tracked(tx, j, found.rawStatus));
        }
        processed++;
      } catch (e) {
        const code =
          e instanceof FezApiError
            ? e.code
            : e instanceof ShopDeliveryError
              ? 'FEZ_ORDER_REVIEW_REQUIRED'
              : 'FEZ_ACTION_FAILED';
        if (j.status === 'BOOKED') {
          await db.$executeRaw`UPDATE shop_fez_jobs SET lastError=${code},lastCheckedAt=NOW(3),availableAt=DATE_ADD(NOW(3),INTERVAL 10 MINUTE) WHERE id=${j.id}`;
          continue;
        }
        const uncertain = attempted || j.status === 'UNCERTAIN';
        const retry =
          !uncertain && j.status === 'QUOTE_QUEUED' && j.attempts < 2;
        await db.$executeRaw`UPDATE shop_fez_jobs SET status=${uncertain ? 'UNCERTAIN' : retry ? 'QUOTE_QUEUED' : 'FAILED'},lastError=${code},leaseUntil=NULL,availableAt=DATE_ADD(NOW(3),INTERVAL 5 MINUTE),updatedAt=NOW(3) WHERE id=${j.id}`;
        await deliveryEvent(
          db,
          j.id,
          'fez-shop-worker',
          uncertain ? 'CHECK_REQUIRED' : 'PAUSED',
          uncertain
            ? 'The booking outcome needs checking with Fez. A second shipment will not be created.'
            : 'Delivery action paused. Review the quote and parcel before trying again.',
        );
      }
    }
    return { processed };
  } finally {
    await db.$executeRaw`UPDATE shop_fez_control SET leaseToken=NULL,leaseUntil=NULL WHERE id=1 AND leaseToken=${token}`;
  }
}
