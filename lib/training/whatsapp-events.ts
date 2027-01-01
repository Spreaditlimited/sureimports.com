import { createHash, createHmac, timingSafeEqual } from 'node:crypto';
import type { PrismaClient } from '@prisma/client';
import { registrationId } from './tokens';

export function validWhatsAppSignature(
  raw: string,
  signature: string | null,
  secret: string | undefined,
) {
  if (!secret || !/^sha256=[a-f0-9]{64}$/i.test(signature || '')) return false;
  const expected = createHmac('sha256', secret).update(raw).digest();
  const actual = Buffer.from(signature!.slice(7), 'hex');
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}
type Event = {
  key: string;
  providerId: string | null;
  type: string;
  at: Date;
  text?: string;
  error?: string;
  phone?: string;
};
export function whatsappEvents(body: unknown, phoneNumberId: string) {
  const events: Event[] = [];
  const data = body as {
    object?: string;
    entry?: Array<{
      changes?: Array<{
        value?: {
          metadata?: { phone_number_id?: string };
          statuses?: Array<{
            id?: string;
            status?: string;
            timestamp?: string;
            errors?: Array<{ code?: number }>;
          }>;
          messages?: Array<{
            id?: string;
            from?: string;
            timestamp?: string;
            context?: { id?: string };
            type?: string;
            text?: { body?: string };
            button?: { text?: string };
            interactive?: {
              button_reply?: { title?: string };
              list_reply?: { title?: string };
            };
          }>;
        };
      }>;
    }>;
  };
  if (
    data?.object !== 'whatsapp_business_account' ||
    !Array.isArray(data.entry)
  )
    return events;
  for (const entry of data.entry)
    for (const change of entry.changes || []) {
      const value = change.value;
      if (value?.metadata?.phone_number_id !== phoneNumberId) continue;
      const at = (timestamp?: string) => {
        const date = new Date(Number(timestamp) * 1000);
        return Number.isFinite(date.getTime()) && date.getUTCFullYear() >= 2000
          ? date
          : null;
      };
      for (const status of value.statuses || []) {
        const time = at(status.timestamp),
          type = String(status.status || '').toUpperCase();
        if (
          !time ||
          !status.id?.startsWith('wamid.') ||
          status.id.length > 191 ||
          !['SENT', 'DELIVERED', 'READ', 'FAILED'].includes(type)
        )
          continue;
        events.push({
          key: `${status.id}:${type}:${status.timestamp}`,
          providerId: status.id,
          type,
          at: time,
          error:
            status.errors?.[0]?.code === undefined
              ? undefined
              : String(status.errors[0].code),
        });
      }
      for (const message of value.messages || []) {
        const time = at(message.timestamp);
        if (
          !time ||
          !message.id?.startsWith('wamid.') ||
          !/^[1-9]\d{9,14}$/.test(message.from || '')
        )
          continue;
        const text =
          message.text?.body ||
          message.button?.text ||
          message.interactive?.button_reply?.title ||
          message.interactive?.list_reply?.title ||
          `[${String(message.type || 'message').slice(0, 30)} received]`;
        const context = message.context?.id;
        events.push({
          key: message.id + ':REPLY',
          providerId:
            context?.startsWith('wamid.') && context.length <= 191
              ? context
              : null,
          phone: message.from,
          type: 'REPLY',
          at: time,
          text: text.slice(0, 2000),
        });
      }
    }
  return events.slice(0, 1000);
}
async function insert(db: PrismaClient, event: Event, noticeId: string | null) {
  const id = createHash('sha256').update(event.key).digest('hex');
  return db.$executeRaw`INSERT IGNORE INTO training_whatsapp_events(id,noticeId,providerId,eventType,occurredAt,bodyText,errorCode) VALUES(${id},${noticeId},${event.providerId},${event.type},${event.at},${event.text || null},${event.error || null})`;
}
export async function recordWhatsAppEvents(
  db: PrismaClient,
  body: unknown,
  phoneNumberId: string,
) {
  const events = whatsappEvents(body, phoneNumberId);
  let recorded = 0;
  for (const event of events) {
    let noticeId: string | null = null;
    if (event.providerId) {
      const [notice] = await db.$queryRaw<
        Array<{ id: string }>
      >`SELECT id FROM training_outbox WHERE channel='WHATSAPP' AND providerId=${event.providerId} LIMIT 1`;
      noticeId = notice?.id || null;
    }
    if (
      event.type === 'REPLY' &&
      !noticeId &&
      !event.providerId &&
      event.phone
    ) {
      const rows = await db.$queryRaw<
        Array<{ id: string; pidUser: string; providerId: string }>
      >`SELECT n.id,r.pidUser,n.providerId FROM training_outbox n JOIN training_registrations r ON r.id=n.registrationId WHERE n.channel='WHATSAPP' AND n.status='SENT' AND n.sentAt>=DATE_SUB(${event.at},INTERVAL 7 DAY) AND n.sentAt<=${event.at} AND r.whatsapp=${'+' + event.phone} AND n.providerId IS NOT NULL ORDER BY n.sentAt DESC LIMIT 20`;
      if (rows.length && new Set(rows.map((x) => x.pidUser)).size === 1) {
        noticeId = rows[0].id;
        event.providerId = rows[0].providerId;
      }
    }
    // Replies unrelated to a training message stay in the existing WhatsApp inbox.
    if (event.type === 'REPLY' && !noticeId) continue;
    recorded += await insert(db, event, noticeId);
  }
  return { recorded };
}
export async function recordTrainingWhatsAppInteraction(
  db: PrismaClient,
  token: string,
  noticeId: string,
  type: 'PAGE_OPEN' | 'ZOOM_CLICK',
) {
  if (!/^[a-f0-9-]{36}$/i.test(noticeId)) return false;
  const owner = registrationId(token);
  if (!owner) return false;
  const [notice] = await db.$queryRaw<
    Array<{ id: string; providerId: string | null }>
  >`SELECT id,providerId FROM training_outbox WHERE id=${noticeId} AND registrationId=${owner} AND channel='WHATSAPP' LIMIT 1`;
  if (!notice) return false;
  await insert(
    db,
    {
      key: noticeId + ':' + type,
      providerId: notice.providerId,
      type,
      at: new Date(),
    },
    noticeId,
  );
  return true;
}
