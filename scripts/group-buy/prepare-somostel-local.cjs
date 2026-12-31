// Guarded local preparation of verified product records. Never connects to production.
require('./local-db.cjs');
const fs = require('fs'),
  path = require('path'),
  ts = require('typescript'),
  assert = require('node:assert/strict'),
  { randomUUID } = require('crypto');
const { PrismaClient } = require('@prisma/client'),
  db = new PrismaClient();
const cache = new Map();
function load(file) {
  const full = path.resolve(file);
  if (cache.has(full)) return cache.get(full).exports;
  const m = { exports: {} };
  cache.set(full, m);
  new Function(
    'require',
    'module',
    'exports',
    ts.transpileModule(fs.readFileSync(full, 'utf8'), {
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ES2022,
        esModuleInterop: true,
      },
    }).outputText,
  )(
    (name) =>
      name === '@/lib/prisma'
        ? { prisma: db }
        : name.startsWith('@/')
          ? load(name.slice(2) + '.ts')
          : name.startsWith('.')
            ? load(path.resolve(path.dirname(full), name) + '.ts')
            : require(name),
    m,
    m.exports,
  );
  return m.exports;
}
const store = load('lib/group-buy/store.ts');

const catalogue=JSON.parse(fs.readFileSync('content/group-buy/somostel-2027-01.json','utf8'));
(async()=>{
 if(process.env.NODE_ENV==='production'||process.env.VERCEL) throw Error('Use the isolated local preview only.');
 const actor='GROUP_BUY_PREVIEW_ADMIN';
 if(!await db.admin.findUnique({where:{pidUser:actor}}))throw Error('Local Group Buy review admin is missing.');
 for(const p of catalogue.products){
  const existing=await store.campaign(p.slug,true,db);
  if(existing){console.log('Preserved existing campaign: '+p.slug);continue;}
  const c=await store.saveCampaign(actor,{title:p.title,slug:p.slug,summary:p.summary,description:p.description,specifications:p.specifications,imageUrl:p.imageUrl,variants:p.options,preparing:true,unitPriceMinor:null,minimumQuantity:p.proposedMoq,maximumQuantity:p.proposedMoq,minimumPerOrder:50,quantityStep:50,maximumParticipants:null,closesAt:null,quoteValidUntil:null,arrivalFrom:null,arrivalTo:null,shippingMethod:null,visibility:'PUBLIC',supplierUrl:p.supplierUrl,costingNotes:'Manufacturer source reviewed '+p.verifiedAt+'. Fresh branded-stock quote pending. Proposed MOQ 1,000; no custom branding. Request: '+p.questions},null,0,db);
  await store.adminAction(actor,c.id,'publish',{revision:0,confirmed:true},db);
  console.log('Prepared: '+p.slug+' — Working out best deals');
 }
 // Hide only explicitly identified earlier local fixtures; preserve their records and test purchases.
 const oldCampaign=await db.$queryRaw`SELECT id,visibility FROM group_buy_campaigns WHERE slug='preview-buy-together' AND createdBy='GROUP_BUY_PREVIEW_ADMIN'`;
 const oldIdeas=await db.$queryRaw`SELECT id,status FROM group_buy_suggestions WHERE pidUser='GROUP_BUY_PREVIEW_USER' AND productUrl LIKE 'https://example.%'`;
 fs.mkdirSync('.local/group-buy',{recursive:true});
 const backup='.local/group-buy/before-somostel-fixture-visibility.json';if(!fs.existsSync(backup))fs.writeFileSync(backup,JSON.stringify({oldCampaign,oldIdeas},null,2),{mode:0o600});
 await db.$executeRaw`UPDATE group_buy_campaigns SET visibility='UNLISTED' WHERE slug='preview-buy-together' AND createdBy='GROUP_BUY_PREVIEW_ADMIN'`;
 await db.$executeRaw`UPDATE group_buy_suggestions SET status='HIDDEN' WHERE pidUser='GROUP_BUY_PREVIEW_USER' AND productUrl LIKE 'https://example.%'`;
 console.log('Real product records prepared locally. No quotes, votes, payments, messages or production writes were fabricated.');
})().catch(e=>{console.error(e.message);process.exitCode=1}).finally(()=>db.$disconnect());
