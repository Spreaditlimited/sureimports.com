# Supplier delivery charges

Each customer order uses one currency for product prices and supplier delivery charges. A delivery charge is the total for the product line, independent of its quantity. For a shared delivery, enter the charge on one line and zero on the others.

- Zero means free delivery.
- Blank means the buyer must confirm the charge. It is not labelled free and does not prevent initial payment. Only known charges enter the initial total; confirmed differences are reconciled later.
- Purchasing fees apply to product value, not supplier delivery charges.
- Existing paid orders retain their historical paid totals, rate snapshots and original delivery basis.
- Saved orders without delivery details show “To be confirmed”; the old flat US$5 is not added to new estimates.

## Database and release

Apply `prisma/migrations/20270102160000_procurement_domestic_delivery/migration.sql` before deploying the website/admin code. It creates one additive table with a cascading foreign key to the order. No core product/order columns are removed or rewritten. Reads tolerate an absent table for historical data; writes require the migration.

The table is managed with parameterised SQL, following the existing procurement operations pattern. Do not use `prisma db push` to apply this change. Back up and inspect the target database before applying the migration.

Product creation/edit and delivery changes share a transaction and lock the order. Saved delivery changes also update the order timestamp used by checkout concurrency checks. Merge operations preserve product-specific charges and enforce compatible order currencies.

Code deployment requires the owner's express approval for the specific release, committed Git pushes and the hosting provider's Git integration. Reconcile the live commit before release. The owner approved this release on 2 January 2027. The production migration was applied and schema verification passed before the Git deployment; no existing order or payment rows were written.

## Checks

`node --test tests/procurement-domestic-delivery.test.cjs tests/public-procurement-flow.test.cjs tests/procurement-confirmed-shipping.test.cjs`

`node tests/procurement-domestic-delivery.database.cjs` is guarded to the isolated local preview database. It creates and removes synthetic fixtures, checks rollback, optional/zero charges, currency rejection, paid-order locking, timestamps and buyer snapshots. It must never be repointed to production.
