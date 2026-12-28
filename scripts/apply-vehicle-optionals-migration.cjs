const fs=require('node:fs'),path=require('node:path'),{createHash,randomUUID}=require('node:crypto');const {PrismaClient}=require('@prisma/client');
const name='20261228150000_vehicle_optional_extras';
const sql=fs.readFileSync(path.join(__dirname,'../prisma/migrations',name,'migration.sql'),'utf8');
if(!process.argv.includes('--apply')){console.log('Dry run: adds nullable vehicle_orders.selectedOptions JSON; existing orders, payments and catalogue rows unchanged.');process.exit(0);}
const raw=process.env.DATABASE_MIGRATION_URL||process.env.DATABASE_URL;if(!raw)throw Error('Database connection missing');const u=new URL(raw);const cert=u.searchParams.get('sslcert');if(cert)u.searchParams.set('sslcert',path.resolve(cert));
const expected=process.env.DATABASE_URL ? new URL(process.env.DATABASE_URL) : null;
const local=['127.0.0.1','localhost'].includes(u.hostname)&&u.pathname==='/sureimports_cms_preview';
const production=process.argv.includes('--production')&&u.hostname==='195.35.29.41'&&u.port==='3308'&&expected&&u.pathname===expected.pathname;
if(!local&&!production)throw Error('Unexpected migration target; production requires --production and the verified Sure Imports database.');
const db=new PrismaClient({datasources:{db:{url:u.toString()}}});
(async()=>{
 const [column]=await db.$queryRaw`SELECT DATA_TYPE AS dataType FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='vehicle_orders' AND COLUMN_NAME='selectedOptions'`;
 const [record]=await db.$queryRaw`SELECT id,finished_at FROM _prisma_migrations WHERE migration_name=${name} AND rolled_back_at IS NULL LIMIT 1`;
 if(record&&!record.finished_at)throw Error('Unfinished migration; inspect before continuing.');
 if(!column){if(record)throw Error('Migration recorded but column missing.');await db.$executeRawUnsafe('ALTER TABLE `vehicle_orders` ADD COLUMN `selectedOptions` JSON NULL');}
 if(!record){const id=randomUUID(),checksum=createHash('sha256').update(sql).digest('hex');await db.$executeRaw`INSERT INTO _prisma_migrations(id,checksum,migration_name,started_at,finished_at,applied_steps_count) VALUES(${id},${checksum},${name},NOW(3),NOW(3),1)`;}
 console.log('Optional selections column verified and migration recorded. No existing order values changed.');
})().catch(e=>{console.error(e.code||e.message);process.exitCode=1}).finally(()=>db.$disconnect());
