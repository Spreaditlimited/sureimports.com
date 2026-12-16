# iPhone 13 shop SEO review — 16 December 2026

## Search evidence and page ownership

The existing Google Ads Keyword Planner research for Nigeria, English and Google Search (December 2025–November 2026) recorded an average of 9,900 monthly searches for **“iPhone 13 price in Nigeria.”** It also recorded 390 for **“iPhone 13 vs iPhone 14”** and 320 for the close **“iPhone 13 vs 14”** variant. These are rounded, overlapping estimates, not additive audience size or a ranking forecast. Source: `docs/shop-phone-discoverability-20261213.md`.

`/shop/phones/iphone-13` owns the unqualified model-price and buying-decision query. It shows the two current Sure Imports listings and a live, like-for-like price comparison with the standard iPhone 14. `/shop/STORE1743679767308` owns the exact 128GB, refurbished-condition and order intent; `/shop/STORE1743679947230` owns the 256GB intent. `/shop/phone-prices` remains the multi-model index, and the existing `/shop/compare-phones#iphone-13-vs-iphone-14` section owns versus searches. No additional comparison URL was created.

## What changed

- Added a substantive iPhone 13 model guide with current catalogue prices, two storage cards, an iPhone 14 decision, a dynamic 128GB/256GB comparison table, refurbished-unit checks and China-on-order terms.
- Wrote distinct 128GB and 256GB product overviews, buying decisions, unit checks and meta descriptions. The 256GB text addresses the case where extra storage can matter more than moving to a 128GB iPhone 14.
- Replaced known generic stored copy on the two product pages while preserving later custom admin descriptions. Each exact product links back to the model guide.
- Linked the price guide and the strengthened iPhone 13 versus 14 comparison to the model guide, and added its canonical URL to the sitemap.
- Added CollectionPage/ItemList and breadcrumb structured data to the model guide. Existing Product structured data and canonical URLs remain on the exact variant pages.

## Factual boundaries

[Apple's iPhone 13 specifications](https://support.apple.com/en-us/111872) confirm the 6.1-inch OLED display, A15 Bionic chip, dual 12MP rear cameras, Lightning connector and Cinematic mode at 1080p/30 fps. [Apple's iPhone 14 specifications](https://support.apple.com/en-us/111850) confirm the Photonic Engine, front-camera autofocus and Action mode additions. These facts describe models, not the battery health, display, repairs, SIM setup or camera function of a particular refurbished phone. The supplier unit must be checked before fulfilment. All Naira amounts come from the live catalogue rather than static editorial copy.

## Local verification

- The model guide and both exact product pages returned HTTP 200 on localhost:3015. The product pages rendered their different overviews and linked back to the guide.
- The model page rendered the live 128GB price gap, canonical and CollectionPage structured data. The price guide, comparison section and sitemap linked to it.
- TypeScript, targeted lint, design-system checks and 17 focused tests passed. The two new tests verify exact model matching and distinct storage content.

The work remains local for owner review. It has not been pushed or deployed.
