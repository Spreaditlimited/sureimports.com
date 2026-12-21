# Shop device identifiers and receipts

Release prepared and approved on 21 December 2026. The additive migration has been applied to production after live Git commit reconciliation; application deployment proceeds through committed Git pushes. Operational verification and exact deployment SHAs are recorded in the private release report.

## Staff workflow

Open Store management → Store Orders → View specs. The phone identifiers panel has one physical-device entry per unit purchased. Staff explicitly choose one or two IMEIs and save all devices for that order item. Both 15-digit format and Luhn checksum are validated. IMEIs are globally unique across both slots and every order. An optimistic revision prevents overwriting a colleague's changes; edits have an append-only before/after audit record and staff ID.

The main-store status API locks the order rows, validates all phone devices, and updates the status in one transaction. Both arrival and final customer delivery are guarded. Device edits use the same row locks. Missing identifiers, invalid identifiers and conflicting assignments block saving/arrival; non-phone items do not require IMEIs. Historical order statuses are preserved. Existing Arrived orders need identifiers before their next arrival/final delivery update. No identifiers are guessed or backfilled.

Stored codes remain PAID → PROCESSING → SHIPPED → DELIVERED → COMPLETED, with display labels Paid → Processing → Shipped → Arrived → Delivered. DELIVERED means arrival in Lagos; COMPLETED means delivered to the customer. New PaySmallSmall claims start at PAID rather than bypassing fulfilment as COMPLETED. Prior claims retain their status.

IMEI recording is not NCC registration. No NCC API call, registration-status claim or public/third-party registration service has been added. Add any future approved integration as a separate audited registration workflow.

## Receipts

A purchase receipt groups the existing store-sale rows by their original order reference, retaining line quantities and historical prices. It verifies the original confirmed payment amount and owner. Invoice-paid orders reconcile against the fully paid invoice and its invoice-payment records, retaining the source invoice number. No payment, debit, receipt-payment ledger entry, stock movement or affiliate award is created by receipt generation.

Receipts have an immutable financial/customer snapshot and a unique order reference, so simultaneous downloads reuse one receipt number. Downloaded PDFs append current recorded IMEIs as fulfilment information. The original payment-time email may precede IMEI assignment; later dashboard downloads include saved identifiers. A changed identifier does not rewrite the financial snapshot or automatically resend an email.

Admin download requires store-management view access. Customer download resolves identity from the signed-in session and checks sale ownership. Both PDF routes are private/no-store. No public unguessable-token shortcut is used.

New checkout purchases receive the branded PDF attachment through the existing post-payment processor. PaySmallSmall purchases queue the same receipt delivery. A database email lease, sent flag and retry time protect against simultaneous sends and retain failed mail for the existing shop-checkouts cron. The recovery scan covers purchases created after the migration activation timestamp, avoiding mass email to historic customers. Historical purchases get downloadable receipts on request without an email request. SMTP acceptance followed by a database outage can still produce a retry, as with any non-transactional SMTP delivery; no exactly-once transport guarantee is claimed.

The PDF logo uses the source image's measured aspect ratio. Shared receipt/device helpers are mirrored between the main and admin repositories; keep them identical when changing them.

## Migration and release

`20261221120000_shop_devices_receipts` adds five tables: devices, globally unique IMEIs, device audit events, purchase receipts/email state, and an activation timestamp. It does not alter existing financial or order rows. The migration was tested on the isolated preview at 127.0.0.1:13317/sureimports_cms_preview and applied to production for the approved release. Before/after hashes confirmed that the imported customer orders and related financial records were unchanged.

Local verification:

```
node --env-file=.env.development.local scripts/apply-shop-devices-receipts-migration.cjs --apply
node --test --experimental-transform-types tests/shop-device-policy.test.mjs
node --env-file=.env.development.local scripts/test-shop-devices-local.cjs
```

The integration runner refuses production, uses clearly labelled QA fixtures with example.test addresses, mocks email transport, and verifies arrival blocking, dual identifiers, stale revisions, cross-slot duplicate rollback, owner checks, concurrent receipt generation, invoice-paid quantities, unchanged payments and email retry/lease behaviour.

Main and admin production builds, TypeScript, targeted ESLint, schema validation and design-foundation checks passed. Safari desktop and 390px mobile inspections verified the editor, mobile scrolling, saved revision feedback and PDF download. Production releases require owner approval, live commit reconciliation, additive migration before application activation, committed Git pushes and verification of each hosting deployment's exact Git SHA. Do not run a historical email backfill.
