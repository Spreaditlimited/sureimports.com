const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const ts=require('typescript');
function load(file,deps={}){const mod={exports:{}};const code=ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true}}).outputText;new Function('require','module','exports',code)(id=>id in deps?deps[id]:require(id),mod,mod.exports);return mod.exports;}
const payout=load('lib/walletPayouts.ts',{'@/lib/prisma':{},'./walletReservations':{},'./walletLedger':{}});
const template=load('lib/email/temp/mailTemplate2.ts');
const api=load('lib/payoutRequestNotifications.ts',{'server-only':{},'@/lib/email/config/nodemailerConfig':{options:{}},'@/lib/email/temp/mailTemplate2':template,'./walletPayouts':payout});
let state,queue=Promise.resolve(),now=0,sent,failRecipient,failReceipt;
function reset(){now=0;sent=[];failRecipient=null;failReceipt=false;state={jobs:[{pidPayout:'PAYOUT_fixture',attempts:0,availableAt:0,leaseUntil:null,leaseToken:null,deliveredAt:null}],receipts:[],admins:[{userEmail:'Owner@example.test'}],request:{pidPayout:'PAYOUT_fixture',pidUser:'customer',amount:30000,reference:'payout_reference',status:'pending',createdAt:new Date('2026-12-03T10:00:00Z')},user:{userFirstname:'Fixture',userLastname:'Customer',userEmail:'customer@example.test'},financial:{walletBalance:30000,payoutStatus:'pending',debits:[]}};}
const tx={
 async $queryRaw(strings,...v){const sql=strings.join('?');
  if(sql.includes('FROM payout_request_notification_receipts'))return state.receipts.filter(x=>x.pidPayout===v[0]&&x.recipientHash===v[1]);
  if(sql.includes('FROM payout_request_notifications'))return state.jobs.filter(j=>(!sql.includes('pidPayout=?')||j.pidPayout===v[0])&&j.deliveredAt===null&&j.availableAt<=now&&(j.leaseUntil===null||j.leaseUntil<now)).sort((a,b)=>a.availableAt-b.availableAt).slice(0,1).map(x=>({...x}));
  throw Error(sql);
 },
 async $executeRaw(strings,...v){const sql=strings.join('?');
  if(sql.startsWith('INSERT IGNORE INTO payout_request_notification_receipts')){if(failReceipt)throw Error('Synthetic receipt failure');if(!state.receipts.some(r=>r.pidPayout===v[0]&&r.recipientHash===v[1]))state.receipts.push({pidPayout:v[0],recipientHash:v[1]});return 1;}
  if(sql.includes('SET leaseToken=?')){const j=state.jobs.find(j=>j.pidPayout===v[1]);Object.assign(j,{leaseToken:v[0],leaseUntil:now+300000,attempts:j.attempts+1});return 1;}
  if(sql.includes('SET deliveredAt=')){const j=state.jobs.find(j=>j.pidPayout===v[0]&&j.leaseToken===v[1]);if(j)Object.assign(j,{deliveredAt:now,leaseToken:null,leaseUntil:null,lastError:null});return j?1:0;}
  if(sql.includes("lastError='DELIVERY_RETRY_REQUIRED'")){const j=state.jobs.find(j=>j.pidPayout===v[1]&&j.leaseToken===v[2]);if(j)Object.assign(j,{availableAt:now+v[0]*1000,leaseToken:null,leaseUntil:null,lastError:'DELIVERY_RETRY_REQUIRED'});return j?1:0;}
  throw Error(sql);
 },
};
const db={...tx,payoutrequest:{findUnique:async()=>state.request},users:{findUnique:async()=>state.user},admin:{findMany:async({where})=>{assert.deepEqual(where.userStatus.in,['superadmin','L1']);return state.admins;}},$transaction(fn){const run=queue.then(async()=>{const before=structuredClone(state);try{return await fn(tx);}catch(e){state=before;throw e;}});queue=run.catch(()=>{});return run;}};
const deliver=async mail=>{if(mail.to===failRecipient)throw Error('Synthetic SMTP failure');sent.push(mail);};
const run=options=>api.deliverPayoutRequestNotifications(db,{deliver,...options});

