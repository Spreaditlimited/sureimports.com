# Sure Imports Fez warranty automation

Implemented locally on 18 December 2026. Sure Imports uses its own Fez account. No production deployment, webhook registration, live shipment or carrier charge has been made.

## Local implementation

The main website holds Fez credentials and performs carrier requests. Admin queues work in the shared database and calls a private main-site worker with a shared `FEZ_INTERNAL_SECRET`. Credentials are not duplicated into admin. The existing authenticated five-minute warranty cron also drains durable work independently of the email switch.

Staff can obtain a quote, inspect origin/destination and packed parcel details, then authorise a charge with finance permission. Pickup runs customer → Nigerian returns hub; redelivery reverses it. Weight and declared value are mandatory. Verified purchase, eligibility, appropriate stage, settled/waived agreed customer costs and explicit charge approval are checked again before booking. Existing unpaid cost quotes cannot be bypassed by selecting “no fees”. Battery-risk devices remain in manual carrier-assisted handling. China shipping is outside these domestic bookings.

Each leg has a durable reference, account/environment binding and a single active booking. The worker checks the current rate against the approved amount before its single creation attempt. Ambiguous responses are held and searched by the same waybill; they never trigger a blind repeated booking. Concurrent workers use database leases. Changing account, addresses or parcel details requires renewed review.

Callbacks enter a durable deduplicated inbox, require signatures and recent timestamps, and update linked shipments without resolving the warranty claim. Delayed statuses cannot regress confirmed delivery. Unknown statuses require review. Carrier cancellation or replacement of an already-attempted booking remains staff-managed; cancelling an unbooked local quote does not send a carrier cancellation.

The admin panel follows the existing warranty components and design tokens, with responsive fields and wrapped references. It is under Store management → Warranty claims → individual claim.

## Configuration

Use the secret-free `config/fez.env.example`. Never commit environment files.

Main website only:

- `FEZ_ENVIRONMENT=production` and `FEZ_BASE_URL=https://api.fezdelivery.co/v1` for the supplied live account. Sandbox must use its matching host and credentials.
- `FEZ_USER_ID`, `FEZ_PASSWORD`, `FEZ_ORG_SECRET_KEY`: Sure Imports credentials.
- `FEZ_RETURN_CONTACT_NAME`, `FEZ_RETURN_CONTACT_PHONE`, `FEZ_RETURN_CONTACT_EMAIL`, `FEZ_RETURN_ADDRESS`, `FEZ_RETURN_CITY`, `FEZ_RETURN_STATE`: Nigerian returns hub. Address is the street/building; city and state are separate.
- `FEZ_WEBHOOK_URL=https://www.sureimports.com/api/fez/webhook`.
- Optional `FEZ_PUBLIC_TRACKING_URL_TEMPLATE`: Fez-confirmed URL containing `{orderNumber}`; otherwise blank.
- Existing `CRON_SECRET` protects scheduled processing.

Both applications use `WARRANTY_FEZ_ENABLED` for the staff integration and the same generated `FEZ_INTERNAL_SECRET` (at least 32 characters). Admin uses `FEZ_SERVICE_URL` pointing to the main origin. The generated key is already saved in both ignored local configurations. Admin does not need the carrier password or organization secret.

Locally, staff integration is enabled, while **`WARRANTY_FEZ_BOOKING_ENABLED=0` and `FEZ_WEBHOOK_ENABLED=0` remain enforced**. The booking switch is checked in both admin authorization and the main carrier client. Main and admin must use consistent booking flags when activated. Local admin is at `http://localhost:3024/dashboard/store/warranty`; main worker is at `http://127.0.0.1:3015`.

## Database and verification

`scripts/warranty/fez-schema.sql` adds three tables: `warranty_fez_jobs`, `warranty_fez_inbox` and `warranty_fez_control`. They were first applied to the isolated local preview database; the approved release also applies this additive schema to production. The migration helper deliberately refuses a non-local database; production needs a separately reviewed additive migration during an approved release.

Completed checks:

- Supplied production credentials authenticated successfully. Live state/weight rate lookups succeeded; the admin-to-main path returned a carrier quote of ₦7,402.50 for a synthetic Enugu-to-hub case. Rate requests sent states and weight, without a shipment creation request.
- Nine offline protocol/client checks cover safe configuration, reversed routes, required parcel data, strict statuses, signatures, authoritative totals, exact reference matching and disabled booking before network access.
- Twelve isolated database workflow checks use an injected simulated carrier: finance/cost gates, concurrent creation, frozen case changes, callbacks/replays, delayed statuses, uncertain response recovery, price increases, expiry, battery-risk handling, unpaid-fee bypass prevention and changed-account blocking.
- Actual local HTTP checks reject anonymous/customer admin access, reject an unauthorized internal worker call, keep the webhook inactive, pass a live quote through admin → private worker and reject booking while disabled.

Machine-readable local results are in ignored `deliverables/fez-warranty/`. Fixtures are visibly synthetic and are never production customer records.

## Activation work still required

The owner approved releasing this implementation with carrier booking and callbacks inactive. Git releases are required for both applications. Before release, reconcile live commits, commit intended code, run checks and push through hosting Git integration. Do not use a direct CLI deployment.

During that release, apply the additive production schema and set production environment values, initially with booking and callback switches off. Editing `.env.local` does not configure hosting.

The public callback route remains inactive in the approved release and **is not ready to register**. Fez documents `X-Signature` and `X-Timestamp`; the verifier interprets signing as HMAC-SHA256 over order number + raw status + timestamp using the organization secret. This interpretation, actual tracking response shapes and callback retries must be checked against a real provider callback/approved collection before activation. Both `status` and `orderStatus` are accepted only when consistent. No separate webhook token in a URL is needed.

A controlled real collection still requires a specific approved route and spending limit. Confirm wallet/API booking access and hub operating arrangements. Observe its booking, reconciliation, callback and delivery behavior before general use. No live booking or full carrier callback round trip has been tested, and no delivery-time promise is inferred from a quote.

## SMA Hope review

Reviewed its Fez client, dispatch processing, webhook, sync and admin retry routes without changing SMA code or configuration. Sure Imports uses explicit real origins and parcel weights instead of a fixed Lagos pickup/quantity proxy, fails closed on callback authentication and distinguishes “undelivered” from “delivered”.

## Primary references

Read on 18 December 2026:

- [Fez API setup](https://fez-delivery-co.gitbook.io/fezcorporate-api-docs/introduction)
- [Create/pickup fields](https://fez-delivery-co.gitbook.io/fezcorporate-api-docs/api-endpoints/orders/create)
- [Delivery cost](https://fez-delivery-co.gitbook.io/fezcorporate-api-docs/api-endpoints/orders/fetch-delivery-cost)
- [Search by client waybill](https://fez-delivery-co.gitbook.io/fezcorporate-api-docs/api-endpoints/orders/search-via-waybill-number)
- [Webhook registration](https://fez-delivery-co.gitbook.io/fezcorporate-api-docs/api-endpoints/webhook/register-order-webhook)
- [Callback payload and signing](https://fez-delivery-co.gitbook.io/fezcorporate-api-docs/api-endpoints/webhook/order-webhook-request)
