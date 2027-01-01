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

## Outside-agent fee placement

Global consolidation and checking fees belong in admin System Settings. They apply only to a customer's nominated shipper in China. Standard consolidation and checking remain free for both procurement and shipping-only orders shipped by Sure Imports.

Forwarding is an actual cost on the individual nominated-shipper dispatch, recorded by the warehouse manager (or Super Admin). There is no global forwarding default. Each quote combines the current two configured fees, that dispatch's forwarding cost and any reviewer-entered additional charges. Missing forwarding costs block a new quote; explicit zero is allowed. A settings revision check prevents issuing against stale rates. Once quoted, costs follow the existing change/acceptance/payment process; issued quotes are never recalculated from later settings. The retired database column is preserved for historical compatibility and is not read or updated by this workflow.

## Standard shipment preparation

The normal warehouse screen is “Prepare shipment”. It reads the original request's country and shipping service for both procurement and Ship With Us, and includes the remaining accepted goods without asking staff to recreate the route. Nigeria arrivals default to Sure Imports Lagos office. Nigeria/Ghana sea services use CBM, and configured overseas weight services retain KG. Unavailable original routes require an explicit alternative; the interface never substitutes the first air service.

A separate “Change method, split goods or use another agent” control reveals exceptions. Split/change mode allows a different configured air/sea service and per-item quantities. Outside-agent mode alone reveals the China agent, handover address and order-specific forwarding cost. Both exceptions record the customer request/agreement. The server rejects a different service submitted as the original arrangement. These refinements preserve receipt review, quotes, payment timing and dispatch checks. No production data or fees are changed by local preview tests.

### Expected products and supplier parcels (local, January 2027)

- The public and dashboard Ship With Us forms collect structured product names, total quantities and specifications. Tracking is not required at request creation. Product and warehouse-workspace inserts are in the request transaction.
- The customer records **Supplier has shipped** in the dashboard, selecting products/quantities and supplying courier and required supplier tracking. Partial dispatches and multiple suppliers are supported. Existing requests can add their product list before their first recorded supplier dispatch. No products or tracking are inferred from historical notes.
- Procurement retains its existing assigned-buyer supplier dispatch and warehouse receipt checks. New/edited buyer dispatches require tracking; historic no-tracking records remain readable.
- Warehouse arrivals select a recorded parcel and its products. The server takes supplier, tracking and product names from stored records, rejects foreign/duplicate product selections and caps cumulative received quantities at the parcel quantity. Quantities from other arrivals are shown before entry. Editing excludes only the edited receipt from the sum.
- Customer parcel corrections/cancellations are allowed before receipt. Once any arrival exists, dispatch details and their dispatched product definitions are locked. Cancellation remains in the append-only event history. New arrivals notify the customer that inspection is under way, while photos/details stay private until publication for review.
- New final receipt checks require all expected products to pass inspection and every supplier parcel to be fully received, as well as the existing customer-confirmation requirements. Legacy documents without structured expectations retain their prior final-check rules.
- Customer supplier-dispatch forms use manual tracking entry only. Multiple independent parcel forms can be open together; saving one preserves the others. Each tracking number is a separate saved parcel, including separate consignments from the same supplier or partial quantities of one product.
- Admin label scanning is optional and lazy-loaded: ZXing reads barcodes; Tesseract reads printed text in the browser as fallback. Label photographs are not uploaded or retained. First-time OCR downloads its worker/language assets. Extracted values always require explicit confirmation; matching removes spaces/hyphens/case only and never guesses ambiguous OCR digits. Manual entry remains available.
- No schema migration is needed; optional fields use the existing versioned warehouse document and revision lock. Main/admin share matching policy, scanner and form files. Existing service permissions govern all actions; warehouse staff cannot alter customer expectations or act as the buyer.

### Public Ship With Us account creation (local, January 2027)

- A new guest submits contact details, explicit country of residence, configured destination/service, measurement and expected products. The account, request, warehouse workspace and password-setup outbox entry commit in one transaction. An insert failure rolls everything back.
- A fresh account receives an HttpOnly, SameSite=Lax session (Secure in production) and opens its own warehouse dashboard immediately. The existing password-setup route activates the account using a single-use, expiring 48-hour token; no password or setup token is returned in the API JSON or warehouse event payload.
- Signed-out existing accounts must authenticate. The browser preserves the shipment draft, uses the existing login/resume mechanism, and submits a fresh CAPTCHA afterwards. Entering an existing email never grants its session or attaches a guest request to it.
- A stable per-form UUID produces an owner-bound request reference and payload fingerprint. Authenticated retries return the same request; changed payloads under the same key are rejected. Concurrent guest submissions cannot claim the account created by the other request.
- Password-setup notifications use the durable warehouse outbox with the existing retry/review rules. Expired or already-used setup links cancel queued notices. The main and admin workers share the same implementation. On release, deploy the updated admin worker before enabling the public main-site flow so an older worker cannot consume setup notifications as ordinary updates.
- Production account/shipping emails are enabled by the normal production runtime. Local previews keep delivery disabled unless explicitly enabled; database tests inject a stub transport. No real email is sent to synthetic test accounts.
- Verified with isolated database tests (creation, existing-email protection, concurrent requests, rollback, replay, private fields, queued mail, expiry and single-use password activation), local HTTP submission/session/dashboard checks, and a real Safari form submission. The new customer reached the shipment directly with its account-ready message and tracking controls. Desktop/mobile navigation use the same ordered list.

### Product-specific inspection records (local, January 2027)

