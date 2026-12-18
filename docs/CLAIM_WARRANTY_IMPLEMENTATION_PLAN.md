# Claim Warranty — implementation plan for owner review

Original proposal revised 18 December 2026 after the shop/car admin interface review. **The owner subsequently approved implementation for retail phones and laptops. That scope is now implemented locally; see [local implementation and checks](WARRANTY_LOCAL_IMPLEMENTATION.md). No production migration, customer message, payment, Fez booking or deployment has been performed.**

The scope and decisions below are retained as the original planning record; the local implementation document describes what was actually delivered.

## Recommended approach

Build a dedicated warranty case system across **sureimports.com** and **admin.sureimports.com**, linked to the existing customer, sale and support conversation. A claim is a tracked service case for an individual device, not simply a contact form or a change to an order's delivery status.

Customers report a fault and see a clear timeline. The system checks known purchase facts, collects evidence, issues a claim reference and notifies the team. Staff decide eligibility, approve costs and coordinate the return. Fez handles approved domestic collection and redelivery where available. China transit and supplier repair or replacement have their own recorded stages. External services never decide warranty eligibility.

Current project position: shop/car content administration and its second interface refinement are implemented locally, with an isolated catalogue migration, and remain undeployed. Warranty is the next proposed implementation. Keep the warranty release independently reviewable; do not silently include the local CMS changes or unrelated marketing work in a warranty deployment.

Owner clarification later on 18 December: retail and wholesale phones have a **1-year warranty**. Refurbished retail phone promotions also highlight original screens; brand-new wholesale promotions emphasise warranty alone. This confirms the duration for wholesale phones, but not an extension of coverage to every fault or a new warranty starting when a reseller sells the phone onward.

## What the existing code already provides

| Finding | Implication |
| --- | --- |
| `store.warrantyPeriod` supports 3, 6, 12, 24 and 36 months. | Read the actual purchased product's promised coverage; do not impose a universal period. |
| `shop_checkouts` stores customer, payment, address and item data; successful checkout creates `store_sales` lines. | Link to the paid sale and specific unit; preserve compatibility with older sales and guest orders. |
| `store_sales` has quantity and status, but no dedicated delivery date, device serial/IMEI or warranty snapshot. Checkout item snapshots do not currently capture warranty terms. | Add a device entitlement/delivery record and start capturing sold terms. Do not use `updatedAt`, purchase date or migration date as an invented delivery date. |
| Admin store-sales workflow updates PAID, PROCESSING, SHIPPED, DELIVERED and COMPLETED. | Capture the first verified delivery event here, without replacing the sales status with warranty statuses. |
| Support already supports customer/admin access, internal notes, private Cloudinary attachments and queued notifications. | Reuse access and conversation patterns, with a dedicated warranty state machine and evidence policy. |
| Support uploads currently accept images/PDF up to 3 MB, with default 30-day retention. | Warranty fault videos need a separate protected direct-upload flow and lifecycle; existing support limits and cleanup cannot be reused unchanged. |
| Admin has service-based view/edit permissions; store sales already send email and approved WhatsApp status templates. | Add a `warranty_claims` permission. Reuse delivery infrastructure where appropriate; verify warranty-specific WhatsApp template approval before enabling those messages. |
| Current public policy gives phones/tablets 12 months from delivery and laptops 3 months pre-owned / 12 months new. It describes returns to Lagos, repair/replacement and exceptional refunds, with several shipping costs borne by the buyer. | Reconcile the page with the owner's China repair/replacement process and per-claim fees before launch. Preserve existing promises for past purchases. Watch coverage and wholesale terms need explicit rules. |
| No dedicated warranty tables, claim routes or Fez API client were found in the inspected website/admin application code. Fez appears in existing delivery email wording. | This is new case-management work, not an existing integration that can simply be switched on. Account credentials, API permissions and pickup capabilities remain unverified. |

Audit references: `prisma/schema.prisma`, `lib/shop/checkout.ts`, `lib/shop/policy.ts`, `lib/shop/auth.ts`, `lib/support/*`, `app/(home)/components/WarrantyPolicy.tsx`; sibling admin `app/api/store-sales/update-status/route.ts`, `app/api/_lib/adminAccess.ts`, and support modules.

