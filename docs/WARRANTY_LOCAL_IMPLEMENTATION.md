# Retail phone and laptop warranty — local implementation

Implemented 18 December 2026 in `sureimports.com` and the sibling `admin.sureimports.com`. **Local only. No Git push, deployment, production migration, real payment, email send or courier booking was performed.** This document supersedes the proposed first-release scope in `CLAIM_WARRANTY_IMPLEMENTATION_PLAN.md`: this implementation covers retail phones and laptops only.

## Review

- Customer: http://127.0.0.1:3015/dashboard/warranty
- Public entry: http://127.0.0.1:3015/claim-warranty
- Admin: http://localhost:3024/dashboard/store/warranty — **Store Mgt. → Warranty claims**.

The isolated MySQL database is `sureimports_cms_preview` on loopback port 13317. It contains synthetic warranty customers, orders, payment references and courier records, alongside the existing local catalogue. No customer order history was copied from production. Private fixture/login files remain outside Git under `/private/tmp/sureimports-local-cms-20261218/`.

## Delivered behaviour

Customers select an owned retail order and device number, or enter an invoice for manual verification. They can save a draft, report a fault, add private evidence, submit, reply, accept the latest itemised fees and follow the case timeline. Unsubmitted drafts are private to their owner. Previously purchased hidden products remain eligible for assessment; archived or unmatched purchases use manual verification.

Admin has a permission-controlled queue, purchase and delivery verification, eligibility decisions with reasons, assignment and next-update dates, internal notes, customer-visible updates, costs and payment evidence, manual shipment records, inspection, China transit, repair/replacement, quality checks, redelivery, resolution and reopening. Replacement identifiers are recorded without restarting the original warranty. Dangerous battery reports require explicit carrier clearance before a shipment is recorded. A customer may cancel an early case; staff handle cases already in progress.

The system stores sold warranty terms with new retail checkouts. Retail phones receive at least the confirmed 12 months, retaining longer saved coverage. Laptops preserve the configured period, with the existing condition-based policy fallback for new sales. Unknown legacy terms and delivery dates remain unverified until staff records evidence. A catalogue edit cannot change saved sold terms. Eligibility is assessed against original submission time, so repair delays do not expire a timely claim.

Costs use integer NGN minor units and explicit payers. Customer-paid amounts need acceptance of the latest quote and independent payment verification or an authorised waiver before shipment. Changed unpaid quotes invalidate earlier acceptance. Quotes during repair resume the existing stage. Paid quotes cannot be overwritten; additional charges/refunds after payment require a separate finance reconciliation workflow, which is not automated here. There is no Paystack charge creation in this feature.

Claims have append-only events, revision checks, idempotent creation, one active claim per unit, submission/update limits, ownership checks, same-origin mutation guards, private/no-store responses and separate case/finance permissions. Staff-only evidence, notes and verification/payment details are excluded from customer responses. The development-only localhost/127.0.0.1 sign-in exception preserves strict production origin checks.

## Design

The existing admin shell, Store Management navigation, shared foundation 1.1.0 tokens, buttons, cards and light/dark themes are retained. Scoped warranty styles provide responsive queues, timelines, square checkboxes and 44px controls. Customer dashboard spacing follows its existing layout. Native Safari visual review covered admin and customer desktop/mobile views, including light/dark themes and the customer fault/evidence form at 375px width. No foundation files were changed.

## Files and installation

- Shared implementation: `lib/warranty/`, `components/warranty/`.
- Main endpoints: `app/api/warranty/`; bounded worker: `app/api/cron/warranty/`.
- Seven additive tables: `scripts/warranty/schema.sql`.
- Migration helper: `node scripts/warranty/migrate.cjs` (dry-run), with `--apply` for local application. The helper explicitly refuses any database other than the isolated local preview.
- Admin installation staging and hash receipt: `deliverables/warranty-admin-staging/`, `deliverables/warranty-admin-install.json`. Shared source is copied into the sibling admin, whose own authentication/permission resolver remains separate. Receipt verification protects concurrent edits. The existing commerce CMS sidebar stage/receipt is kept consistent.

Local environment flags in both applications:

```
WARRANTY_ENABLED=1
NEXT_PUBLIC_WARRANTY_ENABLED=1
WARRANTY_NOTIFICATIONS_ENABLED=0
WARRANTY_FEZ_BOOKING_ENABLED=0
WARRANTY_VIDEO_ENABLED=0
```

The API and UI default off when flags are absent. `NEXT_PUBLIC_WARRANTY_ENABLED` is a build-time navigation flag. `WARRANTY_FEZ_BOOKING_ENABLED` is reserved/off; **there is no Fez booking API implementation behind it**. Changing it alone cannot book a courier.

