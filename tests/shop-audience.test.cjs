const transport=require('../lib/brevo-transport.mjs');
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),ts=require('typescript');
function load(file,deps={}){const m={exports:{}};const js=ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;new Function('require','module','exports',js)(id=>id in deps?deps[id]:require(id),m,m.exports);return m.exports;}
const policy=load('lib/marketing/shopAudiencePolicy.ts');
const confirmed={status:'ACTIVE',consentStatus:'OPTED_IN',consentAt:new Date()};
test('account activation and popup confirmation are distinct eligibility bases',()=>{
 assert.equal(policy.shopAudienceDecision({verifiedActiveAccount:true,contact:null,historicalExclusion:false}),'VERIFIED_ACCOUNT');
 assert.equal(policy.shopAudienceDecision({verifiedActiveAccount:false,contact:confirmed,historicalExclusion:false}),'CONFIRMED_OPT_IN');
 assert.equal(policy.shopAudienceDecision({verifiedActiveAccount:false,contact:{...confirmed,consentStatus:'PENDING_CONFIRMATION'},historicalExclusion:false}),'NOT_ELIGIBLE');
});
test('activation never overrides a withdrawal, complaint, bounce, test flag or historical hold',()=>{
 for(const patch of [{consentStatus:'OPTED_OUT'},{consentStatus:'TEST_ONLY'},{bouncedAt:new Date()},{complainedAt:new Date()},{unsubscribedAt:new Date()},{status:'ARCHIVED'}])
  assert.equal(policy.shopAudienceDecision({verifiedActiveAccount:true,contact:{...confirmed,...patch},historicalExclusion:false}),'SUPPRESSED');
 assert.equal(policy.shopAudienceDecision({verifiedActiveAccount:true,contact:confirmed,historicalExclusion:true}),'SUPPRESSED');
});
function harness(options={}){
 let contact=options.contact??null,claimed=false,remote=options.remote===undefined?null:options.remote;
 const writes=[],calls=[];
 const db={marketing_contacts:{findUnique:async()=>contact},users:{count:async()=>options.verified===false?0:1},
  $executeRaw:async(strings,...values)=>{const sql=strings.join('?');writes.push({sql,values});if(sql.startsWith('UPDATE shop_audience_sync_control SET leaseToken=')){if(claimed)return 0;claimed=true;return 1;}return 1;},
  $queryRaw:async(strings)=>{const sql=strings.join('?');if(sql.includes('weeklyResumeAt'))return[{weeklyResumeAt:null}];if(sql.includes('shop_audience_exclusions'))return options.historical?[{email:'buyer@example.com'}]:[];return[{email:'buyer@example.com',revision:4,attempts:0}];}};
 const env={BREVO_RELAY_URL:'https://brevo-relay.sureimports.com/v1/brevo',BREVO_RELAY_TOKEN:'a'.repeat(64)};
 const provider=async(url,init)=>{calls.push({url,init});if(options.rateLimit)return new Response('{}',{status:429,headers:{'retry-after':'7200'}});if(init.method==='POST'){
   if(url.endsWith('/remove'))remote={...remote,listIds:[]};else if(!options.rejectMembership)remote={email:'buyer@example.com',listIds:[31]};
   if(options.withdrawDuringAdd&&!url.endsWith('/remove'))contact={...confirmed,consentStatus:'OPTED_OUT',unsubscribedAt:new Date()};
   return new Response('{}',{status:200});
  }return remote?new Response(JSON.stringify(remote),{status:200}):new Response('{}',{status:404});};
 const boundary={assertBrevoRelayConfig:()=>transport.assertBrevoRelayConfig(env),brevoFetch:(path,init)=>transport.brevoFetch(path,init,{env,request:async(url,options)=>{assert.equal(url,env.BREVO_RELAY_URL);assert.equal(options.headers['api-key'],undefined);const input=JSON.parse(options.body);return provider('https://api.brevo.com/v3'+input.path,{method:input.method,body:input.body===undefined?undefined:JSON.stringify(input.body)});}})};
 const worker=load('lib/marketing/shopAudience.ts',{'../brevo-transport.mjs':boundary,'@/lib/prisma':{prisma:db},'./shopAudiencePolicy':{...policy,shopAudienceSyncEnabled:()=>options.enabled!==false}});
 return{worker,writes,calls,restore(){}};
}
test('disabled rollout performs no database or provider operations',async()=>{const h=harness({enabled:false});try{assert.deepEqual(await h.worker.processShopAudienceSync(),{enabled:false});assert.equal(h.writes.length,0);assert.equal(h.calls.length,0);}finally{h.restore();}});
test('new active account joins list 31 without fabricating consent or changing other lists',async()=>{const h=harness();try{assert.equal((await h.worker.processShopAudienceSync()).completed,1);const mutation=h.calls.find(c=>c.init.method==='POST');const body=JSON.parse(mutation.init.body);assert.deepEqual(body.listIds,[31]);assert.equal(body.updateEnabled,true);assert.ok(!('emailBlacklisted'in body));assert.ok(!h.writes.some(w=>/UPDATE marketing_contacts/.test(w.sql)));}finally{h.restore();}});
test('existing membership is idempotent and a concurrent cron cannot obtain the lease',async()=>{const h=harness({remote:{email:'buyer@example.com',listIds:[5,31]}});try{await h.worker.processShopAudienceSync();assert.equal(h.calls.filter(c=>c.init.method==='POST').length,0);assert.equal((await h.worker.processShopAudienceSync()).deferred,true);}finally{h.restore();}});
test('blocked provider contacts and historical exclusions are removed only from shop list',async()=>{for(const option of [{remote:{emailBlacklisted:true,listIds:[5,31]}},{historical:true,remote:{listIds:[5,31]}}]){const h=harness(option);try{await h.worker.processShopAudienceSync();const mutations=h.calls.filter(c=>c.init.method==='POST');assert.equal(mutations.length,1);assert.ok(mutations[0].url.endsWith('/contacts/lists/31/contacts/remove'));}finally{h.restore();}}});
test('a withdrawal racing the remote addition is re-read and removed',async()=>{const h=harness({withdrawDuringAdd:true});try{await h.worker.processShopAudienceSync();assert.ok(h.calls.some(c=>c.url.endsWith('/contacts/lists/31/contacts/remove')));const finished=h.writes.find(w=>w.sql.includes('finishedAt=NOW'));assert.ok(finished.values.includes('SUPPRESSED'));assert.ok(finished.values.includes(4),'completion is guarded by the claimed revision');}finally{h.restore();}});
test('provider 429 delays the durable job and global consumer without a hot loop',async()=>{const h=harness({rateLimit:true});try{assert.equal((await h.worker.processShopAudienceSync()).failed,1);assert.equal(h.calls.length,1);assert.ok(h.writes.some(w=>w.sql.includes('attempts=attempts+1')&&w.values.includes(7200)));assert.ok(h.writes.some(w=>w.sql.includes('SET nextRunAt=DATE_ADD')&&w.values.includes(7200)));assert.ok(!h.writes.some(w=>w.sql.includes('finishedAt=NOW')));}finally{h.restore();}});
test('a successful HTTP response without confirmed membership remains queued for retry',async()=>{const h=harness({rejectMembership:true});try{assert.equal((await h.worker.processShopAudienceSync()).failed,1);assert.ok(!h.writes.some(w=>w.sql.includes('finishedAt=NOW')));}finally{h.restore();}});