- Each newly received product is saved as its own warehouse receipt, even when several products share one supplier tracking number. A later partial quantity gets a separate receipt. New grouped receipts are rejected by the server; an existing receipt cannot acquire additional product lines.
- Record product arrivals now contains independent product cards. Each card has its own quantities, notes, Take a photo / Upload photos, selected-image previews, removal controls and save button. Drafts use stable keys: saving/removing one leaves the others intact. The shared parcel picker selects the source for new cards; existing cards retain their own visible parcel identity. Changing a tracking search clears the selection without discarding cards.
- Photos bind to the saved receipt ID; partial-upload retries retain that ID and upload only remaining files. Selecting photos locks the product selector until those photos are removed. Each product has its own publication, confirmation/flag and reviewer-override state. Confirmation of one product never confirms other products or later deliveries.
- Procurement sync creates a separate inspection record per product within a supplier parcel. Changes to one product do not reset another product's photos or confirmation. Earlier grouped receipts retain their IDs, photos, allocations and grouped review; evidence is never arbitrarily redistributed.
- Verified: 40 warehouse unit checks; isolated product/photo/review/partial-arrival tests; warehouse shipping/payment/change workflow; external-handover workflow; customer parcel ownership and quantity limits; procurement operations regressions; main/admin TypeScript checks. Safari desktop and 390px mobile inspection showed two independent product/photo/save cards. A local preview image appeared only in its selected product's card and was removed without uploading it to storage.

### Outstanding quantities and explicit supplier overdelivery (local)

- New-arrival pickers show only products with physically outstanding quantities for the selected parcel. Private inspections and failed-inspection units still count as received; another parcel's receipts never reduce this parcel's remaining quantity. Fully received parcels disappear from normal entry, while saved inspection records remain available for review/editing.
- The server independently enforces the quantity limit under the workspace revision lock. Supplier overdelivery is an explicit exception: a manager must confirm physical receipt and supply a reason. The server calculates the excess and stores its quantity, authenticated admin ID and timestamp on that product's inspection line. Caller-supplied excess counts or actor details are ignored.
- Fully received products can be selected only through the separate overdelivery path. Stale normal drafts remain visible with a completion notice and cannot be saved as normal arrivals. Original customer expectations and supplier declarations are not increased by recording actual extra goods. Customer photo review/confirmation remains required before dispatch.
- Confirmed extras cannot manufacture additional replacement allowance. Idempotent saves include the overdelivery confirmation in their fingerprint, so changing the reason on a retried save cannot silently rewrite the audit.
- Verified with decimal, partial-arrival, private/rejected-goods, cross-parcel, explicit-confirmation, unchanged-declaration and audit tests. Safari verified a real local test parcel with cables received 60/60: normal entry offered only its 20 outstanding phone stands; the exception path revealed confirmation/reason inputs for an extra cable. No exception was saved from the browser.

### Receipt totals and warehouse-level tracking lookup (local)

- The walkthrough shipment SL1798820366463207CC03E65 was originally generated by the HTTP test fixture with expected quantities 100 cables / 50 stands, but only a 60 / 20 supplier parcel. The owner confirmed this walkthrough should expect 60 / 20. Only that isolated local record was corrected, under a revision lock, with a SYSTEM audit event. Its three arrivals and two photos were preserved. The HTTP walkthrough fixture now starts at 60 / 20; separate partial-dispatch integration fixtures retain their own intentional larger expectations.
- Staff see expected, supplier-dispatched, physically received and passed-inspection quantities per product. Request-level missing quantities are distinguished from a completed recorded parcel. The final check shows the actual blocker and remains disabled while quantities, customer reviews or open issues are unresolved. Refresh clears stale errors after a successful snapshot load.
- Arrival entry now uses only the expected-parcel dropdown. Manual supplier-tracking search and the scanner were removed from that form. All warehouse records has supplier-tracking search and the optional existing barcode/OCR scanner instead.
- List search is server-side, debounced and applied before the 100-result limit. It searches references/titles plus staff-only supplier parcel, receipt and procurement-dispatch tracking, ignoring case/spaces/hyphens for tracking. Existing service scopes and customer ownership remain in the SQL filter. Only tracking strings are returned as list metadata; internal warehouse/procurement documents are not exposed. No schema migration is needed.
- Verified with 44 warehouse unit tests, isolated receipt/overdelivery tests, a database search test using more than 100 newer rows, normalized tracking, procurement tracking, owner/service restrictions and literal wildcard/injection cases. Local HTTP search found the walkthrough and returned corrected 60 / 20 totals. Safari search found it by SF1234567890, and its detail view showed all expected units received with three customer reviews still pending.
# Direct Ship With Us quotes — 1 January 2027

Ship With Us no longer requires a separate reviewer to price and approve a warehouse shipment. The warehouse manager records the final billable KG/CBM and any additional RMB charges, with a reason for each charge, then issues the quote directly. `issue_dispatch` saves and quotes atomically and queues the customer notification in the same transaction. Existing draft shipments can be issued without being recreated. Customer acceptance is still required before dispatch, alongside the existing receipt/inspection checks.

The server uses the active shipping plan and system exchange rates; Nigeria sea shipping uses the configured NGN/CBM quotation rate. Standard consolidation and checking remain free when Sure Imports ships the goods. Outside-shipper quotes use configured RMB consolidation/checking fees plus the order’s actual forwarding cost. Invalid rates, extra charges, allocations, or permissions roll back the complete operation. Quoted plans are locked against repeat issue. The issued quote retains its rate description, exchange-rate snapshot, actor and audit event.

Nigeria Ship With Us shipments can move after customer agreement without prepayment; payment remains due after Lagos arrival before collection/onward release. Outside-shipper fees remain payable before handover. This change does not reprice procurement orders or replace their existing upfront-payment reconciliation, nor create an invoice or payment a second time. Shipment summaries combine allocations sharing the same declared product ID while preserving every underlying arrival and allocation.
