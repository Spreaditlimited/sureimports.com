# Shop phone image framing

The Galaxy S21 Ultra 256GB image is the composition reference: show the complete existing product photograph, centre the visible subject and trim only the surrounding empty margin. The phone image stage now uses more space below the badge. Product-detail images have a larger frame as well. Non-phone image framing is unchanged.

`ProductImage` provides the same measured presentation for retail cards, storefront features, product pages, guide cards, wholesale offers, related models and carton-builder thumbnails. The optional `sizes` prop preserves appropriate responsive downloads for small thumbnails. The missing-image fallback remains available.

The 19 December 2026 audit measured 70 distinct image assets covering 96 live retail phone listings and 19 illustrated wholesale models. The remaining wholesale model has no confirmed image and retains its existing fallback. Phone outlines, original colours and image contents are preserved. Existing manufacturer artwork that already crops a device remains unchanged; the layout does not crop it further.

The original Cloudinary assets and admin image references are unchanged. `lib/shop/phone-image-layouts.json` stores presentation bounds only: `[left, top, width, height, sourceWidth, sourceHeight]`. Sources that include whitespace are enlarged by fitting their measured visible region into the frame. New admin uploads without measurements still use a contain fallback.

Local audit files and review sheets are ignored operational artifacts under `deliverables/catalogue/phone-framing/`. After downloading and visually reviewing a new audit, import its bounds with:

```sh
node scripts/catalogue/build-phone-image-layouts.mjs --reviewed-measurements deliverables/catalogue/phone-framing/measured.json
```

The importer rejects missing or out-of-range measurements and preserves mappings for older assets. The legacy audit workflow also merges rather than deleting newer mappings. Run the shop image presentation tests and inspect the local shop before an owner-approved Git deployment.
