# Shop and cars content management

Local implementation prepared 18 December 2026. **Not deployed. No production schema or content migration applied.**

The migration is now applied to an **isolated local MySQL database**, `sureimports_cms_preview`, listening only on `127.0.0.1:13317`. Both apps' ignored `.env.development.local` files point to it. The snapshot contains 325 products, 20 vehicle models, current pricing configuration, 237 seeded content documents and the owner's profile for the existing signed browser session. It contains no customer records, mailing-list records, orders, passwords or copied login sessions.

Local review links:

- Admin Shop Content: http://localhost:3024/dashboard/store/content
- Vehicle content and listings: http://localhost:3024/dashboard/vehicles
- Retail storefront: http://127.0.0.1:3015/shop
- Wholesale storefront: http://127.0.0.1:3015/shop/wholesale
- Cars storefront: http://127.0.0.1:3015/cars

Use `127.0.0.1` for the public preview and `localhost` for admin; this keeps their login cookies separate. Admin draft previews target the local storefront. Additional local edits do not reach the shared live database.

Private database files, environment backups and verification reports are in `/private/tmp/sureimports-local-cms-20261218` (outside Git). This is a temporary local review environment, not a production replica: operational tables are empty and the owner profile reuses the existing browser JWT without copying its password. Preserve this directory while reviewing. Before returning either development app to another database, restore its private `main-env-before` or `admin-env-before` backup and restart its dev server. Do not point the local code to the live database for editing without an approved activation plan.

Main dev server: `npm run dev -- --webpack --hostname 127.0.0.1 --port 3015`. Admin dev server: `npm run dev -- --webpack --hostname 127.0.0.1 --port 3024`. The local MySQL daemon must also be running before opening the apps.

## Admin workspace

`/dashboard/store/content` is **Shop Content** inside the existing **Store Mgt.** submenu. The Vehicles section opens a searchable photo catalogue. Clicking a vehicle opens its gallery, overview, buying content, FAQs, SEO and configurations in one editor. Car-wide copy is under **Vehicles → Storefront & settings → Shared storefront copy & FAQs**. There is no combined top-level Shop & Cars Content item. It uses existing `store_mgt` view/edit permissions, matching the product and vehicle workspaces. Read access does not grant mutation or media-upload access.

The editor follows shared Sure Imports foundation **1.1.0**. Canonical tokens and components CSS are unchanged. It uses existing cards, native fields, semantic notices, button styles and responsive page widths. No public shop or car layout/CSS redesign is included.

The registry has 237 baseline content sections. Listing-specific vehicle guide/SEO controls now live in the vehicle form; their old registry entries remain fallback content for listings not yet saved through the new form. Shared content controls cover:

- Retail, wholesale and car storefront copy, CTA text/links and fixed media.
- Existing phone buying guides, model specification profiles, category descriptions and product buying guidance.
- Wholesale model descriptions, specifications, images, offer wording and featured selections.
- Car buying guides, FAQ entries, collections and featured selections.
- Search and social title/description overrides for the registered pages. Blank overrides preserve automatic metadata.

The existing Add Product and Edit Product forms now also contain listing buying guidance, FAQs and search/social fields. New and edited products require a non-empty overview, key features and specifications. The old misleading “Pay Small Small” label on specifications has been corrected. Existing product editors remain responsible for product names, descriptions, features, specifications, images, condition, visibility and pricing. Existing wholesale pricing and vehicle configuration editors remain responsible for costs, exchange rates, stock and vehicle specifications. Those transactional calculations have not moved into a free-text editor. New retail and vehicle listings automatically support their own content document; no per-listing entry in source code is required. Phone model buying guides remain shared across storage and condition variants, under Shop Content. Wholesale supplier/model-family creation still uses its existing catalogue workflow; this change does not introduce a new wholesale SKU importer.

### Content saved with a listing

Retail add/edit forms and the vehicle model form save their additional buying information, FAQs and SEO in the same database transaction as the listing. A stale content revision rejects the whole save, including pricing changes in that request. Saving a listing follows its existing publishing/visibility workflow; it is distinct from the draft/publish workflow for shared page content. The form explains this distinction. New vehicles require a buying-guide body, and new vehicle slugs cannot overwrite existing models. Existing vehicle URLs are read-only in the form. Vehicle saves also compare the originally loaded model timestamp, so a stale gallery/overview cannot overwrite another edit. Photo cards support upload, replacement, removal, reordering and choosing the cover. Gallery changes are saved with the listing; removing a gallery association leaves the original media file intact. Uploads accept JPG/PNG/WebP up to 3 MB each and use the existing server-side image validation and Cloudinary workflow. Unsaved changes are guarded when leaving an editor. Order and global pricing/payment controls are separate from vehicle content.

Published content belonging to hidden retail products or draft vehicles is excluded from the public content payload. Listing-specific copy uses the existing page widths and typography. Empty optional FAQ/SEO fields do not create empty storefront sections or overwrite automatic metadata.

### Editing workflow

1. Search for a page/model and edit its section.
2. **Save draft**. Public content is unchanged.
3. **Preview on website** opens a signed preview of that exact saved revision for 15 minutes. Set `COMMERCE_CONTENT_SITE_URL` to the local main-site URL for local testing. Draft previews are marked noindex and no-store.
4. **Publish content** makes the saved draft available on a fresh page load. Publishing is a content operation after the application is released; it does not deploy code.
5. Revision history can restore an earlier version as a new draft. A second publish is required to make the restored draft public.

