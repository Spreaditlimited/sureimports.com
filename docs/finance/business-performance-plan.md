# Sure Imports: financial visibility and business performance

Prepared 31 December 2026. The local implementation now provides rate history, actual funding and freight allocation, reviewed sale contribution, growth measures, expenses, corrections, exports and period close. This document preserves the broader design; the implementation scope and operating instructions are in `business-performance-implementation.md`. Historical profit has not been verified. Production records and deployed code remain unchanged.

## Owner requirements

- Track purchasing fees, buyer remuneration, exchange margin, air-shipping margin and sea-shipping margin separately.
- Standard purchasing fee is configured in admin; preserve the actual fee charged, including discounts and partner agreements, rather than applying today's percentage to history.
- Buyer remuneration is 5% of actual product cost only. Supplier transport is excluded. Buyer actuals may be entered in RMB or USD; buyer funding is in RMB.
- Record the rate at which Sure Imports buys RMB. The configured system rate is the customer sell rate.
- RMB may be bought for one order or in a batch used across multiple orders.
- Record shipping-provider purchase rates per kg and per CBM. Freight/clearing is usually billed across several customers' shipments.
- Commercial targets: 5,000 monthly training registrations and 500–1,000 monthly orders; indicative average order value ₦200,000. Store targets separately from actuals.
- Target margins stated by owner: ₦2–₦5 per RMB, approximately US$1–US$2 per unit of air weight (confirm kg when configuring), ₦50,000 per CBM of sea freight. These are targets, not evidence of realised income.
- Follow the existing admin design contract and Git-only release process. New operational permissions must be assignable through Manage Admin.
- Corporate clients may transact entirely through invoices. Report their actual invoice contribution against documented costs; the owner's stated margin of up to 20% is not a flat rule for every invoice. Distinguish markup on cost from margin on sales and do not assume which an existing invoice represents.
- Group Buy retains the full 10% for Sure Imports because these purchases do not use commissioned buyers. Do not deduct the standard procurement buyer's 5% from Group Buy, or add another fee to an already inclusive customer price. Record the agreed 10% basis in the campaign costing and preserve actual charges and costs. Other direct costs still affect contribution.
- Gadget selling-price markups stated by the owner: RMB 500 per phone and RMB 750 per laptop. These include customer delivery allowances of RMB 150 per phone and RMB 200 per laptop. The resulting expected contribution before other costs is RMB 350 per phone and RMB 550 per laptop. Keep markups, delivery allowances and actual costs distinct; these figures are not verified final profit. Do not extend the rates to watches, tablets, wholesale phones or other categories without checking their applicable pricing/costing policy.
- Gadget order reporting should reuse each sold variant's supplier-cost, markup and sell-rate snapshots where available. Deduct applicable affiliate commission, payment charges, warranty costs, refunds and other direct costs separately. Do not automatically apply the procurement buyer's 5% to gadget sales. If delivery is already included in a supplier/landed cost record, do not deduct the same delivery cost twice. Show exchange margin separately using actual acquisition allocations, and ensure that it reconciles to total net sales minus total actual costs rather than adding a second margin to an already all-inclusive profit calculation.

## What the existing code provides

| Source | What can be reused | Limitation |
| --- | --- | --- |
| `admin/lib/financials/payment-volume.ts` | Aggregates payments, invoice payments and LineScout ledger records, avoiding the existing invoice-payment mirror | Foreign-currency reporting uses the current `exchange_rate` row. It must not be treated as historical settlement value or profit. |
| `orders`, procurement lifecycle and checkout snapshots | Recorded customer fee, VAT, currency rates and estimated shipping; immutable checkout snapshots where retained | Many legacy fields are optional strings. Current settings and current product rows cannot substitute for missing historical snapshots. |
| `admin/lib/procurement/operations-policy.ts` and `operations-store.ts` | Approved product/domestic budgets, RMB buyer fee, funding and returns, warehouse measurements and verification | No NGN acquisition-cost allocation for the RMB funded. An approved budget is not the same as a settled expense. |
| `training_registrations`, source measurements and user/order references | Cohorts, attributable registrations, first orders and repeat customers | Registration is not attendance; `joinedAt` is a join click, not proof of attendance. Unattributed customers remain unattributed. |
| Invoices, refunds, affiliate records, shop checkouts and Group Buy | Existing identifiers, collection evidence and liabilities | Service-specific mapping is needed. Wallet funding, invoice mirrors and refunds must not become duplicate revenue. |

Paths in the source table are relative to the relevant Sure Imports repository. The schema files in the website and admin are not currently identical; migrations must be reconciled rather than copied over wholesale.

## Interface

Create **Business performance** in the admin's finance navigation, with a registered `business_finance` permission. View and edit are independently assignable; no existing admin automatically receives it. Super admins retain their existing override.

Default route: `/dashboard/business-performance`, alongside the existing Payments and Invoicing navigation. Keep the existing payment records and invoice-creation flows in place; link their records to the finance workspace. Primary sections: Overview, Earnings by service, Rates & costs, Reconciliation, Growth, Expenses & close. Order contribution records provide drill-downs rather than introducing another operational order workflow.

