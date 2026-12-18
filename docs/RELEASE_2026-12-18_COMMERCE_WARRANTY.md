# Commerce, warranty and procurement field-limit release — 18 December 2026

Owner instruction: “Kindly deploy all changes.” The approved release includes the main website and admin application. Application deployment uses committed pushes to `master` and `main`, respectively, through Vercel's Git integration.

## Included

- Admin-managed retail/wholesale shop content and buying guides; integrated retail listing content fields.
- Vehicle content within Vehicles, with gallery upload/replace/remove/reorder/cover controls, integrated buying information and concurrent-edit protection.
- Retail phone/laptop warranty claims, private image/PDF evidence, owner/permission checks, customer timelines, staff workflow, fee approval/verification, manually recorded return shipments, repair/replacement and resolution.
- Procurement product text limits and counters: name 191, URL 2,000, specifications 10,000; corresponding add/edit/public-order server validation.
- Marketing audience automation code and suppression-preserving consent handling, gated off pending its operational rollout.

The live deployments before release matched repository HEAD: main `cc7a278786170cc6e31d11007522366390b580f9`, admin `0d6bb231cec1b27eaebac4363416874583171542`; both reported Git source. Both remote branches matched local HEAD after fetch. No live-only source recovery was required. The sitemap correction `97f19de` is preserved in the main branch's ancestry.

## Database and configuration

The shared production database received twelve additive feature tables: two CMS, seven warranty and three audience/control tables. CMS migration seeded 237 existing content sections and moved 166 effective product descriptions/features/specifications into their existing admin fields. Before-records and schema/content hashes are stored privately under `/private/tmp/sureimports-all-release-20261218/`. Migration verified no changes to prices, availability, conditions, product names or images. No synthetic preview records were migrated to production. No claims, emails, payments or courier bookings were created.

Both production apps are configured with warranty enabled and the public navigation enabled. Warranty notifications, optional video uploads and automatic Fez bookings remain disabled. The two apps share a newly generated server-only CMS preview key; admin's preview destination is `https://www.sureimports.com`. No secrets, environment files, operational exports or local database files belong in Git.

`SHOP_AUDIENCE_SYNC_ENABLED=false`; its control row also remains unready. Code deployment does not complete the historical suppression seed or update the scheduled campaign recipient notices. Those operational steps are documented in `SHOP_AUDIENCE_AUTOMATION.md` and must finish before enabling audience membership automation. No existing campaign schedule or audience was changed by this release.

Fez collection/redelivery is booked by staff using the existing process, then recorded in the claim. There is no live automatic Fez booking integration. Optional video endpoints now have an independent off-by-default server flag (`WARRANTY_VIDEO_ENABLED`), matching the customer UI; photo/PDF evidence remains available. New laptop/legacy entitlements still require verified sold terms/delivery evidence; do not invent dates or charges.

## Checks

Both production builds passed. Main standalone TypeScript and admin build TypeScript passed. All 127 selected main-site tests and 23 admin tests passed, covering CMS policy/store/listing transactions, warranty policy, procurement field limits and restored drafts, authentication, audience safeguards, checkout, image rendering, shop copy and vehicle/gallery/finance behaviour. Targeted lint, both foundation 1.1.0 checks and whitespace checks passed.

Prior local real-database and HTTP checks covered the full warranty lifecycle, six extra cost branches, reminder deduplication/retries, private media access, ownership, duplicate claims and stale writes. Native Safari inspection covered customer/admin desktop and mobile warranty screens and verified a pasted 210-character product title stops at 191. Tests use synthetic local records and injected email/payment/courier substitutes.

Test harnesses were aligned with real dependencies: checkout snapshot imports, the sign-in origin helper, CMS components in image rendering and the certificate-aware procurement database factory. The legacy mandatory-address fixture now explicitly uses a non-Nigerian destination, preserving its assertion alongside the existing Nigeria office-pickup behaviour. No application shipping policy was changed for that test.

## Release verification and rollback

After pushing, verify each deployment reports READY, Git source and the exact pushed SHA. Check storefronts, the warranty entry, authenticated admin navigation, private API access and the production procurement validation response. Store deployment and smoke-test receipts privately; keep this document free of customer data.

Rollback uses Git changes/feature flags, never direct source deployment or CLI promotion. Preserve the additive tables, revisions, claims and evidence. CMS public loaders retain bundled fallback content on storage errors. Disabling warranty UI/notifications must not remove existing case history. Reconcile any later release against the then-current live commit again.
