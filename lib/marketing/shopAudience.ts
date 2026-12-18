import { randomUUID } from 'node:crypto';
import { prisma } from '@/lib/prisma';
import { SHOP_AUDIENCE_LIST_ID, shopAudienceDecision, shopAudienceSyncEnabled } from './shopAudiencePolicy';

const normalize = (email: string) => email.trim().toLowerCase();

export async function queueShopAudienceSync(email: string) {
  if (!shopAudienceSyncEnabled()) return;
  const value = normalize(email);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return;
  await prisma.$executeRaw`INSERT INTO shop_audience_sync (email, revision, availableAt)
    VALUES (${value}, 1, NOW(3)) ON DUPLICATE KEY UPDATE
    revision=revision+1, availableAt=NOW(3), attempts=0, finishedAt=NULL`;
}

// The persistent scan recovers a missed notification, including alternate account
// activation paths. It imports no unverified account and never edits consent.
async function discoverAudience() {
  await prisma.$executeRaw`INSERT IGNORE INTO shop_audience_sync (email, revision, availableAt)
    SELECT LOWER(TRIM(userEmail)), 1, NOW(3) FROM users
    WHERE userCid='VERIFIED' AND (userStatus='AL1' OR userStatus IS NULL)
    AND userEmail LIKE '%@%.%'`;
  await prisma.$executeRaw`INSERT IGNORE INTO shop_audience_sync (email, revision, availableAt)
    SELECT LOWER(TRIM(email)), 1, NOW(3) FROM marketing_contacts
    WHERE status='ACTIVE' AND consentStatus='OPTED_IN' AND consentAt IS NOT NULL
    AND unsubscribedAt IS NULL AND bouncedAt IS NULL AND complainedAt IS NULL`;
  await prisma.$executeRaw`UPDATE shop_audience_sync q JOIN marketing_contacts m ON m.email=q.email
    SET q.revision=q.revision+1, q.availableAt=NOW(3), q.finishedAt=NULL, q.attempts=0
    WHERE q.finishedAt IS NOT NULL AND m.updatedAt>q.finishedAt`;
  await prisma.$executeRaw`UPDATE shop_audience_sync q JOIN users u ON u.userEmail=q.email
    SET q.revision=q.revision+1, q.availableAt=NOW(3), q.finishedAt=NULL, q.attempts=0
    WHERE q.finishedAt IS NOT NULL AND u.updatedAt>q.finishedAt`;
}

async function eligibility(email: string) {
  const [contact, accounts, exclusions] = await Promise.all([
    prisma.marketing_contacts.findUnique({ where: { email } }),
    prisma.users.count({ where: { userEmail: email, userCid: 'VERIFIED', OR: [{ userStatus: 'AL1' }, { userStatus: null }] } }),
    prisma.$queryRaw<Array<{ email: string }>>`SELECT email FROM shop_audience_exclusions WHERE email=${email} AND clearedAt IS NULL`,
  ]);
  return shopAudienceDecision({ contact, verifiedActiveAccount: accounts > 0, historicalExclusion: exclusions.length > 0 });
}

async function deferOverlappingWeekly(email: string) {
  const [control] = await prisma.$queryRaw<Array<{ weeklyResumeAt: Date | null }>>`SELECT weeklyResumeAt FROM shop_audience_sync_control WHERE id=1`;
  if (!control?.weeklyResumeAt || control.weeklyResumeAt <= new Date()) return;
  const contact = await prisma.marketing_contacts.findUnique({ where: { email } });
  if (!contact || contact.consentStatus !== 'OPTED_IN') return;
  const sequence = await prisma.marketing_sequences.findUnique({ where: { pidSequence: 'SEQ-CHINA-IMPORT-52-WEEKS' } });
  if (!sequence) return;
  await prisma.$transaction(async (tx) => {
    const existing = await tx.marketing_enrollments.findUnique({ where: { contactId_sequenceId: { contactId: contact.id, sequenceId: sequence.id } } });
    if (existing?.status === 'SENDING') throw new Error('Weekly delivery already in progress; retry');
    if (!existing) await tx.marketing_enrollments.create({ data: {
      pidEnrollment: randomUUID(), contactId: contact.id, sequenceId: sequence.id,
      status: 'ACTIVE', currentStep: 0, nextSendAt: control.weeklyResumeAt,
    } });
    else if (existing.status === 'ACTIVE' && (!existing.nextSendAt || existing.nextSendAt < control.weeklyResumeAt!))
      await tx.marketing_enrollments.updateMany({ where: { id: existing.id, status: 'ACTIVE', updatedAt: existing.updatedAt }, data: { nextSendAt: control.weeklyResumeAt } });
  });
}