## Customer experience

1. Add **Claim warranty** to eligible order items, the warranty policy and the shop help area. Provide **My warranty claims** in the account dashboard. A public `/claim-warranty` entry lets customers sign in or verify the original purchase email through a short-lived recovery link. An order number alone never reveals a customer's details.
2. Select the purchase, item and unit. Show the model, condition, delivery date, coverage and warranty end date when verified. For old purchases or invoices not automatically matched, accept an invoice upload and send the case for manual verification. An unknown date is **Needs verification**, not an automatic rejection.
3. Collect fault category, when it started, symptoms, troubleshooting, serial/IMEI where available, device photos and an optional short fault video. Allow saving and returning to a draft. Give clear upload guidance, backup advice and instructions not to send passwords, OTPs or unrelated personal data.
4. Before submission, explain: **Eligible returns may be sent to China for repair or replacement. Shipping and applicable fees may be payable; any charge will be itemised for your approval before it is incurred. Do not send your device until collection or return instructions are confirmed.** Submission is not approval and must not promise a free replacement.
5. Immediately create a reference such as `SI-WAR-…`, show the next action and send a transactional acknowledgment. The claim page shows the current stage, last update, outstanding information/cost approvals and a linked support conversation.
6. After provisional eligibility approval, confirm collection address and contact details. Show packaging guidance and any agreed charges. Book pickup only after required consent and payment checks pass. Offer a staff-assisted alternative if Fez cannot collect at that address.

One case covers one physical device. A quantity-two sale may have two entitlements and two separate claims. A replacement device can be linked to the original case and entitlement without accidentally granting a fresh full warranty.

For wholesale cartons, match the approved wholesale sale/invoice and create per-device entitlements. Allow a reseller to submit several faulty devices together, each with its own serial, evidence and decision, sharing a collection shipment where appropriate. Reject excess claimed quantities. The authorised claimant and warranty start date for resale stock must be defined before launch; do not assume an end-customer resale creates a new year of coverage.

## Stages and staff actions

| Customer stage | Required staff/system action |
| --- | --- |
| Submitted | Record purchase evidence and fault report; acknowledge and assign a team owner. |
| Under review | Verify paid purchase, device identity, delivery date, promised coverage and fault evidence. Request information when necessary. |
| More information needed | Explain precisely what is missing; allow customer reply and upload. Keep the case open. |
| Return approved | Record provisional eligibility, return destination and authorised next steps. Inspection may still be required. |
| Awaiting your approval / payment | Present a versioned, itemised cost quote, payer and scope; capture acceptance and verified payment or an authorised waiver. |
| Pickup being arranged / scheduled | Confirm domestic return details; book once; display provider reference and collection instructions. |
| Collected / returning to Sure Imports | Use verified carrier updates, with retry and exception handling. |
| Received and inspected | Staff record condition photos, serial match, contents and diagnostic findings. Confirm final coverage or explain any changed decision. |
| Sent to China / received in China | Record the separate shipment, tracking, receipt and handover evidence. Do not infer international progress from the domestic Fez status. |
| Repair or replacement in progress | Record supplier assessment, chosen remedy and updates. Any changed customer charge requires a new approval. |
| Returning to Nigeria / quality check | Record return shipment and receipt; test the repaired or replacement device before redelivery. |
| Ready for redelivery / on the way | Confirm address, agreed remaining fees and domestic delivery booking. |
| Delivered / resolved | Record delivery proof and resolution; customer can report an unresolved issue without losing the case history. Close with a reason and outcome. |

Alternative outcomes include **resolved remotely**, **not eligible with reason**, **cancelled by customer**, **inspection disputed**, **pickup failed**, **shipment delayed/lost** and **replacement or refund review**. These are explicit branches, not forced progress through every stage. A staff-approved refund uses the existing financial controls; the claim system does not automatically pay refunds.

