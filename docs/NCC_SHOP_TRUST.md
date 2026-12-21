# NCC shop trust message

Prepared locally on 21 December 2026; no production activation or deployment.

The retail and wholesale homepage heroes display a shared NCC trust panel. Retail phone product pages show the compact version immediately before the purchase controls; unavailable phone pages also show it alongside sourcing alternatives. Wholesale phone model pages display it within the product header. Non-phone retail listings do not receive a phone-registration promise.

Copy: “Your phone’s NCC registration is on us.” / “Sure Imports registers the phones we import with the NCC at no extra cost.” This is the owner's operational promise, not a claim that NCC endorses particular devices.

Marketing copy is managed through **Store Mgt. → Shop Content → Retail & wholesale — NCC licence and free phone registration**, document `trust.ncc`. The same published document supplies every placement, using the existing preview, revision and publish controls. Both repositories' registries must stay aligned.

The number, licensee and exact licence type come from the verified central `config/ncc-licence.json`, also used by phone receipts and read-only admin settings. The server component renders only those public facts. The private certificate metadata and application reference are not passed to the browser. No new database query, external API call, image or client-side licence fetch is introduced.

Seed only this new CMS document with `node --env-file=.env.development.local scripts/seed-ncc-shop-trust.cjs` (dry run), then `node --env-file=.env.development.local scripts/seed-ncc-shop-trust.cjs --apply`. The default guard permits only the isolated local preview database. The seed creates published revision 1 atomically and preserves any existing draft, publication or revision history. Production activation requires a separately approved release and explicit `--production --apply`; do not run the broad original catalogue migration for this change.

Local validation: production build, full TypeScript check, 11 existing CMS policy/store tests, shared design contract and whitespace checks passed. The local seed created revision 1; rerunning it preserved that revision. Native Chrome inspection confirmed retail desktop/mobile layout, phone purchase placement in desktop/mobile dark mode, wholesale homepage and model-page placement, and the published editable entry in Shop Content. The temporary storefront server was stopped after review; the existing admin server remains available. Production data is unchanged.