Concurrent edits return a conflict instead of overwriting another person's work. Dynamic `{s0}` placeholders and existing URL/model identities are protected. Images use the admin's existing Cloudinary account, with byte-checked PNG/JPEG/WebP uploads up to 3 MB. Credentials stay server-side.

## Activation for an approved release

The migration script uses development configuration and refuses remote targets by default. `--production` explicitly selects production configuration; it must only be used within an approved production activation. Follow the standing Git-only deployment rule separately for main and admin. Reconcile both live deployment commits before committing/pushing either repository. This implementation does not authorise a release.

1. Review private migration dry run and ownership map. The current dry run identified **166** generated phone/laptop copies to preserve in their existing admin fields, with **zero price or availability changes**.
2. Apply `scripts/commerce-content-schema.sql` to the shared database using an approved migration process.
3. Generate a fresh dry run with `node scripts/commerce-content-migration.cjs --production --output=/private/approved/path`. Inspect its private product-copy plan. Keep exports out of Git.
4. Apply the reviewed plan using the same command plus `--apply`. It rejects changed defaults or catalogue records, takes a private before-record, seeds only missing content documents and preserves existing admin edits. Initial content is identical to the bundled storefront defaults. Existing draft/published records are not overwritten.
5. Configure the same strong, private `COMMERCE_CONTENT_PREVIEW_SECRET` (at least 32 characters) in both applications. Configure `COMMERCE_CONTENT_SITE_URL` in admin. No secret is included in this repository.
6. Verify permitted/view-only/unauthorised access, draft preview, publish and restore against a staging database before releasing. No live edit/publish round trip has been performed in this local implementation.
7. Commit and push only after express approval for that release. Verify the provider reports Git source and each exact pushed SHA.

If the new schema is absent or reads fail, the public site uses its bundled content and does not expose drafts. Admin editing reports storage unavailable. Existing product data still works through its current loaders. Do not treat fallback behaviour as a substitute for completing the migration.

## Local review and checks

The development-only route `http://localhost:3024/dev/commerce-content` is available when admin starts with `COMMERCE_CONTENT_DESIGN_PREVIEW=1 npm run dev -- --port 3024`. It renders bundled public content and lets edits stay in browser memory. Uploads, website previews and publishing are disabled. The route returns 404 in production, regardless of the flag.

Completed checks after the listing-form integration: main and admin production builds; both TypeScript checks; both shared foundation checks; 11 CMS policy/store/token/listing tests; 53 existing shop/car/design regression tests; 21 admin pricing/vehicle tests; focused CMS lint and whitespace checks. Local editor HTTP response: 200. The SQL migration and store operations have now been verified against the isolated local database: draft isolation, signed preview rendering/noindex, publishing, restoring, retail listing-content rendering and atomic rollback on a revision conflict. Temporary test content was restored. The development server emits `no-cache, must-revalidate` for preview HTML; the preview handler and proxy explicitly request no-store for release builds. Production activation remains a separate approved release step. Desktop visual review completed through the native Safari UI: updated Store Management navigation, Add Product content fields in light/dark themes, Vehicles page-content tab and the new vehicle form. Review forms were closed without saving. A second visual pass now covers 375px mobile and 1280–1440px desktop layouts in native Safari responsive mode, including light and dark treatments. See the refinement notes below. The migrated vehicle editor was checked in the authenticated local admin and displays 21 shared vehicle sections with seeded revision history.

Source ownership map: `deliverables/commerce-cms-ownership-map.json` (local review artifact). Admin staged sources and installation checksums are under `deliverables/commerce-cms-admin-*`; actual implementation is also installed in the sibling admin repository. Shared policy/default/store/preview/listing/listing-store files must remain aligned between the two repositories.

## Vehicle editor refinement

Vehicles now opens the photo catalogue by default, with search and published/draft filters. Selecting a card replaces the catalogue with that vehicle's editor. Its photos are visual cards with replace/remove/reorder/cover controls; raw gallery URLs are no longer the editing interface. Overview and buying information are together; supplier configurations are collapsible. A persistent save bar and unsaved-change guard cover the whole vehicle. Orders and shared storefront/pricing controls are separate tabs. Catalogue imports add missing models without restoring photos an owner removed from an existing vehicle.

Local verification covers gallery operations, authenticated API save/removal, rejection of a stale gallery write, import preserving removed images, restored original photos and unchanged supplier prices/specifications. Oversized uploads are rejected before any Cloudinary upload. No new test assets were uploaded and no live data changed.

## Second interface refinement pass — 18 December 2026

Shop Content now has content-type filtering for guides, specification references, delivery guidance, wholesale models/offers, storefront sections and search/social metadata. On narrow screens, the content library and selected editor are separate views with an All content return action. Fields have readable labels, opening text appears before longer sections, FAQs show questions before answers, and content sections/history collapse. Existing published revisions have a disabled Published action. Unsaved changes are guarded on reload/exit. Shared image fields display current-image previews. Existing draft, preview, publish and revision controls remain in place.

The vehicle editor has Photos, Overview, Buying information and Configurations shortcuts, a compact mobile save bar, wrapping workspace navigation, less nested padding and collapsible optional listing FAQs and search/social settings. Shortcuts scroll only the dashboard content pane so the main header remains visible. Listing copy correctly points to configuration pricing. Existing catalogue permissions are explicitly passed into the additional vehicle-content fields. Shared foundation 1.1.0 files remain unchanged.

Visual inspection used the native Safari UI against the isolated local database: vehicle catalogue/editor/photos/configuration form, mobile section navigation, Shop Content library/filter/guide fields and retail Add Product content fields. No product was added, no catalogue facts were changed, and no image uploads were performed during visual review. All work remains local.
