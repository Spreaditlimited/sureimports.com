# Training registration measurement

The registration page was absent from the shared consent notice's route list.
It now has the notice and an always-available **Cookie preferences** button.
An existing accepted or declined choice is respected; registration never requires
accepting optional analytics. No choice and an explicit decline are recorded as
different skip reasons. Reminder permission remains separate.

## What is recorded

Each new registration gets one `training_measurement` row in the same transaction.
It stores the optional-cookie consent state and, with acceptance, bounded campaign
labels and a broad referrer category. It does not persist full landing/referrer
URLs, fbclid, fbp/fbc values, contact details or setup/invitation tokens.

The browser retains a consented campaign source for up to 24 hours in the same
tab. Direct returns do not overwrite it. A new tagged campaign replaces it;
declining clears the optional source cache. This is source evidence, not a
claim that Meta credited a conversion to an ad. Do not merge registrations with
ads solely because the timestamps are close.

For a new registration, browser and CAPI use the same opaque event ID and event
name. CAPI updates the durable record through `PENDING`, `SENDING`, then `SENT`
or `FAILED`. A successful acknowledgment records `events_received`, a bounded
provider trace ID and time. Failures retain safe HTTP/provider codes, without
provider messages or the request payload. No configuration and local previews
record explicit skip reasons. Tracking remains disabled locally.

There are at most three network attempts for transient failures, using the same
ID and event time. Permanent errors stop immediately. An atomic claim prevents
parallel sends. A receipt-write failure after acknowledgment does not trigger
another network send. An interrupted background task can leave `PENDING` or
`SENDING`; these are unresolved records, not evidence of successful delivery.
Logs include the opaque event ID for investigation. Existing registrations are
not backfilled with fictional sources and are not replayed as fresh leads.

Meta's acknowledgment means **received**, not **attributed to this campaign**.
Consent, matching, attribution windows, reporting delay and cross-browser journeys
can affect reported results. Website registration totals remain authoritative
for registrations, not paid-ad performance.

## Links for the team

For conversations known to have started from the training ad, send:

https://www.sureimports.com/register?utm_source=whatsapp&utm_medium=conversation&utm_campaign=china_import_training_2027&utm_content=ad_chat_followup

For general WhatsApp enquiries, use `utm_content=general_chat` instead.
For the founder's organic Facebook post, use:

https://www.sureimports.com/register?utm_source=facebook&utm_medium=organic_social&utm_campaign=china_import_training_2027&utm_content=founder_post

Keep the ad's existing paid-social tags. Dynamic `campaign_id`, `adset_id` and
`ad_id` labels are also supported if added in a separately approved ad edit.
Do not fabricate a Meta click ID in WhatsApp links. Tags can be forwarded and
are therefore not proof of a unique paid click. These links do not change or
send any existing WhatsApp reply automatically.

## Review and release

Before deploying code, apply only the additive
`20261230110000_training_measurement` migration to the intended database using
`scripts/training/migrate-measurement.cjs --apply`. Production requires explicit
release approval, the production environment and the `--production` flag. The
installer verifies the expected host/port/database and migration checksum. Do
not run the historical migration chain. The new application code requires the
new table; install it before the approved Git release.

Local installation:

```sh
node --env-file=.env.development.local scripts/training/migrate-measurement.cjs --apply
node --test tests/training-marketing.test.cjs tests/training-acquisition.test.cjs
node scripts/training/test-local.cjs
node --env-file=.env.development.local scripts/training/report-measurement.cjs
```

The report is read-only and separates historical registrations without a
measurement record from new recorded consent/source/delivery states. It does
not expose customer details. Test Meta delivery with mocked responses locally;
after a separately approved release, verify a genuinely new, consented ad-click
registration in the database, provider receipt and Meta Events Manager before
claiming attribution is repaired. Do not replay historical tests as leads.
