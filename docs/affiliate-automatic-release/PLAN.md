# Automatic affiliate commission availability

Owner instruction, 21 December 2026: eligible commissions should become available automatically after 14 days. Replace routine approval with source-payment and abuse checks. Notify administrators when commission becomes available. This is availability, not automatic bank/PayPal execution.

## Scope and acceptance

- All seven active services use a 14-day automatic release policy. Existing recorded amounts and currency restrictions stay intact. Gadget commission remains NGN-only.
- The maturity clock starts at the recorded paid commission event, never a click, request or unconfirmed payment. Never release early even if a stored release date was shortened.
- Only active, verified affiliate accounts qualify. Verify the customer/referral or request-level owner and reject self-referrals using the existing identity comparison functions.
- Recheck the original payment's state, currency and amount. Check refunds, reversals, disputes, cancellations, duplicate references and the source's eligible calculation. A missing or unverifiable source must remain held with a reason; it must not silently pass because 14 days elapsed.
- Release a commission and queue its notification atomically. Concurrent runs, retries and admin rechecks must not duplicate availability or notices. Recheck the current status under a database lock.
- Keep suspicious/unverifiable items pending with an explicit reason and a bounded retry time. Expose that reason in the existing admin affiliate payout workspace. Routine commissions need no approval button; admins resolve exceptions or void ineligible entries.
- Use the existing refund payout guards as well as source verification. Actual payouts retain their existing account verification, refund deductions, permission checks and provider workflow.
- Group admin email notifications, separate currency totals and link to the existing affiliate payout page. Durable delivery, leases, retry backoff and per-recipient receipts prevent routine duplicate alerts. SMTP acknowledgement ambiguity must not be described as exactly-once delivery.
- Use existing financial-admin recipients. Do not expose customer bank details or API secrets in email. Do not send test mail or initiate live transfers during implementation.

## Release and content

Prepare additive tables/indexes, a guarded policy/backfill script and private before/after evidence. Existing pending entries can retain their original creation time for maturity, but must pass the same safety checks before release. Leave available, reserved, paid and voided entries untouched.

No production activation, migration or code push until the owner approves the completed release. Update all nine affiliate article drafts and landing-page guidance to explain the implemented automatic policy, including held exceptions. Do not publish a claim that automatic release is live while production still uses the old configuration.

Validate source/refund/self-referral failures, the 14-day boundary, concurrency, missing source data, duplicate notifications, mail retry and historical amount preservation. Run checks in isolated local fixtures with outbound mail and payment providers mocked.
