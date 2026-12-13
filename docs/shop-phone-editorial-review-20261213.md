# Phone catalogue editorial audit — 13 December 2026

## Scope and correction

The earlier shop work cleaned legacy markup at render time and added generic buying guidance. It did not replace the stored phone descriptions. This change provides new, model-specific public copy for all **90 currently visible phone records**, across **43 model families**: 55 iPhones, 21 Google Pixels and 14 Samsung Galaxy phones. The five curated unavailable-phone archive entries retain their separate sourcing copy.

Each active listing now has a two-paragraph overview, a feature list and a clean details list. The first paragraph explains the actual model's buying differences. The second addresses the listing's storage, condition, named colour or SIM configuration where stated, China-on-order fulfilment, Nigeria doorstep pricing, and the complimentary screen protector and phone case. Claims about an individual refurbished device are kept conditional on supplier verification. Warranty terms remain in the existing warranty component and policy link rather than being repeated as a long paragraph in every description.

The content is authored in `lib/shop/phone-editorial.ts` and applied by `getShopProduct`, so the visible page, metadata and Product structured data receive the same clean description. Each listing is matched against a hash of its audited legacy description. If an admin changes that description later, the admin's edit takes precedence. The live database is unchanged until the owner approves release; its admin editing fields still contain the older copy. The prepared `scripts/catalogue/rewrite-phone-editorial.mjs` script can update those fields after approval. It runs in read-only mode by default, rejects intervening changes and writes a private backup before any approved `--apply` run.

## Validation

- Read-only audit of the live phone catalogue: 90 visible records, 43 model families.
- New editorial renderer matched all 90 records. There are 89 distinct descriptions because two live Pixel 9 Pro 256GB records have the same name and price; that duplicate needs separate merchandising review.
- All descriptions are at least 626 characters; no generated description contains HTML markup.
- Product-page previews checked for an iPhone 13, Pixel 10 and Galaxy Z Fold 7. Each rendered the new overview, complimentary accessories and sourcing details.
- Catalogue update script dry-run passed for all 90 records without changing the database.
- Focused tests cover all 43 model families, variant attributes and protection of the unavailable archive. TypeScript, ESLint and formatting checks passed.

## Manufacturer references

Model-level facts were checked against [Apple's iPhone model guide](https://support.apple.com/en-us/108044), [iPhone 17 specifications](https://support.apple.com/en-us/125089), [iPhone 17 Pro specifications](https://support.apple.com/en-us/125090), [iPhone 18 Pro specifications](https://support.apple.com/en-la/148590), [Google Pixel hardware specifications](https://support.google.com/pixelphone/answer/7158570?hl=en), [Samsung's S22 Ultra sheet](https://image-us.samsung.com/SamsungUS/samsungbusiness/pdfs/datasheet/Galaxy_S22_Ultra_Spec_Sheet.pdf), [Samsung's S23 Ultra comparison](https://www.samsung.com/de/support/mobile-devices/vergleich-galaxy-s23-ultra-galaxy-s22-ultra/), and [Samsung's Fold 7 specifications](https://news.samsung.com/global/samsung-galaxy-z-fold7-raising-the-bar-for-smartphones). These documents identify model specifications, not the condition or regional setup of Sure Imports' supplier units.
