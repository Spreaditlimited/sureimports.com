# Saturday live training

Implemented across `sureimports.com` and `admin.sureimports.com`. The separately approved release installs the additive migration and production configuration before the Git deployments. Registration remains paused until a dedicated real Zoom room has been verified. Local previews never send real training emails or provision live rooms.

## Customer flow

- `/register`: required name, email and international WhatsApp number; reCAPTCHA action `training_registration`, origin/body checks and database-backed rate limits.
- The server assigns the next unstarted, open Saturday at **19:00 Africa/Lagos**, for 60 minutes. The page and API use the same scheduling policy. No date selector or weekly recurring enrolment.
- Programme/account and programme/email uniqueness prevent repeat enrolments. A programme-row lock serialises assignment and session cancellation. Repeated submissions preserve the original registration and do not queue another confirmation.
- Existing accounts are reused without changing their profile, password or verification. Blocked accounts are not reactivated. Public responses disclose no account existence or private booking link.
- New accounts use the existing pending-account/password-setup fields. A secure one-use setup link expires in 48 hours. Account creation, registration and confirmation/reminder outbox inserts commit in one transaction. This path deliberately avoids the generic webinar welcome queue and does not change marketing opt-outs.
- `/register/booking`: emailed signed link, valid until seven days after the session. Joining opens at 18:45 WAT and closes at 20:00 WAT. The link contains no submitted account ID or email. Raw Zoom host/start URLs are never saved or exposed.
- Calendar download, training-reminder stop control and `/dashboard/training` are included. A join click is recorded separately from manually confirmed attendance.

## Emails

Confirmation immediately; day-before reminder Friday 19:00; one-hour reminder Saturday 18:00; fifteen-minute reminder Saturday 18:45. Missed reminder times are never replayed. Cancellation sends a separate service update. Confirmation contains the account setup section only for accounts created through this registration.

`/api/cron/training` runs every minute using `CRON_SECRET`. The outbox has indexed due/lease lookups, a bounded batch, atomic claims and a 45-second work budget. Known provider rejections may retry (at most five attempts). Timeouts/lost acknowledgements and expired sending leases become `REVIEW`, never automatic resends. Reminder jobs wait for accepted confirmation. Already elapsed jobs expire. Cancelled sessions, stopped reminders, blocked accounts and known email bounce/complaint/suppression states are respected. Training messages do not reactivate marketing subscriptions.

Brevo sends go exclusively through the existing fixed-IP relay. A provider acceptance ID is recorded as **sent**, not claimed as inbox delivery. WhatsApp consent and number are stored, and the outbox has a channel key, but **WhatsApp sending is not activated**.

## Facebook lead tracking

Successful new training enrolments connect to the existing Meta Pixel and Conversions API as `Lead`, with `content_name: Free Saturday import training`, `content_category: training`, and server source `training_registration`. This measures training enrolment, including enrolments by existing customers, rather than treating every attendee as a newly created account.

Both channels use a stable opaque event ID derived from the saved registration for Meta deduplication. Repeated enrolments, blocked accounts and failed saves produce no conversion. Tracking requires affirmative optional-cookie consent (`consent=true`); training reminder consent alone does not enable advertising tracking. Development previews never emit these training lead events. Existing global page-view tracking remains governed by the site's cookie consent.

The browser uses the existing consent-aware event queue. The server uses `NEXT_PUBLIC_FACEBOOK_PIXEL_ID`, `FACEBOOK_CAPI_ACCESS_TOKEN` and optional `FACEBOOK_TEST_EVENT_CODE`; no new credentials are required. The existing CAPI transport hashes email and phone, with standard IP/user-agent and validated Meta attribution identifiers for matching. The event source URL is fixed to `/register`, without query strings or private booking/setup links. CAPI work runs after the registration response, independently of email delivery. Provider failures log a redacted operational error and do not fail registration. This is best-effort analytics, not a durable analytics outbox.

Verification: `node --test tests/training-marketing.test.cjs tests/training-policy.test.cjs` covers consent, local suppression, deterministic IDs, repeat/blocked/failed enrolments, HTTP response IDs, actual CAPI payload hashing, URL safety, missing configuration and provider failure. Tests use a mocked Meta endpoint; live Events Manager receipt must be checked after a separately approved release.

## Admin access

