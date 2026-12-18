# Automatic shop campaign audience — local implementation

Prepared 18 December 2026. **Not deployed. No production schema migration has run.** The direct owner-requested addition of the owner's address to Brevo list 31 is already complete and recorded privately; it is separate from this code release.

## Behaviour

- An account with `userCid=VERIFIED` and active/default account status becomes eligible for **Brevo list 31**, the native retail/wholesale/car campaign audience. Account activation is an eligibility basis, not a fabricated marketing opt-in. With this feature enabled, the normal verification route no longer demands a second marketing confirmation from that account.
- A popup/newsletter subscriber becomes eligible after the existing marketing confirmation is approved. Merely opening the popup, requesting a resource, submitting an unconfirmed email or creating an unactivated account does not add them.
- Account verification and marketing consent updates notify a durable queue. A five-minute cron discovers missed events across alternate activation paths and confirmed popup contacts. It retries failed writes, verifies remote additions, honours provider throttling and uses a global lease against overlapping runs.
- Historical unsubscribe/bounce/complaint/test exclusions are imported from the existing private reconciliation before activation. Local withdrawals and provider blocks remain authoritative. Activation never clears them. Explicit owner subscription approval can be recorded separately, as done for the owner address today. Historical suppression clearance is not automated by this release.
- List changes are specific to list 31. Other brands' lists and provider block flags are not changed. Nothing creates or sends a new campaign or resends a past issue.
- Existing confirmed contacts entering the shop audience are held out of the overlapping weekly sequence until the configured end-of-campaign date. Existing sequence progress and completed/cancelled enrolments are preserved.

## Code

`lib/marketing/shopAudiencePolicy.ts` separates eligibility bases and exclusions. `shopAudience.ts` provides the persistent queue, recovery scan and Brevo list consumer. `/api/cron/shop-audience` is authenticated using `CRON_SECRET`; `vercel.json` schedules it every five minutes. Account verification and the existing consent-change notification hook feed the queue. Pending re-subscription keeps an old withdrawal until the confirmation is actually approved; bounced/complained/test/suppressed records cannot be reactivated through a resource request.

The application does not currently have a Brevo API key in its local environment. Deployment configuration is required; no key has been copied into source or an environment file during this task.

## Explicit rollout gates

1. Obtain express approval for this specific code/database rollout. Reconcile the live source/commit with Git, run the checks, commit and push only through the hosting provider's Git integration. No direct Vercel CLI deployment.
2. Apply the additive `scripts/marketing/shop-audience-schema.sql` with the worker disabled. Its control row defaults to `ready=FALSE`, preventing any sync before the audit seed is complete.
3. Keep the private reconciled audit and explicit owner approval receipt outside Git. Run `seed-shop-audience.cjs --audit=/private/path/final-private.json --owner-approval=/private/path/owner-list-addition-result.json` first in dry-run mode. The current dry run reports **8,679 audited accounts, 472 historical holds and one explicit override**, giving an expected maximum **8,208** for the existing cohort. This maximum is not a fresh provider delivery count.
4. Before applying the seed, compare the current live list to the reconciled expected membership. The script reads the actual Brevo list and rejects unexpected members rather than deleting them. Apply with `--apply --weekly-resume-at=2027-01-18T09:00:00Z` only under approved operational scope. The seed preserves the existing audience and only then sets `ready=TRUE`. It sends no email. Do not rerun it over an enabled or already-seeded table.
5. Configure **server-only** `BREVO_API_KEY`, `CRON_SECRET` and `SHOP_AUDIENCE_SYNC_ENABLED=true` for the main website. Reuse the appropriate account credential securely, not in Git. Verify the live cron authorization/configuration. An absent/false enable flag causes no queue/provider work.
   Twelve local recipient-notice previews are prepared in `deliverables/shop-email-month-20261218/popup-audience-recipient-notice-preview`. Apply those notices to the upcoming campaigns before enabling non-account popup subscribers, so the footer accurately includes both active-account customers and people who subscribed to updates. The current live campaign notices have not been changed. Existing delivered emails cannot be changed.
   Popup and confirmation copy have been updated locally to describe product offers/import updates and the expected three-per-week frequency.
6. Demonstrate a new activation and a confirmed popup opt-in joining list 31, an unverified signup remaining absent, a suppressed address remaining excluded, a retry recovering, and a withdrawal removing only shop-list membership. Use controlled owner-approved test addresses; do not email arbitrary recipients.

## Checks and limits

The local tests cover independent eligibility, historical/local/provider suppression, duplicate membership, concurrent consumers, withdrawal racing an addition, provider throttling and successful HTTP responses without confirmed list membership. The dry-run seed reads the previous audit without changing production data.

The consumer processes at most two contacts per run and reserves time within the route duration. Normal additions take up to three provider calls (read, add/create, verify); 429 responses defer the global consumer according to provider backoff. The API allowance is shared with other operations, so large backlogs can take longer than five minutes. Failed jobs retain their state and error code for inspection. Provider-native unsubscribe/block handling continues to apply to already-scheduled campaigns.

This release does not automatically clear historical unsubscribes after a new popup request, migrate all shop content to admin or implement the warranty claim feature. Those remain separate controlled operations.

## Local validation, 18 December 2026

- 23 audience, account-verification, newsletter and unsubscribe checks passed, including the new consumer and confirmation flows.
- TypeScript check and focused ESLint passed. `git diff --check` passed.
- Production build passed with database access; the first sandbox build also compiled but could not fetch database-backed blog slugs, so it was repeated with access rather than accepted as complete verification.
- The broader existing `meta-registration.test.cjs` suite has three loader failures in unchanged code paths (`openaiEvents` and `publicFormGuard` dependency stubs). These are not claimed as passing.
- Private audit seed dry run: 8,679 audited, 472 historical holds, one explicit override, expected existing-cohort maximum 8,208. No seed applied, provider enrolment automation enabled, code pushed or deployment triggered.