class ProviderError extends Error {
  constructor(public status: number, public retrySeconds: number) { super(`Brevo status ${status}`); }
}
async function api(path: string, method = 'GET', body?: unknown) {
  const key = process.env.BREVO_API_KEY;
  if (!key) throw new Error('Shop audience Brevo API key is missing');
  const response = await fetch(`https://api.brevo.com/v3${path}`, {
    method, headers: { 'api-key': key, accept: 'application/json', 'content-type': 'application/json' },
    ...(body ? { body: JSON.stringify(body) } : {}), cache: 'no-store', signal: AbortSignal.timeout(12000),
  });
  if (response.status === 404 && method === 'GET') return null;
  if (!response.ok) throw new ProviderError(response.status, Math.max(60, Number(response.headers.get('retry-after')) || 3600));
  return response.status === 204 ? null : response.json();
}

export async function processShopAudienceSync() {
  if (!shopAudienceSyncEnabled()) return { enabled: false };
  // One global lease also protects the shared account's hourly API allowance.
  const lease = randomUUID();
  const claimed = await prisma.$executeRaw`UPDATE shop_audience_sync_control SET leaseToken=${lease}, leaseUntil=DATE_ADD(NOW(3), INTERVAL 4 MINUTE)
    WHERE id=1 AND ready=TRUE AND nextRunAt<=NOW(3) AND (leaseUntil IS NULL OR leaseUntil<NOW(3))`;
  if (!claimed) return { enabled: true, deferred: true };
  let completed = 0, failed = 0;
  try {
    await discoverAudience();
    // Two contacts per five minutes; cap provider calls and respect 429 backoff.
    const deadline = Date.now() + 45_000;
    const jobs = await prisma.$queryRaw<Array<{ email: string; revision: number; attempts: number }>>`
      SELECT email, revision, attempts FROM shop_audience_sync WHERE finishedAt IS NULL AND availableAt<=NOW(3) ORDER BY availableAt, email LIMIT 2`;
    for (const job of jobs) {
      if (Date.now() > deadline - 30_000) break;
      try {
        const decision = await eligibility(job.email);
        const remote = await api(`/contacts/${encodeURIComponent(job.email)}`);
        const blocked = remote?.emailBlacklisted === true || remote?.smtpBlacklistSender?.some((sender: string) => sender.toLowerCase() === 'insights@sureimports.com');
        const eligible = ['VERIFIED_ACCOUNT', 'CONFIRMED_OPT_IN'].includes(decision) && !blocked;
        if (eligible) await deferOverlappingWeekly(job.email);
        const remove = async () => {
          if (remote?.listIds?.includes(SHOP_AUDIENCE_LIST_ID))
            await api(`/contacts/lists/${SHOP_AUDIENCE_LIST_ID}/contacts/remove`, 'POST', { emails: [job.email] });
        };
        if (!eligible) await remove();
        else if (!remote) await api('/contacts', 'POST', { email: job.email, listIds: [SHOP_AUDIENCE_LIST_ID], updateEnabled: true });
        else if (!remote.listIds?.includes(SHOP_AUDIENCE_LIST_ID))
          await api(`/contacts/lists/${SHOP_AUDIENCE_LIST_ID}/contacts/add`, 'POST', { emails: [job.email] });
        if (eligible && !remote?.listIds?.includes(SHOP_AUDIENCE_LIST_ID)) {
          const verified = await api(`/contacts/${encodeURIComponent(job.email)}`);
          if (!verified?.listIds?.includes(SHOP_AUDIENCE_LIST_ID)) throw new Error('Membership not confirmed');
        }
        // A withdrawal can race the external write. Check fresh local facts again.
        const latest = await eligibility(job.email);
        if (eligible && !['VERIFIED_ACCOUNT', 'CONFIRMED_OPT_IN'].includes(latest)) {
          await api(`/contacts/lists/${SHOP_AUDIENCE_LIST_ID}/contacts/remove`, 'POST', { emails: [job.email] });
        }
        await prisma.$executeRaw`UPDATE shop_audience_sync SET finishedAt=NOW(3), lastDecision=${blocked ? 'PROVIDER_BLOCKED' : latest}, lastError=NULL
          WHERE email=${job.email} AND revision=${job.revision}`;
        completed++;
      } catch (error) {
        const delay = error instanceof ProviderError ? error.retrySeconds : Math.min(86400, 300 * 2 ** Math.min(job.attempts, 8));
        await prisma.$executeRaw`UPDATE shop_audience_sync SET attempts=attempts+1, availableAt=DATE_ADD(NOW(3), INTERVAL ${delay} SECOND), lastError=${error instanceof ProviderError ? `BREVO_${error.status}` : 'SYNC_FAILED'}
          WHERE email=${job.email} AND revision=${job.revision}`;
        failed++;
        if (error instanceof ProviderError && error.status === 429) {
          await prisma.$executeRaw`UPDATE shop_audience_sync_control SET nextRunAt=DATE_ADD(NOW(3), INTERVAL ${delay} SECOND) WHERE id=1 AND leaseToken=${lease}`;
          break;
        }
      }
    }
    return { enabled: true, completed, failed };
  } finally {
    await prisma.$executeRaw`UPDATE shop_audience_sync_control SET leaseToken=NULL, leaseUntil=NULL, nextRunAt=GREATEST(nextRunAt, DATE_ADD(NOW(3), INTERVAL 5 MINUTE)) WHERE id=1 AND leaseToken=${lease}`;
  }
}
