# Training invitations and first-order reward

Local implementation. Production rollout requires separate owner approval.

## Customer experience

My Training combines the booked Saturday session with a permanent invitation link, WhatsApp/copy/native sharing, private totals and three levels: First person welcomed (1), Circle builder (5), Community champion (10). Blue, yellow and red icon medallions fill as confirmed invitations accumulate. A small, reduced-motion-aware celebration appears when a newly earned level is viewed. Badges do not depend on public recognition.

Registrants receive sharing links in their confirmation modal, joining-details page and training emails. The public link contains a random code, never a private booking token. Sharing remains available after attending once. Each invitee is assigned the next available Saturday; they cannot choose a later date or register repeatedly.

The public thank-you board shows up to five consenting inviters for the next session, with equal totals sharing a rank. Only first name and surname initial appear. Private contact information and friend details are never exposed. Aggregates are cached for 60 seconds; moderation and privacy changes may take that long to leave the board.

## What counts

Attribution uses a separate signed, 30-day, first-valid-invitation cookie. It does not alter paid affiliate attribution. Only a new training registration can receive attribution. Existing shop customers qualify as invitees if they have not enrolled in training before.

Credit requires an explicit email-confirmation POST using a separate proof delivered only in training email. Merely opening a link, receiving an email, signing in, or opening a dashboard-generated booking link does not confirm an email. Duplicate registrations and self-invitations cannot earn credit. Shared numbers and email aliases are held for admin review, without blocking registration. Shared IP addresses alone are not grounds for exclusion. Cancelled sessions/registrations and inactive invitees are excluded from eligible confirmed totals.

## Commercial terms

At 10 eligible confirmed invitations, an inviter who has no previous paid procurement order receives a personal single-use WELCOME code. Advertise **25% off our purchasing fee**. The exact rate drops from **10% to 7.5%**: one-quarter off the purchasing fee, not a 25% reduction in the overall order price. Goods and shipping remain at normal prices. VAT follows the actual reduced fee under the existing tax rules. No additional expiry or monetary cap has been introduced.

The customer applies the code to their own saved Buy from Chinese Websites order. Partner orders are excluded. Server pricing recalculates the fee, displays the fee saving and freezes the discounted rate in the payment snapshot. Previous purchases and pending card checkouts prevent code application.

A code reserves one order atomically. Other saved orders cannot be paid as a competing first order while that reservation remains. A failed payment leaves the reservation on that same order; it does not consume the reward or release it for reuse elsewhere. The reward is consumed inside the successful Paystack, PayPal or wallet payment-recording transaction, including paid cases held for order review. There is no customer-facing transfer/release operation; order changes after reservation should be handled with support, accounting for any pending or late provider payment. Paid rewards are preserved if invitation eligibility changes later.

## Admin and data

The existing assignable **Training** service controls reading and editing. Read-only/revoked admins cannot mutate invitations. Admins can pause/resume invitations, accept/exclude suspicious invitations with a reason, and hide/restore a profile. Actions use the unified activity wrapper. Pausing stops new attribution and new code applications; it preserves earned/reserved/paid commitments. Review acceptance still requires email confirmation.

The additive migration `20261230160000_training_invitations` is mirrored in the main and admin repositories. Apply it **once to their shared database**, not twice. Existing accounts, registrations, orders, payments and affiliate attribution are preserved. Production still needs this migration before either code release. The default invitation setting is paused; enable deliberately in Training after release checks. No production migration or code deployment was performed during implementation.

Ordinary My Training views use four indexed reads for profile, totals, reward and settings. Only a missing profile or changed reward eligibility writes. Editable procurement estimates add one indexed reward lookup. Public leaderboard aggregates are cached. New phone/email identity indexes support duplicate checks without loading the full registration list into application memory.

## Local verification

- `node --test tests/training-invitation-policy.test.cjs tests/training-policy.test.cjs tests/training-marketing.test.cjs tests/training-mail-transport.test.cjs`
- `node scripts/training/test-invitations-local.cjs` — hard-locked to isolated localhost:13317 preview; disposable accounts/orders/payment records; no real email or payment calls.
- `node scripts/training/test-local.cjs` — existing enrolment, calendar, setup and reminder integration checks.
- Existing procurement payment/recovery/PayPal/device-shipping/public-flow regression suites.
- Admin Training/access suites; desktop/mobile visual review of My Training; local pause/resume verified through admin UI.

The older `tests/procurement-product-pricing.test.mjs` still references removed `lib/partners/order-cost.ts`; that pre-existing stale test was not changed. Direct fee/base/shipping/VAT regression coverage was added to the working device-shipping suite instead.
