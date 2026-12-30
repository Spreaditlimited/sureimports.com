# Group Buy local verification

## Review

- Public campaigns and product ideas: http://localhost:3034/group-buy
- Customer purchases: http://localhost:3034/dashboard/group-buy
- Admin campaigns, moderation and fulfilment: http://127.0.0.1:3035/dashboard/group-buy

These previews use synthetic accounts and an isolated local database. The displayed sample campaign is not a real offer. Local payments are simulated; email delivery is disabled. The normal production-connected previews on ports 3024/3025 are not the Group Buy review environment.

## Results

- Website and admin production builds passed in isolated copies.
- 33 focused policy, webhook, procurement-payment, refund and design regression tests passed.
- 14 database integration checks passed, including concurrent stock reservations, participant limits, duplicate payment settlement, ownership, missed targets, late payments, refunds and warehouse/handover gates.
- Eight HTTP permission checks passed through the local admin API: anonymous/unassigned denial, super-admin assignment and saving, view-only restrictions, separate refund permission, immediate revocation and cross-origin denial.
- Desktop/mobile previews inspected, including campaign details, simulated checkout, customer purchases, receipt, admin campaign editor and light/dark themes.
- Main/admin shared policy and store logic match. Scoped whitespace checks passed.

An existing admin regression test reports a stale audit fingerprint for `app/api/crud/admin/create/route.ts`. That source file is unchanged by Group Buy. The failure is recorded rather than weakening the audit assertion.

## Before an approved release

No code has been pushed, production migration applied, real payment taken or real email sent for this feature.

Reconcile live Git commits before release. Apply the additive migration once to the shared production database through the established migration process. Both repositories carry the same SQL. Assign Group Buy access through Manage Admin and test with the intended operational admins. The feature setting defaults to disabled; publish only verified, fully costed campaigns.

Production transactional/invitation delivery requires `GROUP_BUY_EMAILS_ENABLED=1`; the minute worker uses the existing `CRON_SECRET`. Existing Paystack credentials and the signed webhook handle live payments. Keep local simulation flags out of production. Inspect email outbox items marked REVIEW before retrying: the provider acknowledgement may have been lost, so automatic resending could duplicate an email.

Real provider payment/refund and production email delivery still require an approved launch verification. Existing onward-delivery booking remains separate and paid separately.

## Reseller rules update

Group Buy is for resellers. MOQ means the supplier's exact MOQ. Customer purchases and likely stock quantities require 50-unit lots. A new policy test keeps supplier MOQ 125 unchanged while rejecting one-unit purchases and editable lot sizes. The 15 isolated database checks now use 50-unit lots and additionally reject older drafts with one-unit settings at publication. Existing synthetic historical paid records were preserved. No production records were changed.

## Approved release: access restriction

Group Buy and Training remain registered in Add Admin and Manage Admin, but are temporarily restricted to super admins by the shared client/server access policy. Delegation is rejected; stale grants do not bypass the policy. Public/customer Group Buy remains available for discovery. Production starts with purchases disabled and no synthetic campaigns or votes. Admin international phone storage changes from INT to VARCHAR(32); existing values are preserved.

## Release verification, 30 December 2026

Both production builds and independent type checks passed. Admin proxy packaging passed. Twelve Group Buy policy/webhook checks, 15 isolated database checks, eight HTTP access checks, five procurement payment checks, 18 admin phone/access/training checks and seven shared foundation/egress checks passed. The HTTP checks now assert super-admin-only access, rejected delegation and stale-grant denial. The additive production migration preserved every admin phone value; purchases remain paused and no preview campaigns or votes were copied.

The audit coverage assertion has a pre-existing stale fingerprint for the unchanged `app/api/crud/admin/delete/route.ts`. It remains unchanged. Audit manifests for the three deliberately changed phone/access handlers were updated after review; mutation coverage and server-action coverage passed.
