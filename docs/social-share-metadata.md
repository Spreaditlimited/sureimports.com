# Page-specific social sharing

Status: local implementation; no production release or production database changes.

## Behaviour

- Public service, information and calculator pages have page-specific Open Graph and Twitter metadata. Missing or generic artwork is replaced by a branded 1200 × 630 card for that page.
- Retail listings use their own catalogue image and plain-text product description. Existing admin SEO/social overrides remain authoritative. Hidden listings retain their unavailable copy and indexing rules; paused/draft product details remain protected.
- Wholesale models use their product image and introduction. Car detail pages use their vehicle photo and description. Phone guides use their model image and guide introduction.
- Shop collection cards are generated from public catalogue product photographs at `/share/shop/[collection]`. Each collection has its own heading and image URL. Retail selection uses one bounded public-products query; wholesale selection reads only published model content. Neither path reads account data or preview drafts.
- Collection artwork is cached publicly for up to one hour, with a five-minute browser cache. No image-rendering or extra catalogue query is added to the HTML metadata path. Failed image generation returns an uncached 503.
- Article feature images, the approved training artwork, video thumbnails, machine artwork and the existing car-shop artwork are retained. A legacy generic social-image override cannot displace an article's own feature image.
- Existing titles, search descriptions, canonical URLs, robots directives, structured data, page content and layout remain intact. Article/video Open Graph fields and separately authored Twitter copy survive completion.

## Maintenance

`lib/seo/share.ts` completes both share formats while retaining authored assets. Commerce metadata passes through the same helper after resolving published SEO fields. New public static pages should call `pageShareMetadata` and have a corresponding entry in `lib/seo/share-pages.json` when they need generated artwork.

Run `node scripts/seo/generate-share-cards.cjs` after changing static card copy. These PNG files are served as static assets and require no image-generation service or runtime database reads.

`lib/seo/share-collections.ts` is the closed collection allowlist. The rendering endpoint rejects arbitrary/inherited keys, uses only public product fields, permits image fetching only from Cloudinary or local public image files, and excludes prices from artwork so a cached picture cannot quote an outdated amount.

## Verification

- Regression tests cover canonical/indexing preservation, article/video fields, admin overrides, unique static assets, product framing, text cleanup, collection allowlisting and public-only query selection.
- Local HTTP checks exercise crawler-facing Open Graph/Twitter fields and actual PNG responses; artwork is visually inspected separately.
- Read-only production audit: all 178 publicly visible retail products have image fields; all 157 currently published articles have their own feature image.
- Local preview data was supplemented with public catalogue fields and the existing commerce/device-shipping table schemas. No customer records, draft content, production credentials or private exports are included in the release.

Deploy only with the owner's express approval, through committed Git pushes and the hosting provider's Git integration. Social platforms can retain their own older preview caches after a release.

Completed local checks: 55 public URLs return page-specific Open Graph/Twitter fields without the generic site card; ten distinct shop collection PNGs return 1200 × 630 artwork. Representative retail, wholesale, car, guide and Hytera detail templates are included. All 28 focused/regression tests, TypeScript, changed-file lint and the design-foundation check passed. The local shipping-rate failure was caused by its missing device-shipping table; restoring that existing schema resolved it without an application behaviour change. A development-server memory restart interrupted the first pass; the affected pages were rechecked successfully afterwards.
