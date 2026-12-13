// Dry-run by default. --apply changes the live catalogue and needs owner approval.
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import { phoneEditorialCopy } from '../../lib/shop/phone-editorial.ts';

const require = createRequire(import.meta.url);
const { PrismaClient } = require('@prisma/client');
const baseline = require('../../lib/shop/phone-copy-baseline.json');
const apply = process.argv.includes('--apply');
const db = new PrismaClient();
const fingerprint = (text) =>
  createHash('sha256')
    .update(text || '')
    .digest('hex');

try {
  const ids = Object.keys(baseline);
  const before = await db.store.findMany({
    where: { pidProduct: { in: ids } },
    select: {
      pidProduct: true,
      productName: true,
      productCategory: true,
      productCondition: true,
      productStatus: true,
      productVisibility: true,
      productDescription: true,
      productFeature: true,
      productSpecification: true,
      updatedAt: true,
    },
    orderBy: { pidProduct: 'asc' },
  });
  if (before.length !== ids.length) {
    throw Error(`Expected ${ids.length} phone records; found ${before.length}`);
  }
  const changes = before.map((row) => {
    if (row.productCategory !== 'phone' || !row.productVisibility) {
      throw Error(`No longer a visible phone: ${row.pidProduct}`);
    }
    if (fingerprint(row.productDescription) !== baseline[row.pidProduct]) {
      throw Error(`Description changed since audit: ${row.pidProduct}`);
    }
    const copy = phoneEditorialCopy(row);
    if (!copy) throw Error(`No editorial copy: ${row.pidProduct}`);
    return { row, copy };
  });

  console.log(
    JSON.stringify(
      {
        mode: apply ? 'apply' : 'dry-run',
        records: changes.length,
        modelFamilies: new Set(changes.map(({ copy }) => copy.model)).size,
        samples: changes
          .filter(({ row }) =>
            /^(iPhone 13 128GB|Google Pixel 10 128GB|Samsung Galaxy Z Fold 7 256GB)/.test(
              row.productName || '',
            ),
          )
          .map(({ row, copy }) => ({
            id: row.pidProduct,
            name: row.productName,
            description: copy.description,
            features: copy.features,
          })),
      },
      null,
      2,
    ),
  );
  if (apply) {
    fs.mkdirSync('.catalogue-backups', { recursive: true });
    const backupPath = `.catalogue-backups/phone-editorial-${Date.now()}.json`;
    fs.writeFileSync(backupPath, JSON.stringify(before, null, 2), {
      mode: 0o600,
    });
    await db.$transaction(
      async (tx) => {
        for (const { row, copy } of changes) {
          const updated = await tx.store.updateMany({
            where: {
              pidProduct: row.pidProduct,
              productDescription: row.productDescription,
              productFeature: row.productFeature,
              productSpecification: row.productSpecification,
            },
            data: {
              productDescription: copy.description,
              productFeature: copy.features,
              productSpecification: copy.specifications,
              updatedAt: new Date(),
            },
          });
          if (updated.count !== 1) {
            throw Error(`Concurrent edit detected for ${row.pidProduct}`);
          }
        }
      },
      { timeout: 120_000 },
    );
    console.log(
      `Updated ${changes.length} phones; private backup: ${backupPath}`,
    );
  }
} finally {
  await db.$disconnect();
}
