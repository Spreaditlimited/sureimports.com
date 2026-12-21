# Coordinated release checklist

## Prepared locally, not activated

The owner requested automatic commission availability after 14 days, source/payment checks and admin email alerts on 21 December 2026. This work also adds nine existing article links to the affiliate landing page and rewrites those nine guides. Production rates and article content have not been changed during preparation.

## Application responsibilities

- **Sure Imports:** `/api/cron/affiliate-commissions` is the single release authority, scheduled every five minutes. It checks up to 25 due entries per run, preserving stored rates/amounts. Failed checks stay pending with a reason and an hourly retry; successful availability and notification enqueue happen in one transaction.
- **Admin:** remove the old hourly release cron and its unguarded writer. Show held commissions first, due dates and reasons. Recheck schedules the same safety checks; it cannot approve early. Financial mutation routes require edit permission. Actual transfers retain the existing provider workflow and refund controls.
- **LineScout:** a small authenticated, read-only payment-proof endpoint uses the existing shared ledger secret. Missing proof, a mismatched customer/amount/unit, an unpaid or reversed payment, or verification failure prevents automatic release.
- **Affiliate:** payout requests queue an admin alert in the same transaction as the reservation. The landing page links to nine existing guides and explains 14-day availability separately from a transfer request.

No new shared secret is needed. The existing `LINESCOUT_LEDGER_SECRET` must be configured consistently on Sure Imports and LineScout. It is not sent to a browser, stored in articles or written to Git.

## Release checks

1. Obtain approval for this specific four-application release and article update. Inspect current production sources/SHAs again; preserve unrelated authentication work in the affiliate and LineScout repositories.
2. Back up the seven service policies, existing commissions and the nine article records privately. Apply only the additive migration `20261221090000_affiliate_automatic_release` to the shared production database. This migration does not alter commission statuses or amounts.
3. Deploy Admin through committed Git so the old release job cannot bypass the new checks. Deploy the LineScout proof endpoint and verify that anonymous requests are rejected.
4. Deploy Sure Imports through Git. Verify the exact SHA, cron protection and schedule. Do not create live payments or payouts to test it.
5. Review `scripts/affiliate/configure-automatic-release.cjs` in read-only mode. Within the approved release, use its guarded apply mode and a new private backup path to set all seven services to AUTOMATIC/14 days and schedule unreserved pending entries. Preserve later existing release dates, recorded amounts, reserved/paid/voided entries and gadget currency restrictions. The script itself does not approve or pay commission.
6. Deploy the affiliate landing/payout queue changes. Verify Git source and exact SHA on every production domain.
7. Publish the nine reviewed article revisions together with the new policy. Preserve their IDs, slugs, original dates, author/category and existing feature images. Reject concurrent edits using both the saved `updatedAt` and before-content hash. Update article modification dates and SEO/social metadata; do not publish the six unrelated drafts.
8. Verify active gadget rates remain NGN 10,000 with USD disabled. Verify all service policies, new holds/releases, notice queue health and existing reserved commissions. Allow the normal schedule to process eligible entries rather than manufacturing a test sale.

## Operational behaviour

Payments are rechecked against their native source and stored commission calculations. Account verification, self-referral exclusion, ownership, the full 14-day boundary, refunds and existing reservations are checked again under a commission lock. Provider/source failures hold the entry rather than guessing that it is paid. Positive rewards cannot exceed the eligible customer payment.

Admin emails group up to 25 updates per batch and keep currency totals separate. They cover availability, held exceptions and payout requests, with links to the existing admin workspace. Recipient receipts, leases, retry backoff and stable message IDs avoid routine duplicates and survive partial recipient failures. SMTP acknowledgement ambiguity still means delivery is at least once, not a guarantee of exactly once. A failed email cannot release a commission twice or lose the durable notification.

Held historical records missing a trustworthy rate or source snapshot require investigation. The system does not silently reconstruct financial history. New manual-bank procurement commissions now save their rate snapshot for future release checks.

## Local review artifacts

- Article audit, before/after drafts, metadata and validation: ignored `deliverables/affiliate-content/2026-12-21/`.
- Landing preview: `http://localhost:3025/#guides`.
- Nine rewritten article previews: `http://localhost:3025/__review/index.html` (local directory excluded from Git).
- The article previews explicitly identify the automatic-policy rollout dependency. Production still uses the old manual settings until this release is approved and activated.

## Verification completed locally, 21 December 2026

- 99 main-site commission, checkout, attribution, reversal and notification tests passed; 12 admin policy/permission tests and five LineScout proof tests passed.
- Production builds passed for Sure Imports, Admin, the isolated affiliate landing-page branch and the isolated LineScout proof branch. Main TypeScript and targeted ESLint checks passed; changed tracked files pass whitespace checks.
- On the isolated local MySQL preview, six simultaneous attempts released one synthetic commission and inserted one notification. Refunded payments, mismatched amounts, self-referrals and payments younger than 14 days stayed pending with explicit reasons. Synthetic records were removed; outbound email and provider calls were disabled.
- All nine article drafts passed the current admin publication validator. Existing published destinations, author/category records and feature images were checked; IDs, slugs and original dates are preserved. The six unpublished articles were left untouched.
- The landing-page guide cards and supporting links were visually inspected on desktop and at 320px width. The mobile header logo overlap was corrected and checked again.

No production commission policy, ledger record, article, payment, payout or email was changed or sent during this preparation. The shared-table migration was applied only to the isolated local preview. Production email delivery will be verified after an approved release using the normal durable notification flow.