test('successful account activation queues the real address without an extra marketing confirmation',async()=>{
 const tasks=[],queued=[],confirmations=[];
 const user={pidUser:'CUS-test',userEmail:'buyer@example.com',userCid:'valid',userStatus:'AL1',createdAt:new Date()};
 const verification=load('lib/auth/verifyEmailAccount.ts',{
  'next/server':{after:fn=>tasks.push(fn),NextResponse:{redirect:url=>url.toString()}},
  '@/lib/auth/emailVerificationPolicy':{getEmailVerificationLinkStatus:()=> 'valid'},
  '@/lib/prisma':{prisma:{users:{findUnique:async()=>user,updateMany:async()=>({count:1})}}},
  '@/lib/marketing/contactLedger':{requestMarketingOptIn:async x=>confirmations.push(x)},
  '@/lib/marketing/cutover':{belongsToSesMarketing:()=>true},
  '@/lib/marketing/shopAudience':{queueShopAudienceSync:async email=>queued.push(email)},
  '@/lib/marketing/shopAudiencePolicy':{shopAudienceSyncEnabled:()=>true},
 });
 const req={nextUrl:new URL('https://www.sureimports.com/api/auth/email-verification?pidUser=CUS-test&cid=valid'),url:'https://www.sureimports.com/api/auth/email-verification'};
 assert.match(await verification.verifyEmailAccount(req,'legacy'),/account-verification-success/);
 assert.equal(queued.length,0,'provider/queue work occurs after response');
 for(const task of tasks)await task();assert.deepEqual(queued,['buyer@example.com']);assert.equal(confirmations.length,0);
});

function ledgerHarness(initial){
 let contact=initial,upserted=null;const sent=[],notifications=[];
 const ledger=load('lib/marketing/contactLedger.ts',{
  'next/headers':{cookies:async()=>({get:()=>null})},
  '@/lib/webinar/server':{rememberWebinar:async()=>{}},'@/lib/webinar/content':{WEBINAR_COOKIE:'cookie',WEBINAR_VIDEO_ID:'video'},
  '@/lib/email/xMail2':{default:async x=>sent.push(x)},
  '@/lib/prisma':{prisma:{marketing_contacts:{findUnique:async()=>contact,upsert:async input=>{upserted=input;return contact={...contact,...input.update}},update:async input=>contact={...contact,...input.data}}}},
  './brevoSync':{notifyMarketingConsentChange:async email=>notifications.push(email)},
 });
 return{ledger,sent,notifications,upsert:()=>upserted,contact:()=>contact};
}
test('requesting a popup subscription does not clear a withdrawal; approval does',async()=>{
 const withdrawn=new Date('2026-11-01T00:00:00Z');
 const h=ledgerHarness({id:1,email:'buyer@example.com',consentStatus:'OPTED_OUT',status:'UNSUBSCRIBED',unsubscribedAt:withdrawn});
 await h.ledger.requestMarketingOptIn({email:'buyer@example.com',source:'lead_capture_popup'});
 assert.equal(h.upsert().update.unsubscribedAt,withdrawn);assert.equal(h.notifications.length,0);
 const token=new URL(h.sent[0].xButtonLink).searchParams.get('token');
 assert.equal(await h.ledger.confirmMarketingOptIn(token),'CONFIRMED');assert.equal(h.contact().unsubscribedAt,null);assert.deepEqual(h.notifications,['buyer@example.com']);
});
test('test-only and complaint records are not reactivated by a popup submission',async()=>{
 for(const patch of [{consentStatus:'TEST_ONLY'},{consentStatus:'SUPPRESSED',complainedAt:new Date()}]){
  const h=ledgerHarness({email:'buyer@example.com',status:'ACTIVE',...patch});
  assert.equal((await h.ledger.requestMarketingOptIn({email:'buyer@example.com',source:'lead_capture_popup'})).status,'NOT_ELIGIBLE');assert.equal(h.upsert(),null);assert.equal(h.sent.length,0);
 }
});
