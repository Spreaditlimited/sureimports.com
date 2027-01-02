# Supplier delivery regression review — 2 January 2027

## Change being checked

Optional supplier delivery totals per product line, using the order's one currency. Zero means free, blank means unconfirmed. Known charges replace the former flat US$5 in new estimates. International shipping remains estimated. Paid order snapshots remain fixed.

## Verification completed

| Area | Evidence |
| --- | --- |
| Public form | Safari desktop and 390 × 812 responsive review. Added two RMB products, one with zero delivery and one blank. Browser refresh preserved the draft. Saving created both products and opened the customer order. |
| Customer edit | Opened the blank-charge product, saved RMB 14 as its full delivery charge, and received successful update feedback. The order showed ₦3,220 at its configured RMB/NGN rate; quantity 20 did not multiply the delivery charge. |
| Optional charges | Blank remains “To be confirmed”, appears in the explanatory reconciliation notice and does not disable initial payment. Zero displays 0.00. No real payment was initiated. |
| Payment and pricing | 89 website tests passed across procurement suites: card verification/webhook, bank quotes, wallet accounting, recovery, frozen pricing, referral fees, minimum order, address rules, devices, kg/CBM calculations, statuses and public drafts. Payment-provider responses and outbound messages were simulated. |
| Admin operations | 39 focused admin tests passed: approval feedback, buyer claims and limits, access boundary, origin checking, costing, funding confirmation, parcel controls, fee policy and manual bank payments. |
| Database writes | Guarded isolated database tests passed: transaction rollback, blank versus zero, currency mismatch, paid-order locks, checkout timestamp changes, buyer snapshot preservation and cascading deletion. |
| Merging | Isolated database checks passed for charge preservation, unknown charges, idempotent retries and mixed-currency rejection without moving products. |
| Full operations workflow | Existing isolated buyer/funding/warehouse integration passed both with historical data and with new delivery documents. Covered multiple parcels, partial receipts, wrong goods, replacement goods, inspection issues, customer receipt confirmation, extra charges, KG/CBM/device routes, split air/sea routing and warehouse advancement. Original paid totals remained unchanged. Notification records were checked; outbound transports were stubbed. |

## Limits and release requirements

These checks do not replace a real payment-provider transaction or live courier dispatch. No customer emails or messages were sent. The admin preview connected to production was not used to create fixtures.

The additive migration was first tested in the isolated preview. Following owner approval on 2 January 2027, it was applied to production and verified before the Git deployment. No existing order or payment rows were changed. See [rollout instructions](procurement-supplier-delivery-rollout.md).
