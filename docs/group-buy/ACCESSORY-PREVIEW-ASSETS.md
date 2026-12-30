# Accessory preview assets

Seven unbranded product concept images were generated with the built-in image-generation tool, then saved as 600 × 600 JPGs in `public/images/group-buy-preview/`. No image-generation API key or CLI fallback was used. Original generated files were preserved.

Shared prompt: square premium ecommerce catalogue product photograph; clean very pale warm-grey seamless studio background, grounded shadow, softbox lighting, realistic geometry, three-quarter perspective and uncluttered framing. Product occupies about 75% of the frame. No branding, price, specifications, text, badges or people. Illustrative product concept, not a verified commercial model.

Subjects:

- `powerbank.jpg`: graphite portable power bank and short USB-C cable.
- `charger.jpg`: graphite USB-C wall charger with British Type G plug and braided USB-C cable.
- `microphone.jpg`: two clip-on wireless microphones, windshields, USB-C receiver and charging case.
- `tripod.jpg`: black tabletop phone tripod, telescopic centre column and empty padded clamp.
- `car-holder.jpg`: dashboard phone holder with suction base, adjustable arm and mechanical clamps.
- `wireless-charger.jpg`: silver/graphite magnetic charging stand with a generic phone and dark screen.
- `case-protector.jpg`: transparent case with graphite bumper and separate glass screen protector.

The development-only seed `scripts/group-buy/seed-accessories-local.cjs` writes seven suggestions to the explicitly guarded isolated database, without prices, synthetic votes or paid campaigns. Run with `NODE_ENV=development` after the original local seed. Local media uses the website preview origin so images also display in the separate admin application.

At the owner's request, visible demonstration notices and image labels were removed for a production-style visual review. The images and records remain local concept material; supplier, specification and pricing verification is still required before a real launch. No deployment or production database update is authorised by this preview.

## Premium cutout revision

The owner rejected the visible photographic background blocks. The final catalogue revision uses `*-cutout.png` assets, preserving transparent alpha rather than flattening the product onto a differently coloured rectangle. Original generated images are retained. The product images remain 600 × 600 pixels.

Edit prompt: preserve the exact product geometry, arrangement, materials, proportions and details; remove the entire grey/beige photographic backdrop; retain clean professional alpha edges, including between cables, tripod legs and transparent parts; remove the baked-in floor and rectangular ground-plane shadows; retain realistic edge reflections; full objects visible, square framing and modest equal breathing room; no added objects, labels or redesign. Built-in image editing with `transparent_background: true`.

The listing layout now emphasises the product image and concise title, with the full selection rationale under an expandable “Why this pick” disclosure. Public interest links take signed-in users to the matching product on their internal board. Descriptions remain in the database.
