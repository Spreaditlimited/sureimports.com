# Editable website FAQs

Local review: `http://localhost:3024/faqs` and `http://localhost:3025/dashboard/website-faqs`.

The library begins with 64 answers in ten groups covering first orders, purchasing, the China warehouse, charges, delivery, goods eligibility, payments, shops, business services and support. The seed is in `content/faqs/defaults.json` and is not read as the live public content. Published database content is authoritative.

Owner-confirmed operational facts: standard consolidation is free; the Guangzhou postcode is 510000; shipping-only onward delivery from Lagos costs extra, normally uses Fez with tracking, and can use another waybill method at the customer's choice. Other operational answers were checked against current shipping/warranty policy, service flows and company records. Air/sea numbers come from the existing public Nigeria rate settings, not prose defaults.

## Publishing and access

The additive `website_faq_content` table keeps a private draft, published snapshot, revision and editor/publish timestamps. Saving a draft leaves the public snapshot unchanged. Publishing saves the current document and its enabled answers atomically. Hidden answers and empty groups do not appear publicly. Drafts can contain incomplete hidden questions; an enabled question must be complete. A conditional revision update rejects stale saves instead of overwriting another admin's work.

`website_faqs` is an independently assignable admin service. Manage Admin and Add Admin use the shared service list; its page, sidebar and API use that same permission. Super admins retain implicit access. Other services do not imply FAQ access. Writes join the unified activity log and record the acting admin, action, revision and counts. The editor follows the existing button and search controls and supports group/question ordering, visibility, related links and search-preview text.

Public reads select only `publishedJson` and `publishedAt`, cached for 60 seconds and shared within a request. Search is performed in the browser with no per-keystroke API/database requests. The Nigeria rate panel uses one bounded public-rate query. No customer/order records enter the FAQ response.

## SEO

The canonical is `/faqs`; the page is indexable, linked from About and the footer, and included in the sitemap. Metadata uses the published editable search title/description and a page-specific share image. All answers and native disclosures are rendered in server HTML before browser filtering. Each question has a stable deep link. FAQPage and breadcrumb JSON-LD reflect the published answers only; no claim of a Google FAQ rich-result benefit is made.

The topic is “importing from China to Nigeria FAQs”. Broad buying, shipping and beginner-guide queries retain their existing service/article owners. Short operational answers link to those owners for detail. Private GSC findings and measurement windows are in the local review folder, excluded from Git.

## Setup and release

1. Apply `prisma/migrations/20261230190000_website_faq_content/migration.sql` once to the shared database. The matching additive model/migration exists in both repositories; do not run broad pending migrations.
2. Initialise the singleton record with the reviewed content. Do not overwrite an existing record. Use explicit reviewed publication when releasing, or save only a draft for admin review.
3. The isolated preview can be prepared with `node scripts/faqs/setup-local.cjs`. It refuses any host/database other than the established local preview and never overwrites an existing snapshot.
4. Obtain the owner's specific release approval before a committed Git push. Deploy through the hosting Git integrations only. Apply the database setup before making the new public/admin routes live.

Checks cover content validation, unsafe links, hiding, draft isolation, unsigned revision serialization, concurrent updates, independent assignment, permission saving/revocation, origin/body limits, publication/auditing, server-rendered metadata and schema. Actual local SQL writes are verified in a rolled-back transaction. Production FAQ setup is additive and preserves any existing snapshot; the separately authorised minimum-order and per-phone rate updates are recorded below.

## Procurement minimum

FAQ answers can use `{{procurementMinimumOrderNgn}}`. The public reader resolves it from `exchange_rate.procurementMinimumOrderNgn`, the same admin Service Charges setting used by procurement checkout. Resolution happens outside the FAQ content cache and is shared by visible answers and JSON-LD. This is the Nigeria Buy from Chinese Websites minimum total order amount, not a shop or shipping-only minimum. On 30 December 2026, the owner instructed reducing the live setting from ₦100,000 to ₦50,000; the guarded update and verification were completed, without changing other financial fields. FAQ code remains local pending release approval.

The purchasing-fee answer uses `{{purchasingFeePercent}}`, resolved from `exchange_rate.service_charge` in the same financial-settings query as the minimum. It covers the owner-confirmed buyer-protection service: supplier verification, supplier payment, warehouse receiving and consolidation. The live standard fee was verified as 15%; no production rate was changed. Eligible discounts remain order-specific.

The live-rate summary now sits directly below the FAQ search, before the topic navigation and answers. It shows the admin RMB conversion, standard purchasing fee and four Nigeria shipping services. The financial values reuse the same request-deduplicated settings read as the FAQ answers; the shipping table reuses the existing bounded Nigeria-rate query. The earlier bottom-of-page shipping panel was removed. Desktop and 393px mobile layouts were visually checked. The final owner-directed design is a forex-style quote ticker with one horizontal row, small labels, tabular figures, subtle separators and horizontal swipe on mobile. The large cards and explanatory paragraphs were removed from this summary; the full answers remain below. Mobile swiping through to the sea rate was verified.

The rate ticker now scrolls automatically on mobile in a seamless 32-second loop, with distinct colours for each quote. Pause/Resume was tested in the mobile browser. Repeated visual quotes are hidden from assistive technology. Reduced-motion preferences disable animation and restore horizontal scrolling. Desktop remains a single static row. The animation runs in CSS and adds no database queries or polling.

Device shipping quotes in the ticker read `phoneNgn` and `laptopNgn` from `nigeria_device_shipping_settings` in the same shipping-rate query. On 30 December 2026 the owner requested ₦30,000 per phone and ₦50,000 per laptop. The live phone setting was ₦25,000 and was updated with a revision guard to ₦30,000; the laptop setting remained ₦50,000. Production change was verified and a private before-record retained. Ticker code remains local pending release approval.