`/dashboard/training`, assignable via **Training & Registrations** in Manage Admin/Add Admin. Sidebar, route protection, server actions and read/edit permissions use service key `training`. Actions use the unified activity wrapper. The workspace shows sessions, registrations, attendance, confirmation state, queue counts and failed/uncertain messages. It supports pause/open registration, cancelling a future session, recording attendance and retrying positively rejected messages. Uncertain sends require provider-log reconciliation.

Zoom can be created once as a dedicated reusable `type: 3` room or verified by existing meeting ID. Waiting room and no join-before-host are checked. Interrupted provisioning is held for review, rather than blindly creating duplicate meetings. Confirm the host's licence, attendee capacity and availability before launch. Local previews refuse live room provisioning.

## Configuration before an approved production release

| Name | Application | Purpose |
| --- | --- | --- |
| `TRAINING_TOKEN_SECRET` | Website | Dedicated random secret, at least 32 characters, for signed registration links. Existing `JWT_SECRET` is the fallback. Keep stable for the lifetime of registrations. |
| `TRAINING_ADMIN_SECRET` | Website and admin | Matching project-owned random secret, at least 32 characters, authorising admin-to-website Zoom setup. Never expose to browsers. |
| `TRAINING_EMAILS_ENABLED` | Website | Set to `1` only after the transactional sender, relay permission and test send are verified. Local development ignores this flag and never sends real training mail. |
| `TRAINING_FROM_EMAIL` | Website | Authorised Brevo transactional sender; defaults to the existing verified `insights@sureimports.com`. The website's own relay profile must allow transactional sending from this address. Configuration presence alone does not establish send permission. |
| `BREVO_RELAY_URL`, `BREVO_RELAY_TOKEN` | Website | Existing website-scoped fixed-IP relay connection. Verify permission for `POST /smtp/email`, sender and required throughput. No direct Brevo key fallback. |
| `ZOOM_ACCOUNT_ID`, `ZOOM_CLIENT_ID`, `ZOOM_CLIENT_SECRET`, `ZOOM_HOST_USER_ID` | Website | Existing Sure Imports-owned Zoom OAuth configuration. Do not reuse another site's training meeting. |
| `CRON_SECRET` | Website | Existing scheduled-worker authentication. |
| `SUREIMPORTS_SITE_URL` | Admin | Website origin for server-side room setup; localhost:3024 in development, Sure Imports production otherwise. |

The additive migration is `20261230090000_live_training`, mirrored in both repos. It installs four new tables and starts with registration **paused** and no meeting. Apply once to the shared database during the separately approved release; then verify/configure the dedicated room and sender before opening registration. Do not copy the local placeholder room or synthetic accounts to production.

## Verification and local review

- `node --test tests/training-policy.test.cjs tests/public-form-security.test.mjs tests/local-captcha-bypass.test.mjs`
- `node scripts/training/migrate-local.cjs` refuses any remote/production database.
- `node scripts/training/test-local.cjs` checks real local database transactions/concurrency, account preservation, once-only enrolment, late and cancelled sessions, blocked accounts, worker deduplication, uncertain delivery outcomes, HTTP registration, signed booking, calendar and simultaneous one-use account setup. All delivery uses an injected recording sender and disposable `example.invalid` accounts. Existing commerce table counts are compared before/after.
- Admin: `node --test tests/training-access.test.cjs tests/admin-service-access.test.cjs`.
- TypeScript, targeted ESLint and shared design foundation checks run in both repos.
- Local registration: `http://localhost:3024/register`. Local admin: `http://localhost:3025/dashboard/training`.
- `scripts/training/seed-local-preview.cjs` adds only synthetic local data. Private links, the local-only admin review login, five rendered email previews, calendar and integration report are under ignored `.local/training-preview/`.

The existing preview database was offline and only partly initialised. Missing tables were added locally from the current schemas without altering existing tables or the recovery archives. The unrelated oversized `search_console_query_stats` index could not be created; this does not affect training. Other preview areas may still require their historical manual migrations/data. That local recovery did not access or change production.

Production migration: `scripts/training/migrate.cjs --production --apply`, with the verified production connection supplied securely through the environment. The installer is additive, records its checksum in `_prisma_migrations`, and refuses an unexpected target. Do not run local seeding or test scripts against production.
