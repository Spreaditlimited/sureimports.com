const test=require('node:test');const assert=require('node:assert/strict');const fs=require('node:fs');const ts=require('typescript');
function load(file,deps){const m={exports:{}};const code=ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;new Function('require','module','exports',code)(id=>id in deps?deps[id]:require(id),m,m.exports);return m.exports;}
function fixture(){const state={reserved:[],after:[],notices:[],pending:null,deliveryFails:false};class ShopError extends Error {constructor(message,status=400){super(message);this.status=status;}}class WalletFundsError extends Error{};
 const route=load('app/api/payout-request/create/route.ts',{
 '@/app/api/paystack/get-customer/[email]/route':{GET:async()=>Response.json({statusx:'WALLET_READY',transactionDetails:{totalAmount:100000}})},
 '@/lib/prisma':{prisma:{users:{findUnique:async()=>({pidUser:'customer',userEmail:'customer@example.test',bank_account_number:'0123456789',bank_account_name:'Fixture',bank_code:'001',bank_transfer_code:'RCP_fixture'})},payoutrequest:{findFirst:async()=>state.pending}}},
 'next/server':{NextResponse:Response,after:fn=>state.after.push(fn)},
 '@/lib/helpers/randomGenerator':{default:()=> 'fixture'},
 '@/lib/shop/auth':{shopUser:async()=>({pidUser:'customer'}),shopFailure:error=>Response.json({message:error.message},{status:error.status||500})},
 '@/lib/shop/policy':{ShopError},
 '@/lib/walletPayouts':{reserveWalletPayout:async input=>{state.reserved.push(input);return{...input,status:'pending',createdAt:new Date()};}},
 '@/lib/walletReservations':{payoutAmount:Number,WalletFundsError},
 '@/lib/payoutRequestNotifications':{deliverPayoutRequestNotifications:async(db,opts)=>{state.notices.push(opts);if(state.deliveryFails)throw Error('Fixture failure');}},
 });
 const request=body=>new Request('https://www.sureimports.com/api/payout-request/create',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});return{state,route,request};}
test('new request schedules email after success; SMTP failure does not turn it into a failed payout request',async()=>{
 const f=fixture();f.state.deliveryFails=true;const response=await f.route.POST(f.request({pidUser:'customer',amount:30000,notificationEmail:'attacker@example.test'}));assert.equal(response.status,200);assert.equal(f.state.reserved.length,1);assert.equal(f.state.after.length,1);assert.equal(f.state.notices.length,0);await f.state.after[0]();assert.deepEqual(f.state.notices,[{pidPayout:'PAYOUTfixture',limit:1}]);assert.equal(f.state.reserved[0].notificationEmail,undefined);assert.equal(f.state.reserved.length,1);
});
test('duplicate pending request and owner mismatch do not schedule new emails or reservations',async()=>{
 const f=fixture();f.state.pending={pidPayout:'existing',amount:30000};assert.equal((await f.route.POST(f.request({pidUser:'customer',amount:30000}))).status,400);assert.equal((await f.route.POST(f.request({pidUser:'other',amount:30000}))).status,403);assert.equal(f.state.after.length,0);assert.equal(f.state.reserved.length,0);
});
test('retry cron fails closed without its secret and does not depend on support notification flags',async()=>{
 const old=process.env.CRON_SECRET;let calls=0;const route=load('app/api/cron/payout-request-notifications/route.ts',{'@/lib/prisma':{prisma:{}},'@/lib/payoutRequestNotifications':{deliverPayoutRequestNotifications:async()=>{calls++;return{delivered:1,failed:0};}}});
 try{delete process.env.CRON_SECRET;assert.equal((await route.GET(new Request('https://www.sureimports.com/api/cron/payout-request-notifications'))).status,401);process.env.CRON_SECRET='synthetic-secret';assert.equal((await route.GET(new Request('https://www.sureimports.com/api/cron/payout-request-notifications',{headers:{authorization:'Bearer wrong'}}))).status,401);assert.equal(calls,0);assert.equal((await route.GET(new Request('https://www.sureimports.com/api/cron/payout-request-notifications',{headers:{authorization:'Bearer synthetic-secret'}}))).status,200);assert.equal(calls,1);}finally{if(old===undefined)delete process.env.CRON_SECRET;else process.env.CRON_SECRET=old;}
});
