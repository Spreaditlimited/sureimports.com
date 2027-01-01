# Training WhatsApp reminders

Training uses the existing Sure Imports WhatsApp sender (phone-number ID
`1173116285878673`) through the separate n8n workflow **Sure Imports Training
WhatsApp Reminders**, ID `tmejcOyRm9IGlsN1`. The existing shop workflow remains
separate. Its phone normalizer now handles Nigerian local numbers correctly and
rejects missing recipients before calling Meta.

## Schedule and safeguards

The protected training cron processes email and WhatsApp independently.
WhatsApp reuses the registration's scheduled notices: Friday 7pm, Saturday 6pm
and Saturday 6:45pm WAT for a Saturday 7pm class. Only registered, active
accounts with recorded training-reminder consent, an open future session and no
reminder opt-out are eligible. Late registrants receive only remaining notices.

A delayed day-before notice has a three-hour grace period; the two same-day
notices have ten minutes. Expired notices are not replayed. Unique notice keys,
transactional leases and bounded concurrency prevent duplicate claims. An
uncertain outcome is held as REVIEW and is never automatically resent: check
the n8n execution and Meta reference before any operator intervention.

The approved utility template is `sureimports_training_reminder`, language
`en_GB`. Production requires `TRAINING_WHATSAPP_ENABLED=1`,
`N8N_TRAINING_WHATSAPP_WEBHOOK_URL` and
`N8N_TRAINING_WHATSAPP_WEBHOOK_TOKEN`. Local previews never send by default.
Generated workflow exports contain credentials and must remain outside Git.
The credential-free generator is `scripts/n8n/prepare-whatsapp-workflows.cjs`.

## Reporting and callbacks

Admin → Training contains the WhatsApp report under existing Training access.
Date and registration-search filters apply to it. Each claimed message saves
its actual recipient, sender, template, name and session, so later profile
changes do not rewrite history. The list is bounded to 50 messages and event
history is fetched in one batch.

`/api/meta-whatsapp-webhook` verifies Meta's raw-body HMAC with
`WHATSAPP_APP_SECRET`. GET verification uses
`WHATSAPP_WEBHOOK_VERIFY_TOKEN` (with the existing n8n token as fallback).
`WHATSAPP_PHONE_NUMBER_ID` restricts processing to the intended sender. The
WhatsApp business account must be subscribed to the correct Meta app; preserving
the app's existing webhook subscriptions avoids disturbing other integrations.

Meta acceptance is not delivery. Delivery/read callbacks, duplicate events,
out-of-order events and replies are stored separately. Read counts depend on
recipient privacy settings. Only replies attributable to training messages are
included. This report is not a replacement WhatsApp inbox.

Signed joining links carry a notice reference. Joining-page opens and Zoom
clicks are recorded only for the matching registration, once per notice/event
type. They indicate engagement, not attendance. No historical delivery/read
receipts are invented.

## Database and release

Install only the two additive migrations using their explicit installers:
`scripts/training/migrate-whatsapp-report.cjs` and
`scripts/training/migrate-whatsapp-messages.cjs`. They require `--apply` and,
for the guarded production target, `--production`. Do not run the historical
migration chain. Keep credentials and operational exports out of commits.

Use `tests/training-whatsapp.database.cjs` against the guarded isolated preview
database for scheduling, concurrency, consent/opt-out, callback and interaction
checks. Never point that test at production. Releases must use committed Git
pushes and the hosting Git integration under the owner's deployment approval.
