require('./local-db.cjs');
const fs = require('fs');
const { PrismaClient } = require('@prisma/client');
const db = new PrismaClient();
(async () => {
  const tables =
    await db.$queryRaw`SELECT TABLE_NAME FROM information_schema.TABLES WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='group_buy_settings'`;
  if (tables.length) {
    const cols =
      await db.$queryRaw`SELECT COLUMN_NAME FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='group_buy_purchases' AND COLUMN_NAME='lastVerifiedAt'`;
    if (!cols.length)
      await db.$executeRaw`ALTER TABLE group_buy_purchases ADD COLUMN lastVerifiedAt DATETIME(3) NULL`;
    for (const [table, index, columns] of [
      [
        'group_buy_campaigns',
        'group_buy_campaign_idea',
        'suggestionId,visibility,publishedAt,createdAt',
      ],
      [
        'group_buy_purchases',
        'group_buy_payment_recovery',
        'status,lastVerifiedAt,createdAt',
      ],
      ['group_buy_outbox', 'group_buy_outbox_campaign', 'campaignId,status'],
    ]) {
      const existing =
        await db.$queryRaw`SELECT INDEX_NAME FROM information_schema.STATISTICS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME=${table} AND INDEX_NAME=${index}`;
      if (!existing.length)
        await db.$executeRawUnsafe(
          `ALTER TABLE ${table} ADD INDEX ${index} (${columns})`,
        );
    }
    console.log('Group Buy tables installed in the isolated preview.');
    return;
  }
  const sql = fs.readFileSync(
    'prisma/migrations/20261231090000_group_buy/migration.sql',
    'utf8',
  );
  for (const statement of sql
    .split(';')
    .map((s) => s.trim())
    .filter(Boolean))
    await db.$executeRawUnsafe(statement);
  console.log(
    'Installed additive Group Buy tables in isolated preview. Production unchanged.',
  );
})()
  .catch((e) => {
    console.error(e.message);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
