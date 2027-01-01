# China warehouse: receipt, inspection and dispatch

Owner decisions, 1 January 2027:

- Each arrival is recorded immediately, including partial arrivals, quantities, inspection and images (no videos).
- Customers see receipt progress and images in their dashboard and receive email updates. Their confirmation or flag is retained.
- Dispatch requires customer confirmation. A reviewer may override only with a recorded agreement and reason; this never conceals a customer flag.
- Warehouse records final billable measurement and additional charges before dispatch.
- One order may contain several air/sea consignments. Plan changes affect only undispatched allocations.
- Outside-shipper handling/checking fees are configurable, initially unset. The reviewer issues an agreed quote before release.
- Fees are entered in RMB. Each issued charge stores its RMB basis, system NGN-per-RMB and RMB-per-USD rates and the converted amounts. Rate changes do not rewrite issued charges.

## Audit of the existing application

The procurement operations store already supports supplier dispatch allocations, partial receipt checks, accepted quantities, discrepancies, resolution notes and final KG/CBM. Only warehouse sign-off releases the buyer. Every operational mutation writes an operation event and unified admin activity entry. These records must remain the source of procurement receipt quantities.

The existing notification queue targets staff only. Ordinary receipt updates do not currently create customer notifications. Customer order detail has no receipt-photo/approval interface. The shipping-only request stores a description, expected shipments and one shipping plan/measurement, rather than line-level receipts. Both procurement and shipping-only currently assume one outbound shipping method.

Source: sibling admin `lib/procurement/operations-store.ts`, `operations-policy.ts`, `operations-notifications.ts`, `app/(dashboard)/dashboard/procurement/components/OperationsPanel.tsx`; main customer order detail and Prisma shipping_only model. Code inspection is not a live end-to-end confirmation.

## Sequence and invariants

1. **Received:** warehouse checks a supplier arrival against ordered goods. Save partial arrivals without declaring the order complete. Procurement quantities stay in existing operations; shipping-only gains parcel/item receipts linked to its request. Record who checked each version and when.
2. **Ready for customer review:** publish receipt quantities, customer-safe inspection notes and image-only evidence. Private images use authenticated access. Each evidence update creates a new review version; old customer approval cannot approve new photos/quantities.
3. **Customer response:** Confirm goods / Flag a problem. A flag requires a reason, blocks dispatch and notifies reviewers/warehouse. Resolution requires a new customer review or a documented reviewer override with the agreement channel/date/reference. Do not silently clear flags.
4. **Prepare dispatch:** allocate accepted, confirmed quantities into air/sea consignments. Never over-allocate or reuse dispatched quantities. Each consignment retains its own route, rate snapshot, KG/CBM, tracking and dispatch date. Nigeria/Ghana sea use CBM; KG routes use configured chargeable-weight policy.
5. **Charges:** warehouse proposes measurement and itemised extra costs; reviewer approves customer charges. Do not let a warehouse edit silently debit wallets or create a second payment. Use the existing invoice/payment ledger for amounts due and reconciliation. Extras have a description, RMB basis and FX snapshot. Refunds follow the existing refund process.
6. **Release:** require accepted quantities, completed review, no open flags, valid final measurement, customer-accepted charges and the applicable payment timing below, and destination/tracking. The warehouse records dispatch; the system does not infer dispatch from receipt completion.
7. **Change plan:** version requested changes; recalculate only undispatched allocations and show any balance/refund before acceptance. Preserve original paid estimates. Permit mixed -> all-air/all-sea only for remaining goods, subject to route eligibility (e.g. restricted batteries).
8. **External shipper:** record the customer's request, shipper details, itemised handling/checking/forwarding quote and acceptance. Fees must be configured or explicitly quoted, never assumed zero. Require settlement before handover, customer review, handover evidence and an acknowledgement/tracking reference. Complete Sure Imports' responsibility as handed to nominated shipper, not delivered to Nigeria.

## RMB fee settings and conversion

Use RMB as the base for consolidation, inspection/checking and outside-shipper forwarding fees. Settings must distinguish **unset** from an explicit zero. Standard consolidation for customers shipping through Sure Imports remains free; changing shipper uses the separately agreed outside-shipper fee schedule.

A quote stores its settings revision, line quantities, RMB amounts, `exNairaToYuan` (NGN per RMB) and `exYuanToDollar` (RMB per USD). NGN = RMB × NGN-per-RMB; USD = RMB ÷ RMB-per-USD. Use decimal arithmetic with rounding only at final currency totals. Reject missing/zero rates instead of guessing. Record the displayed currency and customer acceptance. Once issued/accepted, lock that quote's FX; subsequent changes require a replacement quote with a visible reason and acknowledgement, never an overwrite.

The administrative fee schedule and a particular customer's bill are separate records. No default fee is invented during setup. A proposed extra charge is not a paid charge, and changing an invoice is not another payment.

## Communications and storage

- Transactional outbox created in the same DB transaction as each customer-visible event. Stable event/recipient keys prevent duplicate sends.
- Keep recipient, template/version, safe payload, provider message ID, attempts and delivery state. Distinguish queued, accepted, delivered, failed and uncertain.
- A failed email does not roll back a valid warehouse receipt. Dashboard timeline remains the source of truth and exposes the update even when email fails.
- Store photo metadata, uploader, receipt/revision and image identifier. Allow camera capture or file selection, image-only type/signature validation, count/size limits and EXIF removal. Do not accept arbitrary remote URLs or videos. No unauthenticated public inspection image URLs.
- Append-only events for changes, approvals, flags, overrides, quote acceptance and dispatch. Optimistic revision checks prevent concurrent overwrites.
- Internal buyer costs, staff contacts and finance notes remain excluded from customer payloads. Buyers continue to see no customer email/phone.

## Permissions and rollout

Extend assignable warehouse access in the existing admin service registry and Manage/Add Admin. Server mutations must enforce warehouse vs reviewer vs customer ownership. Test revocation immediately and do not give buyers reviewer powers.

Build additive migrations and verify against the isolated preview with synthetic orders. Preserve the owner's previous decision that old approved procurement orders remain on their legacy workflow. No forced reapproval/reconciliation of old paid records. Production changes and Git deployment require the owner's specific release approval.

## Acceptance tests

Partial arrivals; wrong quantities/colour; replacement arrival; image validation; private image ownership; duplicate submit; receipt change after approval; unresolved customer flag; reviewer override history; email failure/retry/uncertain delivery; split quantities; route change before and after dispatch; CBM versus KG; rate snapshot stability; unset handling fees; charge settlement/refund; external handover; role denial/revocation; mobile camera/gallery and desktop image review.

## Payment timing confirmed by owner

- Buy from Chinese Websites: the reconciled shipping balance is available for payment as soon as it is issued. Customers may pay before or after arrival. An unpaid balance never blocks air or sea dispatch or shipment movement; it must be settled before collection or onward delivery. Estimated shipping paid with the original order is preserved.
- Nigeria Ship With Us: agree actual charges in China, dispatch, and collect payment after Lagos arrival. Keep the invoice as a draft before arrival. Settlement is required before collection or onward delivery.
- Other Ship With Us destinations retain their existing advance-payment policy.
- Handover to a customer's nominated shipper in China requires payment of agreed consolidation, checking and forwarding fees before handover.