1. **Overview:** a single date selector drives payment volume, business earnings, direct costs, contribution and completeness. Show comparisons and monthly trends, with definitions next to figures. Never label payment volume as revenue or contribution as net profit.
2. **Rates & costs:** dated RMB purchase rates and shipping-provider rates, alongside the current sell-rate settings. Provider, currency, effective date and notes are required where relevant. No default fabricated purchase rates.
3. **RMB funding:** record a purchase batch or per-order acquisition, NGN paid, RMB obtained, fees, execution date and reference; allocate actual RMB to buyer funding/orders. Show available and allocated balances. Rates entered without an acquisition amount provide an expected cost only.
4. **Freight bills:** record provider bill, currency, actual settlement cost, clearing inclusion, eligible shipment references and measurement basis. Preview allocations before confirmation. Separate kg and CBM, and record documented exceptions such as minimum charges and fixed surcharges.
5. **Order contribution:** show customer charges net of adjustments, product principal, fees excluding tax, buyer and affiliate commission, exchange margin, domestic transport and freight differences, payment charges and other direct costs. Each item links to its source. Missing costs remain missing.
6. **Growth:** training-to-first-paid-order cohorts, repeat-order rates, paid-order count, average order value and contribution by service. Show actuals alongside configurable targets; do not infer ad attribution or attendance.
7. **Expenses & close:** operating costs, monthly reconciliation, close/reopen actions, audit history and exports. Overheads must be captured before displaying operating profit.

Earnings by service must distinguish standard procurement, shipping only, corporate invoicing, retail/wholesale shop, vehicles and Group Buy. Corporate invoices use the actual net invoice amount and matched direct costs. Invoice receipts linked to shop or procurement orders remain one underlying sale, not a corporate sale plus a second shop/procurement sale. Group Buy has its own costing policy with no automatic buyer commission and no extra charge beyond the agreed customer price. The 10% must have an explicit campaign costing basis; until supplied, do not derive it by guessing whether it means markup, sales margin or a fee on product value.

Use shared admin buttons, fields, search and status components, existing theme colours and responsive content widths. Keep technical ledger terminology out of the primary task flow.

## Rate history and valuation

- Keep dated buy-rate records; retain the source and who entered each record. Corrections create a new version with a reason, preserving the earlier value.
- Snapshot the customer sell rate at the actual charge/payment event. Changing today's sell rate must not revalue old sales.
- Select the applicable purchase-rate record for a cost estimate and store that reference. Realised costing uses the actual acquisition batch allocation or documented per-order acquisition.
- A new purchase rate does not revalue existing RMB balances. When orders use mixed acquisition batches, calculate their actual allocated NGN cost rather than using the latest rate for the entire balance.
- Keep FX gains on matched principal separate from the purchasing fee and shipping margin. Record buyer remuneration at its allocated acquisition cost. Do not earn the exchange spread twice by also including the same principal gain in another margin component.
- Shipping purchase-rate rows include provider, origin/destination, service, KG or CBM, currency, effective date, clearing inclusion, minimums and surcharges. They provide expected costs. A verified bill and settlement allocation determine actual cost.
- Foreign currency costs require dated settlement/conversion evidence. Missing NGN settlement costs prevent a confirmed NGN margin.

## Posting and allocation controls

- Use exact decimal money/rates with explicit currencies and units; never floating point arithmetic for the new ledger.
- Events have a unique source-system/source-event/component identity so retries, invoice mirrors and partial payments cannot duplicate earnings.
- Distinguish collection, customer credit/deposit, revenue, payable, expense and refund. VAT and customer product principal are not assumed to be business earnings.
- Capture service-specific charge breakdowns at payment/reconciliation. Support partial payments, payment reversals, refunds, rebates and reduced-fee orders.
- Allocations run in transactions with locking/revision checks. Prevent over-allocation of RMB, NGN cost and shipment quantities. Reconcile rounding remainders exactly.
- A kg bill is allocated across its kg shipments and a CBM bill across its CBM shipments. Never mix measurement units in a divisor. Exceptions require an explicit, documented allocation basis.
- Preserve unallocated batch balances, supplier liabilities and customer refund balances. Paying a supplier or funding a buyer is not automatically a new expense if an existing payable already accounts for it.
- Posted entries are immutable. Corrections use linked reversals/replacements. Closed periods require an authorised, audited reopening or a later-period adjustment.
- Exclude explicitly marked admin-training/test orders. Existing approved orders were excluded from the new buying workflow by the owner; do not fabricate operational actuals for them.
- Enforce the same finance permission on pages, APIs, exports and mutations, and retain linked-order permissions. Unified activity logging must identify the acting admin.

## Reporting completeness

Every order/report component carries one of: expected, approved budget, actual cost recorded, reconciled, missing evidence, excluded. The overview must show how many orders and what value have complete cost coverage. Totals over an incomplete subset must be explicitly described as that subset, not as whole-business profit.

The dashboard must distinguish period activity from cohort conversion: registrations in a month and orders paid in that month are separate measures. A registration cohort's conversion counts distinct eligible customers making their first paid order within a defined window. Repeat-customer rate, repeat-order share and average order value require explicit denominators. Target comparisons use the same definitions as actuals.

## Delivery stages and acceptance

1. Rate history and cost capture: additive schema, assignable finance access, buy-rate log, carrier rates, audited corrections, local empty states and representative synthetic records.
2. Actual-cost matching: individual and pooled RMB funding, multi-shipment freight bills, transactional allocations, exact rounding, paid-order charge snapshots and component-level contribution. Prove that rate updates do not change previous snapshots and that retries cannot duplicate entries.
3. Portfolio and growth reporting: historical-data coverage review, deduplicated event ingestion, cohort metrics, expenses, comparisons, filters, exports and monthly close. Bound aggregate queries, use indexed date/source keys and avoid per-card or per-order query loops.

Before any release: run permission assignment/denial/revocation tests, decimal and mixed-batch allocation tests, refund/partial-payment/idempotency tests, historical-rate preservation checks and desktop/mobile theme checks. Use isolated local data, with outbound payments/messages disabled. Inventory any historical gaps instead of synthesising costs. No schema changes on production or Git push until the owner approves that specific release.
