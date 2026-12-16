# Priority 2 phone shop SEO review — 16 December 2026

## Search evidence and page ownership

Google Ads Keyword Planner research already recorded in `docs/shop-phone-discoverability-20261213.md` used the Sure Imports Ads account, Nigeria, English and Google Search for December 2025 through November 2026. Its rounded average monthly estimates were: iPhone 16 price in Nigeria 8,100; iPhone 15 6,600; iPhone 14 Pro 6,600; Pixel 8 Pro 2,900; Pixel 8 2,400. These are overlapping estimates for query variants, not additive traffic or ranking forecasts.

Each `/shop/phones/{model}` page owns the **unqualified model price and buying-decision query**. Its live prices come from current active catalogue records. The ten `/shop/{product ID}` pages own their **exact storage, condition and order** queries, with unique overviews and meta descriptions. `/shop/phone-prices` remains the cross-model index. `/shop/compare-phones` owns versus searches; the new comparisons extend that existing URL rather than creating thin, competing pages.

| Model page                        | Active 128GB listing   | Active 256GB listing   |
| --------------------------------- | ---------------------- | ---------------------- |
| `/shop/phones/iphone-16`          | `STORE1746658010671`   | `STORE1772958321267`   |
| `/shop/phones/iphone-15`          | `STORE1751965923793`   | `STORE1751965858088`   |
| `/shop/phones/iphone-14-pro`      | `STORE1743681782419`   | `STORE1743681883398`   |
| `/shop/phones/google-pixel-8-pro` | `STORE1748249686046`   | `STORE1748249903644`   |
| `/shop/phones/google-pixel-8`     | `PIXEL_20261201_8_128` | `PIXEL_20261201_8_256` |

## Content and technical work

- Wrote separate model-level buyer guidance for all five families, and ten distinct storage-specific product overviews, decisions, checks and meta descriptions. The copy discusses the actual purchase trade-offs rather than repeating specifications across variants.
- Replaced known stored generic phone copy on these public product pages while preserving later custom admin edits. The Pixel 8 Pro listings had a different generic opening sentence from the stored baseline; the overlay now matches it so the revised text renders.
- Added the model-guide link to each product page and linked the price guide and relevant comparison sections back to the model pages. The comparison page now discusses iPhone 14 vs 15, iPhone 15 vs 16, iPhone 14 Pro vs 15 and Pixel 8 vs 8 Pro with live listed price differences, unit condition and buyer decisions. Its Galaxy comparison now covers S22 Ultra, S23 Ultra and S24 Ultra at matching 256GB storage; it distinguishes optical 10x hardware from Samsung's optical-quality 10x claim on the S24 Ultra.
- Added canonical metadata, CollectionPage/ItemList and breadcrumb structured data to each model page, and listed all five in the sitemap. Existing individual product canonicals and Product structured data remain on the variant URLs.
- Kept prices dynamic, omitted stale prices from editorial copy, and retained the China-on-order, Nigeria-only and procurement-versus-shipping distinctions.

## Factual boundaries

Model specifications were checked against [Apple iPhone 16](https://support.apple.com/en-us/121029), [Apple iPhone 15](https://support.apple.com/en-us/111831), [Apple iPhone 14 Pro](https://support.apple.com/en-us/111849), [Google Pixel hardware specifications](https://support.google.com/pixelphone/answer/7158570?hl=en) and [Samsung's S24/S23 comparison](https://www.samsung.com/ie/support/mobile-devices/comparison-between-the-galaxy-s24-and-s23-series/). The 128GB iPhone 14 Pro ProRes limit is documented by Apple. These sources do not certify an individual refurbished device or supplier availability. Battery health, display, repairs, camera function, SIM setup and Nigerian carrier support require checks on the offered unit. Pixel regional network features vary.

## Local verification

- All five model routes returned 200 and linked to both exact active storage variants with a current price range.
- All ten product routes returned 200, linked to the correct model guide and rendered the intended unique overview after the Pixel 8 Pro generic-copy match was corrected.
- TypeScript, targeted lint and the focused phone editorial, price-group, product-copy and Priority 2 uniqueness tests passed.

This work is local for owner review. It has not been pushed or deployed.
