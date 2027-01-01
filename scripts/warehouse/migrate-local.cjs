// Local only: deliberately refuses every production target.
require('../group-buy/local-db.cjs');
const fs=require('node:fs'),{PrismaClient}=require('@prisma/client');
const db=new PrismaClient();
(async()=>{const sql=fs.readFileSync('scripts/warehouse/receipt-dispatch.sql','utf8');for(const statement of sql.split(';').map(s=>s.trim()).filter(Boolean))await db.$executeRawUnsafe(statement);console.log({localOnly:true,warehouseTablesReady:true});console.log(await db.admin.findMany({where:{pidUser:{startsWith:'LOCAL_'}},select:{pidUser:true,userFirstname:true}}));})().catch(e=>{console.error(e.code||e.message);process.exitCode=1;}).finally(()=>db.$disconnect());
