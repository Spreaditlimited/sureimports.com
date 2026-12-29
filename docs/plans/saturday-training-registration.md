# Saturday training registration — audit and implementation proposal

Owner requirements: public `/register`; training every Saturday at 19:00 WAT, 60 minutes; one attendance per person; registration assigns the next available Saturday automatically, with no date selector. New registrants receive a Sure Imports account and a secure setup link. Existing accounts are reused. Build locally for review; production changes need a separate approved Git release.

## Audit findings

- `lib/consultation.ts`: working server-to-server Zoom OAuth integration; token caching and create/read/update/cancel helpers. Current creation uses scheduled one-off meetings (`type: 2`) for paid consultations, `Africa/Lagos`, waiting room and no join-before-host. Reuse the authentication/client, not consultation payment logic or a private consultation meeting.
- Read-only Zoom authentication succeeded with configured credentials. The meeting-list request was rejected with HTTP 400/code 4711: missing `meeting:read:list_meetings` / `meeting:read:list_meetings:admin`. An existing suitable training meeting/link has therefore not been verified. No meetings were created/edited/started. Follow-up scope comparison with Tochukwu Tech confirmed both projects use the same configured Zoom account and application. Granted scopes include meeting creation, specific-meeting read and meeting update. Only meeting listing is missing. This does not block creating one dedicated reusable room and storing its returned ID/link; verify host capacity/licence and schedule conflicts before launch. Additional listing permission is optional unless importing an existing unknown meeting.
- Tochukwu Tech `lib/zoom.ts` provides `createNoFixedTimeZoomMeeting` (`type: 3`), and `lib/course-live-sessions.ts` reuses stored meeting details across sessions. Adopt that pattern for a dedicated Sure Imports training room: create it once, store its ID/join URL, and have the Sure Imports session records control Saturday dates/times. No listing call per registration is needed. Keep room validity visible to admins; do not reuse the actual Tochukwu Tech course room. Zoom recurring-meeting reference: https://support.zoom.com/hc/en/article?id=zm_kb&sysparm_article=KB0064248 .
- `lib/auth/resolvePublicAccount.ts`: existing new-account flow with random password, account setup token, 48-hour expiry timestamp, affiliate attribution and welcome queue. The helper deliberately requires login when an unauthenticated request supplies an existing email. A training-specific service needs safe email registration without changing account ownership or granting authentication. Do not relax that safeguard for existing checkout/financial flows.
- `app/api/auth/password-reset-link/route.ts`: currently checks expiry only for selected login-key types. Explicitly support the training setup key and enforce expiry/one-use. Existing setup email contains checkout wording and completion says password reset; add training-appropriate content without changing normal password-reset behaviour.
- `lib/webinar/*` and admin `lib/webinar/*`: recorded buying walkthrough, watch progress and a once-only account welcome. These are not live-session enrolment/reminder infrastructure. Avoid duplicate generic welcome/training messages for the new account entry path.
- Transactional mail uses the common branded template and Hostinger SMTP. Admin marketing code supports Brevo/SES/Hostinger; the inspected local selection is Brevo. Brevo REST is required to use the approved fixed-IP relay (`lib/brevo-transport.mjs`). Verify production relay credentials, sender authorisation, transactional endpoint permission and throughput before enabling training mail; local files do not establish production readiness.
- Website/admin have authenticated cron patterns and persistent queue/claim examples. Admin marketing cron runs hourly, which is insufficient for a 15-minute reminder; use a dedicated due-message worker.
- `lib/security/publicFormGuard.ts` supplies shared rate limiting/origin/body/CAPTCHA controls; `lib/marketing/registrationConversion.ts` supplies Meta conversion attribution/deduplication. Adapt with a separate training registration event, avoiding duplicate account-signup counting.
- No `/register` page or live-training registration models found in the inspected application routes/schema. Do not repurpose the recorded-webinar welcome table.

## User journey

1. `/register` shows free live training, what people will learn, the actual next available Saturday, 19:00–20:00 WAT and Zoom format. Mobile-first form: name and email; phone/WhatsApp optional. No password or date picker. Use existing public design, page width, header/footer and a lightweight video/poster presentation.
2. Server assigns the next open, unstarted Saturday occurrence. Use `Africa/Lagos`; store UTC (19:00 WAT = 18:00 UTC). At/after 19:00 on Saturday, a new registration belongs to the next available Saturday. Cancellations/closures must affect the displayed and assigned occurrence consistently.
3. Deduplicate the person by normalized email and linked account, with one active enrolment in this training. Repeated submissions return the existing result and cannot create another account, booking or email schedule. No weekly auto-enrolment and no public choice of later dates. Do not promise detection of one physical person across unrelated email aliases.
4. Existing signed-in accounts are prefilled. Existing signed-out email accounts are reused for email-only training correspondence; no automatic login, password reset, private-data exposure or mutation of account name/phone from an unverified form. Existing blocked accounts are not reactivated. Sensitive management stays behind normal authentication or a narrowly scoped emailed training token.
5. For a new address, create the pending Sure Imports account and training enrolment using the existing setup mechanism. Training confirmation includes its secure account-setup link; training participation does not require first choosing a password. The setup link expires after 48 hours and is single-use; provide the established recovery path. Clearly disclose account creation on the form.
6. Confirmation page shows the assigned date/time, add-to-calendar and instructions. Use one confirmation email with a new-account setup section, rather than several competing welcome emails. Existing customers do not receive a new password/setup email. Never disclose account-existence details in the public API response.

