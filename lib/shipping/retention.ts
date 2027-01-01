import { randomUUID } from 'node:crypto';
import { Prisma, type PrismaClient } from '@prisma/client';
import { emptyWarehouseDocument } from '@/lib/warehouse/policy';
import { warehouseEvent, type WarehouseRow } from '@/lib/warehouse/store';

export const UNUSED_SHIPPING_REQUEST_DAYS = 14;
const DAY = 24 * 60 * 60 * 1000;
type RequestRow = {
  pidShippingOnly: string;
  pidUser: string | null;
  status: string | null;
  trackingNumber: string | null;
  ext2: string | null;
  createdAt: Date | null;
};

export function unusedShippingRequestEligible(
  row: RequestRow,
  document: string | null,
  financialActivity: boolean,
  now = new Date(),
) {
  if (
    row.status !== 'request-received' ||
    !row.pidUser ||
    !row.createdAt ||
    !Number.isFinite(row.createdAt.getTime()) ||
    row.createdAt.getTime() >
      now.getTime() - UNUSED_SHIPPING_REQUEST_DAYS * DAY ||
    row.trackingNumber?.trim() ||
    row.ext2 === 'PARTNER_API' ||
    financialActivity
  )
    return false;
  if (document === null) return true;
  try {
    const doc = JSON.parse(document);
    if (doc.version !== 1) return false;
    for (const key of ['receipts', 'dispatches', 'requests'])
      if (!Array.isArray(doc[key]) || doc[key].length) return false;
    if (
      doc.supplierParcels !== undefined &&
      (!Array.isArray(doc.supplierParcels) || doc.supplierParcels.length)
    )
      return false;
    return !doc.completedReceiptCheck;
  } catch {
    return false;
  }
}

function activity(reference: string, workspaceId: string | null) {
  return Prisma.sql`SELECT (
    EXISTS(SELECT 1 FROM invoices WHERE linkedRequestId IN (${reference},${'shipping-only:' + reference}))
    OR EXISTS(SELECT 1 FROM payments WHERE serviceID IN (${reference},${'shipping-only:' + reference}))
    OR EXISTS(SELECT 1 FROM refund_records WHERE pidOrder=${reference})
    OR EXISTS(SELECT 1 FROM warehouse_invoice_links WHERE workspaceId=${workspaceId})
    OR EXISTS(SELECT 1 FROM fez_deliveries WHERE (sourceType='SHIPPING_ONLY' AND sourceId=${reference}) OR relatedReference=${reference})
    OR EXISTS(SELECT 1 FROM shipping_request_attributions WHERE pidShippingOnly=${reference} AND apiCredentialId IS NOT NULL)
  ) active`;
}

