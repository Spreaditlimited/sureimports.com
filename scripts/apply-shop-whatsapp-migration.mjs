import { PrismaClient } from '@prisma/client';
import { createHash, randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';

const name = '20261215120000_shop_checkout_whatsapp_number';
const sql = readFileSync(new URL(`../prisma/migrations/${name}/migration.sql`, import.meta.url), 'utf8');
const statement = sql.trim().replace(/;$/, '');
if (!/^ALTER TABLE shop_checkouts\s+ADD COLUMN whatsappNumber VARCHAR\(24\) NULL$/.test(statement)) {
  throw new Error('Unexpected shop WhatsApp migration SQL');
}

const db = new PrismaClient();
const checksum = createHash('sha256').update(sql).digest('hex');
try {
  const [column] = await db.$queryRaw`
    SELECT COUNT(*) AS count FROM information_schema.COLUMNS
    WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'shop_checkouts' AND COLUMN_NAME = 'whatsappNumber'
  `;
  const migration = await db.$queryRaw`
    SELECT checksum, finished_at, rolled_back_at FROM _prisma_migrations WHERE migration_name = ${name}
  `;
  const applied = migration.find((row) => row.finished_at && !row.rolled_back_at);
  if (applied) {
    if (applied.checksum !== checksum || Number(column.count) !== 1) throw new Error('Migration record and schema disagree');
    console.log('Shop WhatsApp migration is already applied and verified.');
  } else {
    if (migration.some((row) => !row.finished_at && !row.rolled_back_at)) throw new Error('Unfinished migration requires review');
    if (Number(column.count) !== 0) throw new Error('WhatsApp column already exists without a completed migration record');
    if (!process.argv.includes('--apply')) {
      console.log('Ready to add one nullable WhatsApp column to shop_checkouts. No existing checkout rows will be changed.');
    } else {
      const id = randomUUID();
      await db.$executeRaw`INSERT INTO _prisma_migrations (id, checksum, migration_name, started_at, applied_steps_count) VALUES (${id}, ${checksum}, ${name}, NOW(3), 0)`;
      await db.$executeRawUnsafe(statement);
      await db.$executeRaw`UPDATE _prisma_migrations SET finished_at = NOW(3), applied_steps_count = 1 WHERE id = ${id}`;
      console.log('Added shop_checkouts.whatsappNumber and recorded the completed migration.');
    }
  }
} catch (error) {
  console.error('Shop WhatsApp migration:', error instanceof Error ? error.message : 'Database error');
  process.exitCode = 1;
} finally {
  await db.$disconnect();
}