The customer sees a small set of understandable phases (Review → Collection → Assessment → Repair/replacement → Return → Resolved), with detailed dated events underneath. Staff keep the more precise operational statuses. Every transition records actor, timestamp, reason and version. Customers cannot change operational stages. A supplier or courier event cannot approve a remedy or mark a claim resolved by itself.

## Admin workspace

Add **Store Management → Warranty claims**, following the existing admin design contract, with filters for stage, assignee, product, age, awaiting customer action and overdue update. Each case shows purchase/payment evidence, unit identity, coverage snapshot, evidence, support conversation, private notes, costs and shipments.

Actions: verify entitlement; request evidence; approve/decline with reason; assign; issue/revise a quote; waive fees with permission; arrange Fez pickup; record receipt and inspection; record China shipments; choose repair/replacement; record replacement serial; confirm testing; arrange redelivery; resolve/reopen.

Provide a **Needs verification** queue for legacy purchases. Overrides require a reason and audit event. Separate customer-visible messages from private notes. Restrict fee waivers, material remedy changes and refunds to appropriately authorised staff. Keep all evidence private and visible only to the customer and authorised staff.

## Fees, payment and notification rules

- Store Nigerian pickup, China outbound shipping, supplier/service charges, China return shipping and Nigerian redelivery as separate quote lines. Each line has amount, currency, payer and whether it is estimated or final. Do not invent a fixed fee or assume the customer pays every leg.
- Owner/admin can set claim-specific fees, absorb a cost or waive a line. No silent wallet debit, automatic courier spend or supplier commitment before the corresponding approval.
- Persist the exact quote accepted, who accepted it and when. A material price change requires fresh acceptance. Amounts use integer minor units/appropriate decimal currency handling, never floating-point comparison.
- Link fee payments to the claim using server-created references and verified provider events. Do not reuse the original product sale as a second sale or modify its affiliate commission. Record any manually verified bank payment and reviewer.
- Send separate transactional updates for acknowledgment, information requests, decision, quote, pickup, receipt, major China milestones and resolution. Reuse the existing SMTP/outbox pattern initially; the Brevo promotional campaign list is not the warranty notification audience. Marketing unsubscribe must not be used to suppress essential claim updates.
- WhatsApp is optional and enabled only with an approved suitable template and the applicable customer contact settings. Keep personal fault details and serials out of message previews. Failed notifications retry independently and appear in admin; they do not roll back a valid claim.
- Track a configurable next-update date and reminders for staff/customer actions. Do not promise a repair completion time until actual service expectations are agreed. Delays require an update rather than a fabricated timeline.

## Fez integration

Official Fez material confirms business developer tools, API keys, webhooks and tracking. Its API introduction directs account owners to Developers → Manage Keys and provides a sandbox. These sources establish the integration path, not Sure Imports account readiness or every endpoint contract:

