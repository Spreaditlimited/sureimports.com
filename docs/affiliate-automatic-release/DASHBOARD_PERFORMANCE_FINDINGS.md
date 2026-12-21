# Affiliate dashboard performance investigation

21 December 2026. Owner observed slow affiliate dashboard navigation while the approved affiliate release was being prepared. Read-only profiling used the existing production database and the exact dashboard source currently deployed (cb23316), through the existing secure connection. No customer details, cookies or payment data were exported.

## Measured database functions

Three executions per function from this machine, with a reused Prisma connection:

| Function | SQL queries | Elapsed range |
| --- | ---: | ---: |
| Shared header notifications | 5 | 142–599 ms |
| Overview | 16 | 363–967 ms |
| Referrals | 4 | 89–248 ms |
| Earnings | 7 | 335–372 ms |
| Payouts | 5 | 204–307 ms |

The initial connection plus account-ID selection took 429 ms. These are local-to-production database-function measurements through SSH, not authenticated browser navigation or production server timings. They cannot be added directly to predict a page's TTFB because layout/page work may overlap and connection-pool/network behaviour differs in Vercel.

## Code findings

- Overview and layout independently retrieve overlapping available-commission and payout-account information. Refund deductions are queried in both. Overview also separately counts the same referral/conversion tables several times and loads service relations through multiple queries.
- Layout waits for notification data before rendering the dashboard frame. The existing page loading skeleton is inside that frame, so it cannot mask all of the initial layout wait.
- `currentAffiliate` already uses React request memoization. It should retain immediate session/account checks; do not cache authentication across requests. An expired last-seen timestamp adds a session write.
- Navigation already uses Next Link. This is not a missing client-side-routing implementation.
- Vercel currently runs the affiliate app in iad1. Do not change region based only on these local timings; first measure authenticated production function duration, database locality and pool behaviour.

## Recommended focused follow-up

1. Reuse request-scoped financial summaries between layout and page; keep payout and refund checks fresh, with no shared cross-user cache.
2. Consolidate compatible referral/conversion aggregates and eliminate unnecessary relation fetches.
3. Stream nonessential notification content separately so the authenticated frame can appear promptly.
4. Cache only public service configuration with deliberate invalidation; never blanket-cache live payout balances.
5. Measure authenticated navigation and query counts before/after with the same account and production region. Check indexes with EXPLAIN before adding any.

The visual/automatic-release deployment does not modify dashboard queries or authentication. This investigation found pre-existing costs. No unreviewed performance implementation was added to that release.
