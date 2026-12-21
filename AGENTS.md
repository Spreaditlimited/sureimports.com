<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Assignable admin services

- Every new operational service must include assignable access in the sibling admin project's Manage Admin and Add Admin interfaces before it is considered complete. Register it in `ADMIN_SERVICES` in `admin.sureimports.com/lib/accessControl.ts`; keep its sidebar, dashboard route and server permissions aligned with that service key.
- Verify super-admin assignment, saving, denial and revocation. Linked orders and financial approvals retain their own permissions. Do not make a new service implicitly super-admin-only or hide it behind an unrelated service permission.

## Blog publishing

- Before creating or publishing articles, read `HOW_TO_ADD_BLOGS.md`, `docs/SEO_AUTOPUBLISH_RULES.md`, and the current admin blog creation, image and publication-validation workflows in the sibling `admin.sureimports.com` repository. Current application code takes precedence over stale examples in the older guides.
- Use the admin's `BLOG` + millisecond timestamp convention for new `pidBlog` values. All articles must use author **Tochukwu Nkwocha**, `publisherId: PUB1767167254459`, and `blogBy: Tochukwu Nkwocha`. Use that existing author profile and image, not an editorial-team byline. Link an active existing category and keep SEO category metadata consistent with it.
- Every new article must have at least 2,000 useful body words and an article-specific feature image generated according to the established blog image brief, uploaded through the Cloudinary blog-image workflow before publication. A generic social card is not a substitute. Preserve images the owner has already generated.
- Validate publication eligibility, internal links, canonical, SEO and social metadata, image availability, and author/category records before publishing. Keep before/after records and reject concurrent edits. Preserve existing slugs when correcting technical fields, and migrate dependent references when changing a blog ID.

## Sure Imports: Git-only deployments (standing owner rule, 27 October 2026)

- Never deploy any Sure Imports site, preview, or subdomain without the owner's express approval for that specific release. A request to implement, fix, research, commit, or prepare a change does not authorize pushing to a deployment branch or triggering a hosting build. Show the completed changes and checks locally, then wait for explicit deployment approval before pushing or taking any other release action.
- Every production and preview code deployment for Sure Imports and every Sure Imports subdomain/repository MUST originate from committed code pushed to Git and the hosting provider's Git integration. This includes the main website, admin, partner, affiliate, LineScout and related applications.
- Never deploy an uncommitted working tree. Do not use `vercel deploy`, `vercel --prod`, CLI redeployment/promotion, or any equivalent direct source-upload deployment. Vercel CLI may be used for read-only inspection, logs and verification.
- Before a release, inspect the currently deployed source, deployment method and commit. Reconcile and preserve any live CLI-only or uncommitted changes in Git before introducing the new change. Do not assume the repository HEAD contains everything previously deployed.
- Commit all intended application changes, run the relevant checks, push the intended deployment branch, and verify that the resulting deployment reports Git as its source and the exact pushed commit SHA. Rollbacks must also use Git changes.
- Preserve unrelated work. Keep credentials, environment files and private operational exports out of public Git history.
