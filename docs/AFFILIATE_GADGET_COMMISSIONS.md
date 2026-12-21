# Retail gadget affiliate commissions

Owner decisions, 19 December 2026: new eligible retail purchases earn **NGN 10,000 per phone, laptop, watch or tablet**. Accessories are excluded. Existing recorded commissions retain their original amounts. This implementation is prepared locally; production activation requires a separately approved release.

## Calculation and attribution

- Preserve the existing `PHONES_AND_LAPTOPS` service identity and historical ledger relationships. Its display name becomes “Phones, laptops, watches & tablets”.
- Keep the fixed NGN rate in the admin-managed service configuration. The calculation multiplies that rate by the eligible device count, including multiple units on one line and mixed-device orders.
- Store `GADGET`, the qualifying quantity and the unit commission rate on each new conversion. An order with two phones and one watch earns NGN 30,000.
- Eligible categories come from server-priced checkout snapshots. Excluded items cannot inflate either the device count or eligible merchandise amount.
- Existing customer ownership, self-referral exclusions, unique payment/order keys, refund reversals remain in effect; the new automatic-release policy is documented in `docs/affiliate-automatic-release/RELEASE.md`. Existing conversions are returned as duplicates without repricing them.
- Gadget commissions apply only to Nigeria retail purchases and are paid in NGN. Non-NGN gadget rates are disabled without deleting their historical configuration or changing recorded commissions. USD commissions for other services remain available.

## Payment completion and retries

`processShopEffects` records the count only after checkout is paid. Missing configuration and other non-attribution failures retain the pending work marker; receipts and the successful payment are unaffected. No-attribution and accessory-only orders finish without a commission.

New Pay Small Small plans use the catalogue price and save a server-priced quote. A browser cannot lower the amount or create another customer's plan. Claims require a signed-in, same-origin POST. They retain the plan reference, quantity and category in the payment record. The sale quantity matches the claimed plan. Plan ownership, product, amount and current state are checked, with a transaction lock preventing concurrent claims of the same plan. A commission outage leaves the paid purchase successful and queues its commission as `GADGET_PENDING`.

Saved server quotes retain their price when the catalogue later changes. Older plans without that quote are accepted only when their amount still matches the current catalogue price times quantity; a mismatch asks for staff verification before any debit. No existing plan is silently repriced. Review this behavior before releasing the installment changes.

The existing 15-minute checkout reconciliation job processes up to 12 queued gadget claims per run. `payments_gadget_affiliate_queue_idx` supports the queue lookup. Old payment rows without the new marker are not automatically backfilled or repriced.

## Approved-release sequence

1. Obtain express approval for the release. Reconcile current live deployment commits with Git, preserve unrelated work, and run the relevant tests/build.
2. Check whether `payments_gadget_affiliate_queue_idx` exists; apply `prisma/migrations/20261219220000_gadget_affiliate_queue/migration.sql` once if absent. No commission ledger rewrite is required.
3. Deploy committed code through the production Git branch and hosting Git integration. Verify the exact Git commit and READY status.
4. Run the rate configuration script in read-only mode against the intended production database. Review the existing service/rate and private backup destination, then run `scripts/affiliate/configure-gadget-rate.cjs --apply-approved-release --backup=<absolute private file outside the repository>` only within that approved release.
5. The script changes the NGN rate and service description/basis together and disables non-NGN gadget rates, using AUTOMATIC/14-day availability and retaining historical rate amounts. It writes a private before-state and rejects concurrent configuration edits. It does not update existing conversion amounts or statuses, or rates belonging to other services.
6. Verify the admin-managed service displays NGN 10,000 and `PER_ELIGIBLE_GADGET`. Affiliate dashboard/resources read this shared configuration, so their rate/name update without an affiliate-site source deployment.
7. Confirm retry work is being processed, inspect new conversion quantity/rate/status, and retain the private before/after evidence. Do not create a live payment or payout merely to test the release.

During the code/configuration handover, the new calculation refuses the old `QUALIFYING_PAYMENT` basis and keeps attributed orders pending for retry. It never multiplies the old NGN 20,000 rate. Existing recorded conversions remain unchanged.

## Verification

Unit/workflow tests cover all four categories, accessory exclusion, multiple quantities, saved rates, existing-credit preservation, missing configuration, attribution, duplicate notifications, installment claim validation and retries. The guarded local MySQL audit additionally verifies concurrent retries create exactly one shop credit and one installment credit, with outbound emails and payment/payout provider calls disabled.

```sh
node --test tests/gadget-commissions.test.cjs tests/shop-checkout.test.cjs tests/affiliate-signed-in-attribution.test.mjs tests/affiliate-reversal-policy.test.mjs
```

This rule covers the retail shop and completed Pay Small Small purchases. Wholesale quote/procurement commissions use their separate workflows; this change does not establish a new wholesale per-device promise.
