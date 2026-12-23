# Shop products on invoices

Implemented locally on 23 December 2026 across the website and admin repositories.

## Behaviour

Admins with Invoicing edit access can search available shop listings when creating an NGN invoice, select the exact variant, and set quantity and agreed unit price. Custom invoice items may coexist. Shop products cannot be combined with an invoice already linked to another service or quotation. Each product appears once; quantity covers multiple units.

The invoice stores product, price and warranty snapshots. Financial edits are blocked after the first payment. Only confirmed full payment creates the linked Shop Order. Both manual payment recording and approval of bank-transfer payment claims use the existing payment transaction and invoice row lock. Partial payments do not release goods. Repeated confirmations preserve the existing order and its fulfilment status.

No extra payment, wallet debit or checkout charge is created by conversion. The order links back to the original invoice. Existing order fulfilment, device/IMEI records, Fez delivery and customer order history use the linked store sales. Receipts reconcile custom items, invoice discount/tax and original payment references. Warranty claims use the saved purchase snapshot.

## Local review

- Create: http://localhost:3024/dashboard/invoicing/create
- Invoices: http://localhost:3024/dashboard/invoicing
- Shop orders: http://localhost:3024/dashboard/store-sales

The creation form places customer selection and products first, keeps totals and actions in a desktop side panel, and stacks them on mobile. Invoice header/payment instructions are collapsed until needed. Shared admin button classes, field sizes and theme colours are retained.

## Verification

The admin script `scripts/test-invoice-shop-local.cjs` is restricted to the isolated local preview database. It tests actual route handlers and database transactions while stubbing outgoing mail/provider calls. Thirteen checks cover permissions/search, draft snapshots, invalid products/currencies/quantities, stable edits, partial/final payments, financial locks, concurrent conversion, mixed-invoice receipts and branded PDFs, bank-claim replay, ordinary invoices and snapshot preservation. Fixtures are removed afterwards.

Existing invoice payment-claim and PayPal tests also pass (9 tests). Website and admin TypeScript checks, design foundation validation and production builds are checked separately. Desktop/mobile layouts are inspected in Chrome in light and dark themes.

## Database and release

The identical `20261223090000_invoice_shop_products` SQL migration is present in both repositories. It adds nullable product snapshot/order fields to invoice_items and the invoice_shop_orders table. Only the isolated local preview has been migrated. Production needs this specific additive migration once, before either application release, with the normal owner connection and checksum recorded in _prisma_migrations. Do not run all unrelated pending migrations blindly. Both applications then need regenerated Prisma clients and coordinated Git releases.

Production deployment remains subject to the owner's specific approval and Git-only deployment rules. No production data has been changed for this feature. Existing historical invoices are not automatically converted.
