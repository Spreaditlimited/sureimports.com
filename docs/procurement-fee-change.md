# Purchasing fee change — 30 December 2026

Owner-approved standard public purchasing fee: **10% of product cost**.
Training invitation reward after ten confirmed invitations: **7.5%**, advertised as **25% off the purchasing fee**. Goods and shipping are not discounted. VAT remains calculated on the actual purchasing fee under the existing destination policy.

Both apps use the existing `exchange_rate.service_charge` admin setting. The isolated preview was changed from 15 to 10 for verification. The production purchasing fee is configured through the existing Service Charges admin screen; the approved release sets it to 10 and records the change in the activity log. No order backfill is needed or permitted for this rate change.

Saved and on-hold estimates follow the current public setting. An eligible unpaid invitation reward uses 7.5% (or the configured fee if it is lower). Existing approved/paid orders retain their stored fee, including earlier redeemed 10% rewards. Missing historical fee snapshots retain the historical 15% fallback rather than silently adopting today's price. Existing partner pricing agreements remain separate. Outstanding payment-provider checkout snapshots are preserved by the existing payment reconciliation paths.

The buyer's internal 5% remuneration remains product-only and unchanged. It is not the customer's purchasing fee.

Updated copy: training registration recognition board, My Training, registration/reminder emails, reward application response, order fee display, admin invitation guidance and invitation documentation. FAQ answers continue resolving the fee from the live admin setting.

UI disclosures use a shared native summary and decorative plus/minus indicator in each app. Native details preserve keyboard support and the open attribute; Radix accordions use their existing data-state; custom panels have explicit expanded state. Navigation, pagination, selects, modal close controls and quantity adjustment retain their existing controls.

Before release: reconcile the live Git commits, review the accumulated procurement changes separately, run checks, obtain specific owner deployment approval, then deploy only committed Git pushes through the hosting Git integration. Verify the setting and a new order estimate after release without editing historical invoices or payments.
