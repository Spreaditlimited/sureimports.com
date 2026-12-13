# Phone shop discoverability and content review — 13 December 2026

## Keyword Planner evidence

Source: Google Ads account 599-961-8474, signed in as `nkwochatochukwu@gmail.com`; Discover new keywords; Nigeria, English, Google Search; historical average for December 2025 through November 2026. These are rounded search estimates, not predicted organic traffic or a ranking guarantee. Similar query variants overlap and should not be added as a total audience.

| Search term                         | Average monthly searches | Content owner                                                               |
| ----------------------------------- | -----------------------: | --------------------------------------------------------------------------- |
| iPhone vs Samsung                   |                      880 | `/shop/compare-phones`                                                      |
| iPhone 13 vs iPhone 14              |                      390 | Comparison section on `/shop/compare-phones`                                |
| iPhone 13 vs 14                     |                      320 | Same comparison section; variant, not a second page                         |
| iPhone 13 price in Nigeria          |                    9,900 | `/shop/phone-prices` model section → exact variant                          |
| iPhone 14 price in Nigeria          |                    5,400 | `/shop/phone-prices` model section → exact variant                          |
| iPhone 14 Pro price in Nigeria      |                    6,600 | `/shop/phone-prices` model section → exact variant                          |
| iPhone 14 Pro Max price in Nigeria  |                   14,800 | `/shop/phone-prices` model section → exact variant                          |
| iPhone 15 price in Nigeria          |                    6,600 | `/shop/phone-prices` model section → exact variant                          |
| iPhone 16 price in Nigeria          |                    8,100 | `/shop/phone-prices` model section → exact variant                          |
| Samsung S22 Ultra price in Nigeria  |                    8,100 | `/shop/phone-prices` model section → exact variant                          |
| Samsung S23 Ultra price in Nigeria  |                    5,400 | `/shop/phone-prices` model section → exact variant                          |
| Samsung S24 Ultra price in Nigeria  |                    5,400 | `/shop/phone-prices` model section → exact variant                          |
| Google Pixel 8 price in Nigeria     |                    2,400 | `/shop/phone-prices` model section → exact variant                          |
| Google Pixel 7 price in Nigeria     |                    2,900 | `/shop/phone-prices` model section → exact variant                          |
| Google Pixel 7 Pro price in Nigeria |                    3,600 | `/shop/phone-prices` model section → exact variant                          |
| Google Pixel 8 Pro price in Nigeria |                    2,900 | `/shop/phone-prices` model section → exact variant                          |
| Google Pixel price in Nigeria       |                    1,600 | `/shop/phone-prices` across the listed Pixel models                         |
| Google Pixel vs iPhone              |                      140 | Cross-platform choice guidance on `/shop/compare-phones`                    |
| Pixel 8 vs Pixel 8 Pro              |                       30 | Comparison section on `/shop/compare-phones`                                |
| iPhone 14 vs iPhone 15              |                       90 | Future comparison expansion when editorial review is complete               |
| Samsung S22 vs S23                  |                       70 | Current Ultra comparison is related but does not claim to cover base models |
| Samsung S22 Ultra vs S23 Ultra      |                       70 | Comparison section on `/shop/compare-phones`                                |
| iPhone 13 vs Samsung S22            |                       40 | Cross-platform decision guidance; no false like-for-like model claim        |

The comparison guide links to exact live product variants, displays current shop prices from the catalogue, and cites Apple, Samsung and Google for technical specifications. Its search intent is **model choice**. The phone price guide owns **generic model price** intent and groups only currently visible, orderable variants. Individual product pages own **model plus exact storage, condition, price and order** intent. The unavailable catalogue owns **model research and sourcing enquiries** without displaying a stale price.

The shop currently has 21 visible Pixel listings across the Pixel 7, 8, 9 and 10 families. The price guide includes all ten distinct model families with orderable listings. The Pixel 9 and 10 terms were entered as Planner seeds, but no specific volumes were captured for them; their inclusion reflects actual shop stock rather than a measured search estimate. Two Pixel 9 Pro 256GB records share the same name and price in the live catalogue and should be checked as a separate merchandising cleanup.

Manufacturer references used to check model-level claims: [Apple iPhone 13](https://support.apple.com/en-us/111872), [iPhone 14](https://support.apple.com/en-us/111850), [iPhone 14 Pro](https://support.apple.com/en-us/111849), [iPhone 15](https://support.apple.com/en-us/111831), [Samsung S22 Ultra vs S23 Ultra](https://www.samsung.com/au/mobile/buying-guide/samsung-s22-ultra-vs-s23-ultra/), and [Google Pixel 7 and 8 specifications](https://support.google.com/pixelphone/answer/7158570?hl=en). Manufacturer model specifications do not verify the condition or market variant of an individual refurbished unit.

## Catalogue audit

- 188 products were publicly visible at the time of the review: 90 phones, 74 laptops and 24 watches.
- 89 visible product descriptions contained legacy HTML markup rendered as text on the product page. The safe text normalizer removes markup and decodes common entities before presentation and metadata generation. Feature and specification strings are now displayed as distinct lines.
- The 117 hidden phone records included real older models, duplicate variants, test records and dated prices. Five identifiable models were selected for an unavailable archive with no price, cart or payment action. The other hidden records stay private pending individual merchandising review.
- Three clearly named hidden test records were deleted from the product table: `Test Phone`, `New Product cc` and `New Phone X`. Four linked payment-plan records were preserved with their product snapshots; their optional product foreign keys were cleared. A private restore copy is at `/private/tmp/sureimports-test-products-backup-20261213.json` and must not be committed.

## Editorial limits and next priorities

The existing laptop and watch descriptions contain promotional claims and should receive individual specification checks and copy editing before publishing rewritten product data. The code in this release improves their presentation and provides customer decision guidance, but it does not replace every stored description. Phone pages are prioritised because their researched search demand and conversion path are clearer. Do not expose the remaining hidden products in bulk: some are test or duplicate entries, and their old prices are not verified.

For the next comparison expansion, verify manufacturer specifications and check current shop variants before adding iPhone 14 vs iPhone 15, a specific Pixel vs iPhone pair, or base Galaxy S22 vs S23 content. Check Pixel 9 and 10 search demand before adding dedicated comparisons. Use the same intent split to avoid creating thin, duplicate comparison pages.