export async function expireUnusedShippingRequests(
  db: PrismaClient,
  {
    now = new Date(),
    limit = 250,
    dryRun = false,
    ownerId,
  }: { now?: Date; limit?: number; dryRun?: boolean; ownerId?: string } = {},
) {
  if (!Number.isFinite(now.getTime()))
    throw Error('A valid retention time is required.');
  const cutoff = new Date(now.getTime() - UNUSED_SHIPPING_REQUEST_DAYS * DAY);
  if (ownerId !== undefined && (!ownerId || ownerId.length > 191))
    throw Error('Invalid account scope.');
  const take = Math.max(1, Math.min(250, Math.floor(limit) || 250));
  // Filter existing operational and financial history before the limit so a
  // backlog of protected requests cannot starve unused requests behind it.
  const candidates = await db.$queryRaw<
    Array<{ reference: string }>
  >`SELECT s.pidShippingOnly reference
    FROM shipping_only s LEFT JOIN warehouse_workspaces w ON w.originKind='SHIPPING_ONLY' AND w.originId=s.pidShippingOnly
    WHERE s.status='request-received' AND s.createdAt<=${cutoff} AND s.pidUser IS NOT NULL
      ${ownerId === undefined ? Prisma.empty : Prisma.sql`AND s.pidUser=${ownerId}`}
      AND TRIM(COALESCE(s.trackingNumber,''))='' AND COALESCE(s.ext2,'')<>'PARTNER_API'
      AND (w.id IS NULL OR CASE WHEN JSON_VALID(w.data) THEN
        JSON_EXTRACT(w.data,'$.version')=1
        AND JSON_TYPE(JSON_EXTRACT(w.data,'$.receipts'))='ARRAY' AND JSON_LENGTH(JSON_EXTRACT(w.data,'$.receipts'))=0
        AND JSON_TYPE(JSON_EXTRACT(w.data,'$.dispatches'))='ARRAY' AND JSON_LENGTH(JSON_EXTRACT(w.data,'$.dispatches'))=0
        AND JSON_TYPE(JSON_EXTRACT(w.data,'$.requests'))='ARRAY' AND JSON_LENGTH(JSON_EXTRACT(w.data,'$.requests'))=0
        AND (JSON_EXTRACT(w.data,'$.supplierParcels') IS NULL OR (JSON_TYPE(JSON_EXTRACT(w.data,'$.supplierParcels'))='ARRAY' AND JSON_LENGTH(JSON_EXTRACT(w.data,'$.supplierParcels'))=0))
        AND JSON_EXTRACT(w.data,'$.completedReceiptCheck') IS NULL ELSE FALSE END)
      AND NOT EXISTS(SELECT 1 FROM invoices i WHERE i.linkedRequestId IN (s.pidShippingOnly,CONCAT('shipping-only:',s.pidShippingOnly)))
      AND NOT EXISTS(SELECT 1 FROM payments p WHERE p.serviceID IN (s.pidShippingOnly,CONCAT('shipping-only:',s.pidShippingOnly)))
      AND NOT EXISTS(SELECT 1 FROM refund_records r WHERE r.pidOrder=s.pidShippingOnly)
      AND NOT EXISTS(SELECT 1 FROM warehouse_invoice_links l WHERE l.workspaceId=w.id)
      AND NOT EXISTS(SELECT 1 FROM fez_deliveries d WHERE (d.sourceType='SHIPPING_ONLY' AND d.sourceId=s.pidShippingOnly) OR d.relatedReference=s.pidShippingOnly)
      AND NOT EXISTS(SELECT 1 FROM shipping_request_attributions a WHERE a.pidShippingOnly=s.pidShippingOnly AND a.apiCredentialId IS NOT NULL)
    ORDER BY s.createdAt,s.id LIMIT ${take}`;
  let expired = 0,
    protectedCount = 0,
    failed = 0;
  for (const candidate of candidates) {
    try {
      const changed = await db.$transaction(
        async (tx) => {
          // Same lock order as warehouse mutations: original request, workspace.
          const [row] = await tx.$queryRaw<
            RequestRow[]
          >`SELECT pidShippingOnly,pidUser,status,trackingNumber,ext2,createdAt FROM shipping_only WHERE pidShippingOnly=${candidate.reference} FOR UPDATE`;
          if (!row) return false;
          let [workspace] = await tx.$queryRaw<
            WarehouseRow[]
          >`SELECT * FROM warehouse_workspaces WHERE originKind='SHIPPING_ONLY' AND originId=${candidate.reference} FOR UPDATE`;
          const [financial] = await tx.$queryRaw<
            Array<{ active: number | bigint }>
          >(activity(candidate.reference, workspace?.id || null));
          if (
            !unusedShippingRequestEligible(
              row,
              workspace?.data ?? null,
              !!Number(financial?.active),
              now,
            )
          )
            return false;
          if (dryRun) return true;
          if (!workspace) {
            const id = randomUUID(),
              document = JSON.stringify(emptyWarehouseDocument());
            await tx.$executeRaw`INSERT INTO warehouse_workspaces(id,originKind,originId,pidUser,data) VALUES(${id},'SHIPPING_ONLY',${row.pidShippingOnly},${row.pidUser!},${document})`;
            [workspace] = await tx.$queryRaw<
              WarehouseRow[]
            >`SELECT * FROM warehouse_workspaces WHERE id=${id} FOR UPDATE`;
          }
          const revision = Number(workspace.revision) + 1;
          await tx.$executeRaw`UPDATE shipping_only SET status='request-cancelled',xStatus='AUTO_EXPIRED_14_DAYS',updatedAt=${now} WHERE pidShippingOnly=${row.pidShippingOnly}`;
          await tx.$executeRaw`UPDATE warehouse_workspaces SET revision=${revision},updatedAt=${now} WHERE id=${workspace.id}`;
          await warehouseEvent(
            tx,
            workspace,
            { id: 'SYSTEM_SHIPPING_RETENTION', kind: 'SYSTEM' },
            revision,
            'expire_unused_request',
            'Unused shipping request automatically closed after 14 days without a supplier dispatch or warehouse arrival.',
            {
              createdAt: row.createdAt,
              cutoff,
              days: UNUSED_SHIPPING_REQUEST_DAYS,
              previousStatus: row.status,
            },
            true,
          );
          return true;
        },
        { timeout: 10000 },
      );
      if (changed) expired++;
      else protectedCount++;
    } catch {
      failed++;
    }
  }
  return {
    examined: candidates.length,
    expired,
    protected: protectedCount,
    failed,
    dryRun,
    limitReached: candidates.length === take,
  };
}
