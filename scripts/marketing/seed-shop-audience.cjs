const { brevoFetch } = require('../../lib/brevo-transport.mjs');
// Private reconciliation input stays outside Git. Dry run is the default.
const fs = require('node:fs');
const { randomUUID } = require('node:crypto');
const input = process.argv.find(x => x.startsWith('--audit='))?.slice(8);
const approvalFile = process.argv.find(x => x.startsWith('--owner-approval='))?.slice(17);
if (!input) throw Error('Supply --audit=/private/path/final-private.json');
const rows = JSON.parse(fs.readFileSync(input));
if (!Array.isArray(rows) || rows.some(r => !r.email || !Array.isArray(r.exclusions))) throw Error('Invalid reconciled audit');
const approvals = approvalFile ? [JSON.parse(fs.readFileSync(approvalFile))] : [];
if (approvals.some(a => !a.explicitApprovalRecorded || !a.inCampaignList || !a.at || a.addedToList !== 31)) throw Error('Invalid explicit approval receipt');
const excluded = rows.filter(r => r.exclusions.length || r.temporarySoftBounceHold);
const expected = new Set(rows.filter(r => !r.exclusions.length && !r.temporarySoftBounceHold).map(r => r.email.toLowerCase()));
approvals.forEach(a => expected.add(a.email.toLowerCase()));
console.log(JSON.stringify({ mode: process.argv.includes('--apply') ? 'apply' : 'dry-run', audited: rows.length, historicalHolds: excluded.length, explicitOverrides: approvals.length, expectedMaximumAudience: expected.size }));
if (!process.argv.includes('--apply')) process.exit(0);
require('@next/env').loadEnvConfig(process.cwd());
const { PrismaClient, Prisma } = require('@prisma/client');
const url = new URL(process.env.DATABASE_URL);
const cert = url.searchParams.get('sslcert');
if (cert && !cert.startsWith('/')) url.searchParams.set('sslcert', require('node:path').resolve(cert));
const db = new PrismaClient({ datasources: { db: { url: url.toString() } } });
async function remote(path) {
  const response = await brevoFetch('https://api.brevo.com/v3' + path, { headers: { accept: 'application/json' } });
  if (!response.ok) throw Error('Brevo read failed ' + response.status);
  return response.json();
}
(async () => {
  const list = await remote('/contacts/lists/31');
  if (!list.name?.startsWith('Sure Imports')) throw Error('Wrong campaign list');
  const members = new Set();
  for (let offset = 0; ; offset += 500) {
    const page = await remote(`/contacts/lists/31/contacts?limit=500&offset=${offset}`);
    for (const c of page.contacts || []) {
      const email = c.email.toLowerCase();
      if (!expected.has(email)) throw Error('Unexpected list member; review without changing it');
      members.add(email);
    }
    if ((page.contacts?.length || 0) < 500) break;
  }
  const resume = new Date(process.argv.find(x => x.startsWith('--weekly-resume-at='))?.slice(19) || 'invalid');
  if (!Number.isFinite(resume.getTime())) throw Error('Supply --weekly-resume-at=ISO_DATE');
  await db.$transaction(async tx => {
    const control = await tx.$queryRaw`SELECT ready FROM shop_audience_sync_control WHERE id=1 FOR UPDATE`;
    if (!control.length || control[0].ready) throw Error('Seed only an unenabled control row');
    const existing = await tx.$queryRaw`SELECT COUNT(*) AS total FROM shop_audience_exclusions`;
    if (Number(existing[0].total)) throw Error('Historical exclusions already imported; do not overwrite');
    for (let i = 0; i < excluded.length; i += 200) {
      const values = excluded.slice(i, i + 200).map(r => Prisma.sql`(${r.email.toLowerCase()},${[...r.exclusions, ...(r.temporarySoftBounceHold ? ['temporary_soft_bounce_hold'] : [])].join('|')},${'reconciled_20261218'})`);
      await tx.$executeRaw(Prisma.sql`INSERT INTO shop_audience_exclusions (email,reason,source) VALUES ${Prisma.join(values)}`);
    }
    for (const a of approvals) await tx.$executeRaw`UPDATE shop_audience_exclusions SET clearedAt=${new Date(a.at)}, clearanceReason=${'Explicit owner subscription approval recorded in private operational receipt'} WHERE email=${a.email.toLowerCase()}`;
    for (let i = 0; i < rows.length; i += 200) {
      const values = rows.slice(i, i + 200).map(r => {
        const email = r.email.toLowerCase(), suppressed = !expected.has(email);
        return Prisma.sql`(${email},1,${suppressed || members.has(email) ? new Date() : null},${suppressed ? 'SUPPRESSED' : 'VERIFIED_ACCOUNT'})`;
      });
      await tx.$executeRaw(Prisma.sql`INSERT INTO shop_audience_sync (email,revision,finishedAt,lastDecision) VALUES ${Prisma.join(values)} ON DUPLICATE KEY UPDATE email=email`);
    }
    await tx.$executeRaw`UPDATE shop_audience_sync_control SET ready=TRUE,weeklyResumeAt=${resume} WHERE id=1`;
  }, { timeout: 120000 });
  console.log(JSON.stringify({ seeded: true, historicalHolds: excluded.length, membersPreserved: members.size, newSends: 0, operationId: randomUUID() }));
})().catch(e => { console.error(e.message); process.exitCode = 1; }).finally(() => db.$disconnect());