## Zoom

Use the Tochukwu Tech pattern: one dedicated reusable no-fixed-time Zoom room (`type: 3`) created once and stored, with each Sure Imports occurrence scheduled internally for Saturday 19:00–20:00 WAT. If a known existing Sure Imports training meeting ID is available, inspect it with the already granted specific-meeting read scope before reuse. Do not reuse paid-consultation meetings or assume the personal meeting room is the correct venue. Validate licence, capacity, waiting room and passcode; disable join-before-host.

Registration is handled by Sure Imports so attendees do not complete a second Zoom registration form. Send the attendee join URL, never the host start URL. A stable Sure Imports training join URL can resolve the current meeting centrally while tying join clicks to the assigned enrolment. A join click is not evidence of actual attendance. Zoom attendance reporting requires the appropriate additional read/report/webhook permissions and reliable identity matching; otherwise label join-click metrics honestly and let assigned admins record attendance.

## Emails

| Message | Send time (WAT) |
|---|---|
| Registration confirmation, session details, calendar invitation and setup section for new accounts | Immediately after registration is saved |
| Day-before reminder | Friday 19:00 |
| One-hour reminder | Saturday 18:00 |
| Fifteen-minute reminder | Saturday 18:45 |

Only future reminders are scheduled. A late registrant does not receive a backlog of missed reminders. Stop reminders for cancelled registrations/sessions and after the assigned session. Include a training-reminder cancellation control. Preserve known hard-bounce/complaint/provider blocks. Do not silently resubscribe existing marketing opt-outs. Training notices are their own requested service; general offers/newsletters remain under their existing audience rules.

Use a dedicated persistent outbox and the approved transactional-capable sender through the fixed-IP relay, subject to deployment configuration verification. Persist reminder channel preferences and make the outbox channel-aware so WhatsApp can be added later without rebuilding enrolment or sending both channels unintentionally. Store provider IDs, attempts and outcomes. Commit registrations independently of provider availability; failed mail remains visible/recoverable. Known transient failures use backoff; unknown send acknowledgements must be reviewed/reconciled rather than blindly duplicated.

## Additive data and efficient delivery

Proposed entities: training programme/settings, Saturday session occurrences, single-person enrolments and training email outbox. Keep new data separate from financial/order/paid-consultation tables. Unique keys cover programme/account or normalized email, occurrence and message kind; indexes cover due-message status/time and session enrolments. Store the assigned occurrence, not a recalculated future date in reminder emails.

Persist registrations/account changes and outbox entries transactionally. Claim bounded indexed batches with leases, per-message deduplication and provider throughput limits. A minute-level cron checks due jobs, without scanning all customer accounts or creating a cron per registrant. Detect queue backlog early enough to meet Saturday reminder windows.

## Admin and customer controls

Add a compact Training section following the admin design contract: next session, registration list, account/setup state, message status/errors, templates/previews, Zoom configuration and session cancellation. Make `training` assignable in Manage Admin/Add Admin, with matching sidebar, route and server permissions. Record changes through the existing unified activity log. Show the enrolment/session in the customer's authenticated dashboard, with joining instructions for the assigned date.

## Implementation sequence and checks

1. Define additive schema, automatic next-Saturday policy and single-enrolment rules; adapt the reusable-room pattern and confirm the meeting/sender configuration.
2. Implement the public page/API, safe account reuse and pending-account setup.
3. Implement confirmation/calendar email and reliable reminder outbox/worker.
4. Add assignable admin controls, dashboard enrolment view and attribution reporting.
5. Test new/existing/pending accounts, duplicate/concurrent submissions, setup expiry/use, banned accounts, Saturday cutoff, UK daylight-saving independence, late registrations, session cancellations, provider failures, duplicate cron runs and overload/backlog behaviour. Test dashboard ownership, permissions and revocation. Visually inspect mobile/desktop.
6. Show the local flow and test-email previews. Do not send real messages or change live Zoom meetings as part of the audit. Production migration/configuration/activation and release happen only with the owner's specific approval; release via committed Git pushes and host Git integration, after reconciling the live commit.

## Follow-up: Tochukwu Tech reference and scope verification

`tochukwunkwocha-next/lib/zoom.ts` creates a reusable no-fixed-time meeting (`type: 3`). `lib/course-live-sessions.ts` supports shared meeting reuse and tracks reminder deliveries separately for email and WhatsApp with per-recipient/channel deduplication. `lib/transactional-whatsapp.ts` sends approved-template messages through a configured workflow. Reuse these design patterns, with Sure Imports-owned sender/template settings; do not copy credentials or reuse the actual Tech training room.

Read-only OAuth checks confirmed the same configured Zoom account/application and scopes in both projects. Both can authenticate. Relevant granted scopes: `meeting:write:meeting:admin`, `meeting:read:meeting:admin`, `meeting:update:meeting:admin`. Neither currently has `meeting:read:list_meetings:admin`. The missing listing permission prevented discovery, but is not a prerequisite for creating and persisting a dedicated training room. No permission changes, app/database changes, messages or Zoom meeting changes were made during this audit.

WhatsApp number is compulsory. Capture it in validated international format and record the disclosed training-reminder permission. Implement email reminders first; keep a channel-aware outbox and dedicated Sure Imports WhatsApp configuration ready for later activation. Do not enable or send WhatsApp reminders as part of this planning update.
