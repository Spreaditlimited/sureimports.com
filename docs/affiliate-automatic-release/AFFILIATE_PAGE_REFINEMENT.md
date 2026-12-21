# Affiliate landing-page refinement — local review

21 December 2026. Owner asked for a considered redesign of the entire affiliate page, especially Ways to earn, and the exact main-website footer.

## Final layout

- A concise hero with a restrained commission card: NGN 10,000 per eligible retail gadget, the four eligible categories and the Nigeria/NGN restriction. The owner asked to simplify the earlier worked-example card; its nested panels and timeline were removed. Detailed qualifying rules and the worked example remain in Ways to earn.
- Ways to earn is an accessible three-category explorer: gadgets, sourcing/services and shipping. Selected panels explain rates, qualifying payments and exclusions, with links to the audited guides. All seven service families remain represented. Gadgets exclude accessories and deposits; shipping uses final paid invoice quantities.
- Three joining steps, a dedicated automatic 14-day availability explanation, separate NGN/USD payout guidance and a simpler business API section.
- All nine guide links, relevant FAQs, direct contact-options link and a restrained final signup section remain available.
- The affiliate footer uses byte-identical main-site BrandFooter TSX, CSS and white logo asset. Main-site destinations are absolute on the subdomain. The existing newsletter proxy stays connected; its visual form styles match the main site.

## Scope and review

Source is prepared in the isolated affiliate worktree based on production Git commit cb23316, and copied into the normal affiliate checkout with before-state backups and concurrent-edit checks. Existing unrelated authentication work is preserved. No commission, account, article or production configuration was changed for this visual refinement. Automatic-release wording remains dependent on the previously prepared, approved-release process.

Local review: http://localhost:3025/ and http://localhost:3025/#ways-to-earn.

Desktop and 320px/390px mobile layouts were visually inspected. Fixed mobile text overflow and checked light/dark themes, category switching, arrow-key navigation and responsive footer layout. Production build, TypeScript and whitespace checks passed. No deployment or Git push is authorised by the redesign request.

The simplified hero card was visually checked on desktop and 390px mobile. Its previous version is backed up privately. No production changes were made.

## Latest owner refinement

The earlier commission card has now been replaced by an open sculptural illustration of two connected links, captioned “Your connections. + Our expertise.” See `HERO_ARTWORK.md` for the source, export details and exact generation prompt. The earnings explorer retains the rates and examples. Desktop, mobile and both themes were checked locally.