- [Fez Business API introduction](https://fez-delivery-co.gitbook.io/fezcorporate-api-docs)
- [Fez business developer tools and webhooks](https://www.fezdelivery.co/blogz/the-new-fez-mobile-app---a-unified-delivery-experience-for-individuals-and-businesses)
- [Fez tracking stages](https://www.fezdelivery.co/blogz/how-to-track-your-order-with-fez-delivery)

Before automating bookings, verify the current account's pickup-origin rules, return delivery capability, supported locations, rates, lithium battery/device restrictions, insurance/liability terms, sandbox, booking/cancellation contracts and webhook authentication/replay protection. No Fez booking or fee has been made during this audit.

Implement a provider adapter for quote, create collection, retrieve tracking and cancel where supported. Store each leg separately with provider ID, external status, internal mapped status, addresses and proof. Use a stable claim-and-leg booking key and a leased job so retries cannot create duplicate paid collections. On an ambiguous timeout, reconcile with the provider before retrying; do not assume Fez supports native idempotency until verified.

Accept webhook events only through the provider's verified authentication scheme, deduplicate and preserve raw external event IDs/status. Ignore stale regressions and reconcile missing events through controlled tracking checks. If secure webhook verification is not available, use server-side authenticated polling. Staff can record a manually booked Fez reference with an audit trail when the API is unavailable. Customers see a truthful pending state, not an invented booking confirmation.

Fez handles only the shipment legs explicitly supported and approved. International shipping to/from China and supplier progress remain separate operations; do not assume the same Fez account covers those legs.

## Data and technical shape

Proposed additive entities, final names subject to migration review:

- **Device entitlement:** sale source/reference/item, unit index, customer, product/condition snapshot, serial or IMEI (restricted), verified delivery date/source, promised warranty duration/policy version and expiry. Legacy entries can be provisional; historic terms are not overwritten by current catalog edits.
- **Claim:** entitlement, immutable claim reference, reported fault/date, current stage, provisional/final eligibility decisions, assignee, next action/update and outcome. Prevent overlapping active claims for the same unit without blocking legitimate later claims.
- **Claim event:** append-only actor, transition, reason and visibility. Use transactional version checks to reject concurrent edits; corrections append a new event.
- **Evidence:** protected asset, validated type/size, uploader, claim scope, scan/processing state and retention. Use authenticated direct uploads for bounded videos so serverless request limits are not exceeded; verify uploads server-side before linking. Do not put warranty videos in the public shop media library.
- **Cost quote/line and payment:** versioned amounts, payer, acceptance, payment reconciliation, waiver and refund linkage.
- **Shipment/attempt/event:** direction, carrier, provider reference, safe booking state, tracking and custody evidence.
- **Notification outbox and provider job:** delivery/retry/lease state and dead-letter/manual recovery.

Use existing customer authentication and admin service permissions. Proposed customer URLs are `/claim-warranty`, `/dashboard/warranty` and `/dashboard/warranty/[reference]`; proposed admin workspace is `/dashboard/warranty`. APIs enforce ownership and roles on every read, download and mutation. Mask device identifiers, rate-limit guest recovery and submissions, validate same-origin mutations, and exclude private pages from indexing/caching.

Choose a warranty-specific evidence retention period before launch; keep open-case evidence through the operational case lifecycle, rather than letting the support chat's 30-day cleanup erase it. Preserve required decision/payment audit records under an agreed retention policy. Do not request device unlock credentials or store passwords. Provide appropriate backup/account-removal instructions when the return is approved. Suspected dangerous battery faults go to staff for carrier-approved handling before collection.

## Implementation stages and review gates

| Stage | Local deliverable | Acceptance checks |
| --- | --- | --- |
| 1. Coverage foundation | Additive schema/migration, sold-terms snapshot, per-unit entitlements and delivery evidence capture; legacy verification flow. | Existing checkout/status updates still work; dates are not fabricated; catalog edits cannot change sold terms; quantity and guest/legacy linking tested. |
| 2. Customer and admin cases | Submission, private evidence, timeline, queue, decisions, support link and transactional outbox. | Ownership/permission isolation, protected files, duplicate submission/active-unit controls, stale-write rejection and failure recovery; mobile review. |
| 3. Fees and logistics | Versioned quote/acceptance/payment, manual shipment workflow, then Fez sandbox quote/booking/tracking integration behind a feature flag. | No booking before gates; no duplicate on timeout/retry; changed quote reapproval; failed pickup/cancellation, webhook replay/out-of-order and provider outage tested. |
| 4. China lifecycle and resolution | Supplier handover, repair/replacement, inbound shipment, testing, redelivery, outcome and reminders. | Local repair/remote resolution branches, supplier rejection, replacement serial lineage, disputed outcome, damaged/lost shipment and notification retry tested. |
| 5. Release preparation | End-to-end owner demo, policy wording aligned, historical data dry-run, operational checklist and rollback plan. | Both repositories' relevant lint/type/build/tests; no secrets or customer exports in Git; owner approves the concrete release. |

Only after express release approval: reconcile each live deployment's source and commit; preserve any live-only changes in Git; commit intended code, push the intended branches and verify hosting deployments report Git source and the exact pushed SHA. No direct Vercel source-upload deployment. Database production migration and live courier/payment activation also require explicit approval for that rollout. Use an additive migration and feature flags so a UI rollback does not delete claims or event history.

## Decisions to settle before launch

1. Phone duration is now confirmed as one year for retail and wholesale. Confirm the wholesale start date and whether the claimant is the reseller or its end customer; confirm watch/FAYA coverage and the first-release scope. Recommendation: support retail and wholesale phones plus laptops/watches with verified sold terms, including a proper wholesale invoice/unit adapter; keep cars separate. Do not retrospectively change any purchase's warranty.
2. Confirm who pays each return leg and any diagnosis/handling charge. Recommendation: per-claim itemised quotation, accepted before spend, with authorised waivers. No invented default tariff.
3. Verify Fez account/API access and the approved Nigerian return location(s). Recommendation: preserve a manual booking option, but prove API automation in sandbox before enabling live booking.
4. Confirm staff owners, response/update targets, evidence retention and dispute/escalation handling. Recommendation: configure these in admin rather than embed uncertain business promises in code.

These unresolved facts do not prevent preparing the implementation locally. They gate the relevant live policy, charge or carrier automation. This plan does **not** authorise code deployment or customer messaging.

## Relationship to the local content-management project

The shop/car CMS and local catalogue migration are already implemented and reviewed locally. Do not repeat that migration or replace the current editors. Warranty policy presentation can integrate with the existing versioned content approach, but operational coverage rules must be structured, versioned and snapshotted against sales. Editing marketing wording must never silently change a customer's entitlement. The warranty plan itself does not approve activation of either project.

## Additional operational requirements from this review

- A claim submitted within its verified coverage window must not become ineligible merely because collection or repair continues beyond the expiry date. Keep original submission time, reported fault date and entitlement evidence separate.
- Log delivery per item/unit where split deliveries occur. A whole order's latest status must not start every device's warranty on an invented common date.
- Count wholesale units against an approved, paid/fulfilled wholesale sale or invoice, not a quote request or unaccepted enquiry. Verify the actual wholesale fulfilment source during stage 1.
- Hidden or discontinued catalogue listings must not remove access to warranty on previously sold devices. A deleted/renamed SKU must not destroy the sale snapshot.
- Show the owner the exact proposed coverage matrix and policy wording before activating it. Existing policy source says covered repairs are at no cost and describes buyer-paid transit to/from Lagos; the owner's China repair/replacement process and possible additional fees need explicit reconciliation. Do not introduce service/repair charges retrospectively by changing the claim form.
- First implementation scope proposed for approval: retail and wholesale phone claims plus laptop claims under verified sold terms. Watches/other gadgets can enter a manual verification queue until their coverage matrix is confirmed. Cars use separate contractual terms and stay outside this gadget warranty workflow.
- Suggested evidence limits for review: up to six photos (5 MB each), two invoice PDFs (5 MB each) and one optional fault video (60 seconds / 50 MB maximum). Use protected direct uploads with server-side verification; these are proposed limits, not current support-upload capability. A claim must remain submittable without a fault video.
- No device passwords or OTPs. Carrier-sensitive faults such as a swollen battery route to staff before shipping instructions are issued. Record accessories/packaging and custody condition at handovers.
- Efficiency: use queued events for claim updates, one bounded retry/reminder worker with a no-work fast return, and verified courier events where possible. Do not add one cron per claim or a new minute-by-minute tracking loop. Measure query volume, function duration, allocated-memory time, upload storage and notification retries during the local/pilot stages; retain correct database pool lifecycle handling.
- Local acceptance uses synthetic customers, devices, invoices, payments and carrier fixtures. The current isolated catalogue database has no customer orders. Do not copy customer histories or send real notices merely to demonstrate the screens.
- Production pilot: small staff-supervised rollout after owner approval, with submission, booking and message flags independently controllable. Monitor queue age, pickup failures, duplicate booking prevention, failed notifications and daily compute spend. Disabling bookings must preserve claims and let staff record manual shipments.

## Immediate review decisions

Approve the workflow and proposed first-release scope before code implementation. Before live activation, settle: watch coverage; wholesale start date/claimant; allowed customer-paid shipping legs and any other fee policy; verified return destination and Fez account access; staff owners/update targets; and evidence retention. Recommendations can be developed locally with these decisions marked pending. No unknown business term should be filled with a fabricated default.