test('new request mail uses shared design, gross/fee/net amounts, customer, date and fixed review link',async()=>{
 reset();const before=structuredClone(state.financial);const result=await run();assert.deepEqual(result,{delivered:1,failed:0});assert.equal(sent[0].to,'owner@example.test');assert.match(sent[0].subject,/30,000/);assert.match(sent[0].html,/sureimports-standard-email-template/);assert.match(sent[0].html,/sureimports-email-design-v2/);for(const value of ['Fixture Customer','customer@example.test','30,000','600','29,400','PAYOUT_fixture','2026-12-03T10:00:00.000Z','https://admin.sureimports.com/dashboard/payout-requests/requests'])assert.ok(sent[0].html.includes(value));assert.match(sent[0].text,/does not approve or send/);assert.deepEqual(state.financial,before);
});
test('repeated and overlapping workers do not routinely resend a delivered notice',async()=>{
 reset();await Promise.all([run(),run()]);await run();assert.equal(sent.length,1);assert.equal(state.receipts.length,1);assert.notEqual(state.jobs[0].deliveredAt,null);assert.equal(state.jobs[0].attempts,1);
});
test('temporary SMTP failure retains job and retries with stable message identity',async()=>{
 reset();failRecipient='owner@example.test';let result=await run();assert.deepEqual(result,{delivered:0,failed:1});assert.equal(state.jobs[0].deliveredAt,null);assert.equal(state.jobs[0].availableAt,60000);await run();assert.equal(state.jobs[0].attempts,1);now=60001;failRecipient=null;await run();assert.equal(sent.length,1);assert.equal(state.jobs[0].attempts,2);assert.match(sent[0].messageId,/payout-request-PAYOUT_fixture/);
});
test('per-recipient receipts avoid resending successful mail when another recipient fails',async()=>{
 reset();state.admins.push({userEmail:'second@example.test'});failRecipient='second@example.test';await run();assert.equal(sent.length,1);assert.equal(state.receipts.length,1);assert.equal(state.jobs[0].deliveredAt,null);now=60001;failRecipient=null;await run();assert.deepEqual(sent.map(m=>m.to),['owner@example.test','second@example.test']);assert.equal(state.receipts.length,2);assert.notEqual(state.jobs[0].deliveredAt,null);
});
test('superadmin recipients are normalized/deduplicated; browser/customer address is never used',async()=>{
 reset();state.admins.push({userEmail:' OWNER@example.test '},{userEmail:'invalid'});state.user.userEmail='attacker@example.test';await run();assert.deepEqual(sent.map(m=>m.to),['owner@example.test']);
});
test('no configured recipient or missing customer/request retains the notice for recovery',async()=>{
 for(const missing of ['admins','user','request']){reset();if(missing==='admins')state.admins=[];else state[missing]=null;const result=await run();assert.equal(result.failed,1);assert.equal(sent.length,0);assert.equal(state.jobs[0].deliveredAt,null);}
});
test('a crashed worker lease expires; receipt failure cannot lose a pending job',async()=>{
 reset();state.jobs[0].leaseUntil=300000;state.jobs[0].leaseToken='crashed';await run();assert.equal(sent.length,0);now=300001;failReceipt=true;await run();assert.equal(state.jobs[0].deliveredAt,null);assert.equal(state.jobs[0].lastError,'DELIVERY_RETRY_REQUIRED');now+=3600001;failReceipt=false;await run();assert.notEqual(state.jobs[0].deliveredAt,null);
});
test('retries continue after five failures and backoff is capped at an hour',async()=>{
 reset();failRecipient='owner@example.test';for(let i=0;i<8;i++){await run();assert.equal(state.jobs[0].deliveredAt,null);assert.ok(state.jobs[0].availableAt-now<=3600000);now=state.jobs[0].availableAt+1;}failRecipient=null;await run();assert.equal(sent.length,1);assert.equal(state.jobs[0].attempts,9);
});
test('immediate send targets only its new request; an already-cancelled request is reported accurately',async()=>{
 reset();await run({pidPayout:'a-different-request',limit:1});assert.equal(sent.length,0);state.request.status='Cancelled';await run({pidPayout:'PAYOUT_fixture',limit:1});assert.match(sent[0].html,/Cancelled/);assert.equal(state.financial.payoutStatus,'pending');
});
test('customer-provided HTML is escaped in the shared email layout',()=>{
 reset();const mail=api.payoutRequestMail({...state.request,name:'<img src=x onerror=alert(1)>',email:'<script>evil</script>'});assert.ok(!mail.html.includes('<script>evil'));assert.ok(!mail.html.includes('<img src=x'));assert.match(mail.html,/&lt;img/);assert.match(mail.html,/&lt;script&gt;/);
});
test('service fee cap remains NGN 2500 in request mail',()=>{
 reset();const mail=api.payoutRequestMail({...state.request,amount:200000,name:'Fixture',email:'fixture@example.test'});assert.match(mail.text,/2,500/);assert.match(mail.text,/197,500/);
});
