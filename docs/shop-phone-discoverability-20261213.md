# Phone shop discoverability and content review — 13 December 2026

## Keyword Planner evidence

Source: Google Ads account 599-961-8474, signed in as `nkwochatochukwu@gmail.com`; Discover new keywords; Nigeria, English, Google Search; historical average for December 2025 through November 2026. These are rounded search estimates, not predicted organic traffic or a ranking guarantee. Similar query variants overlap and should not be added as a total audience.

| Search term                    | Average monthly searches | Content owner                                                               |
| ------------------------------ | -----------------------: | --------------------------------------------------------------------------- |
| iPhone vs Samsung              |                      880 | `/shop/compare-phones`                                                      |
| iPhone 13 vs iPhone 14         |                      390 | Comparison section on `/shop/compare-phones`                                |
| iPhone 13 vs 14                |                      320 | Same comparison section; variant, not a second page                         |
| iPhone 13 price in Nigeria     |                    9,900 | iPhone 13 product pages and phone shop; not the comparison hub              |
| iPhone 14 vs iPhone 15         |                       90 | Future comparison expansion when editorial review is complete               |
| Samsung S22 vs S23             |                       70 | Current Ultra comparison is related but does not claim to cover base models |
| Samsung S22 Ultra vs S23 Ultra |                       70 | Comparison section on `/shop/compare-phones`                                |
| iPhone 13 vs Samsung S22       |                       40 | Cross-platform decision guidance; no false like-for-like model claim        |

The guide links to exact live product variants, displays current shop prices from the catalogue, and cites Apple and Samsung for technical specifications. Its search intent is **model choice**. Individual product pages own **model, storage, price and order** intent. The unavailable catalogue owns **model research and sourcing enquiries** without displaying a stale price.

## Catalogue audit

- 188 products were publicly visible at the time of the review: 90 phones, 74 laptops and 24 watches.
- 89 visible product descriptions contained legacy HTML markup rendered as text on the product page. The safe text normalizer removes markup and decodes common entities before presentation and metadata generation. Feature and specification strings are now displayed as distinct lines.
- The 117 hidden phone records included real older models, duplicate variants, test records and dated prices. Five identifiable models were selected for an unavailable archive with no price, cart or payment action. The other hidden records stay private pending individual merchandising review.
- Three clearly named hidden test records were deleted from the product table: `Test Phone`, `New Product cc` and `New Phone X`. Four linked payment-plan records were preserved with their product snapshots; their optional product foreign keys were cleared. A private restore copy is at `/private/tmp/sureimports-test-products-backup-20261213.json` and must not be committed.

## Editorial limits and next priorities

The existing laptop and watch descriptions contain promotional claims and should receive individual specification checks and copy editing before publishing rewritten product data. The code in this release improves their presentation and provides customer decision guidance, but it does not replace every stored description. Phone pages are prioritised because their researched search demand and conversion path are clearer. Do not expose the remaining hidden products in bulk: some are test or duplicate entries, and their old prices are not verified.

For the next comparison expansion, verify manufacturer specifications and check current shop variants before adding iPhone 14 vs iPhone 15, Pixel vs iPhone, or base Galaxy S22 vs S23 content. Use the same intent split to avoid creating thin, duplicate comparison pages.