Admin access uses existing service permissions: parent `store_mgt` access plus `warranty_claims` view/edit. `warranty_finance` edit is separately required for quotes, payment verification and waivers. Existing superadmin rules apply. Access permissions were not widened for real staff.

## Evidence and notifications

Photos/PDFs use the existing authenticated Cloudinary storage adapter with a separate warranty lifecycle: JPG, PNG, WebP and PDF, 3MB each, 12 uploads per claim. An optional direct signed video upload is implemented for MP4/WebM/MOV, 60 seconds/50MB, one per case, with server-side resource verification after upload. **The video provider roundtrip has not yet been tested**; verify it with a generated fixture and confirm provider-side size limits before activating live video uploads. Photo/PDF private upload/download was tested with one generated PNG and the generated asset was removed afterwards; no customer files were used.

Ready evidence is not subject to the support inbox's 30-day cleanup. Agree the warranty retention period before launch. The worker removes only abandoned pending/failed uploads older than a day, in batches of three. It does not delete ready case evidence.

The five-minute worker is authenticated with `CRON_SECRET`, gated by the feature flag and bounded to three notifications/five reminders/three abandoned uploads. Customer updates notify the team; public staff updates notify the customer; private notes never enqueue email. Overdue assigned-update reminders go to staff at most once per case per day. Notifications retry with backoff and stop after five failed attempts. Deterministic Message-IDs assist duplicate handling, but delivery is at-least-once if a process fails between send and acknowledgement. No WhatsApp templates were introduced. The real email transport remains disabled locally.

## Verification

- Both production builds passed; standalone main TypeScript and admin build TypeScript passed.
- Targeted lint and both design foundation checks passed; whitespace check passed.
- 38 warranty/checkout regression tests passed.
- 13 authentication/account/public-form security tests passed. Existing VM test harnesses now resolve the real new origin/snapshot helper dependencies; assertions were retained.
- 13 local real-database lifecycle checks passed, including unit ownership, private drafts, duplicate requests, stage gates, sold terms, permissions, stale writes, fees, replacement and reopening.
- Six additional fee lifecycle checks passed: changed quote reapproval, stale acceptance rejection, waiver, zero customer cost, repair-stage resume and paid-quote overwrite protection.
- Five local reminder/retry checks passed using an injected sender, with zero real messages.
- HTTP checks passed for authentication, owner isolation, private notes, origin rejection, invalid/oversized uploads and page responses.
- Generated private image roundtrip passed, including no-store authenticated download and unsigned-public access denial.

Reproducible local tests (the database scripts refuse any other database):

```
node --test --experimental-transform-types tests/warranty-policy.test.mjs tests/shop-whatsapp-checkout.test.mjs tests/shop-checkout.test.cjs
node --test tests/public-form-security.test.mjs tests/account-route-guards.test.mjs tests/auth-session-cookies.test.mjs
node tests/warranty/local-integration.cjs
node tests/warranty/local-costs.cjs
node tests/warranty/local-reminders.cjs
```

The integration script creates synthetic fixtures and writes their private references. Run it before the costs script; costs consumes that fresh lifecycle. Repeated test creation is intentionally subject to the same daily claim limits. Provider image verification and authenticated HTTP test scripts remain private operational tools in `/private/tmp`; their sanitised result receipts are under `deliverables/warranty-*-verification.json`.

## Before a live release

The completed local workflow is reviewable now. Live activation still requires owner approval for the specific release, production schema review/migration, matching application flags and staff permissions, and verified team email/return destinations. Reconcile current policy wording with the China return process and permissible fees; do not retrospectively impose new repair charges. Confirm update targets, retention and disputes handling. Verify optional video upload/download against Cloudinary before live use.

**Fez collection/redelivery currently means staff book through their established process and record the carrier reference/status here.** Automatic quotes, bookings, tracking webhooks and booking retries remain a separate integration once the Fez account/API and approved return addresses are verified. Do not present a manually entered shipment as an automatically booked collection.

Before any deployment, inspect and reconcile the live Git source/commit for both applications, preserve all intended live changes in Git, separate this warranty change from unrelated local CMS/marketing work, run final release checks, and obtain express approval. Push only committed intended code through the hosting Git integration. Rollback by disabling feature flags/Git changes; preserve claim/event tables and evidence.

Release update: the owner approved the combined release on 18 December 2026. See [release scope and activation state](RELEASE_2026-12-18_COMMERCE_WARRANTY.md). Optional video uploads now require an explicit independent flag and are disabled for this rollout. Historical local-only notes above describe the preceding implementation review.
