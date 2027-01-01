# Ship With Us: local verification, 1 January 2027

The warehouse workflow is implemented locally in the website and admin repositories. This report does not authorise or record a production deployment. The warehouse migration and synthetic fixtures were applied only to `127.0.0.1:13317/sureimports_cms_preview`.

## Verified workflows

- Partial supplier arrivals, received/accepted quantities and inspection notes.
- Image signature/size limits, authenticated Cloudinary storage, private customer image access and image-only evidence.
- Customer confirmation and flags; reviewer override records the customer's agreement and reason. Changing evidence invalidates earlier approval.
- Final warehouse verification, air/sea allocations, KG/CBM validation, tracking and prevention of duplicate allocation.
- Customer quote acceptance, RMB charges, locked NGN/USD conversions and invoice-specific payment checks.
- Nigeria Ship With Us dispatch before payment; invoice stays in draft before Lagos arrival; collection/onward release requires settlement.
- Procurement shipping balance may be paid before or after arrival without stopping shipment movement. Original paid estimates remain unchanged.
- Changes to paid shipping plans preserve the old invoice/payment and require refund settlement before quantities are reallocated.
- Nominated-shipper handover requires payment first, records a handover reference and closes as handed to shipper rather than delivered to Lagos.
- Existing invoice draft creation is idempotent, requires separate Invoicing permission and cannot silently change an agreed quote's financial values. Warehouse actions create no duplicate payment.
- Assignable warehouse permission, separate warehouse/reviewer roles, buyer denial, ownership isolation, read-only denial and immediate same-session revocation.
- Customer-visible history, internal audit events, deduplicated email queue and explicit uncertain-delivery review.
- A Fez update cannot prematurely complete an order with incomplete warehouse work or separate onward waybills.

## Executed checks

| Check                                              | Result                                             |
| -------------------------------------------------- | -------------------------------------------------- |
| Warehouse, FAQ and shipping policy suites          | 55 passed                                          |
| Warehouse real local database integration          | Passed, 24 recorded scenarios                      |
| Nominated-shipper database integration             | Passed                                             |
| Customer/admin HTTP shipment and invoice flow      | Passed through simulated settlement and collection |
| Admin HTTP permission assignment and revocation    | Passed                                             |
| Existing procurement warehouse database regression | Passed                                             |
| Existing admin procurement/access unit regression  | 10 passed                                          |
| Existing Fez local delivery regression             | 24 passed; fake carrier only                       |
| Website source TypeScript check                    | Passed                                             |
| Admin source TypeScript check                      | Passed                                             |
| Scoped website lint                                | No errors; one unused suppression warning          |
| Git whitespace validation                          | Passed                                             |

The HTTP check covered actual application sign-in, authenticated photo delivery, customer confirmation, warehouse final check, actual KG, quote acceptance, exact naira invoice, retry idempotency, financial permission separation, invoice editing restriction, early issue rejection, unpaid dispatch, Lagos arrival, unpaid-release rejection and release after a local simulated settlement.

Two pre-existing admin type errors were corrected during verification: an unsupported generic `Uint8Array` annotation and handling an empty generated cover image before assessment.

## Visual refinement and inspection

Inspected native Safari and Chrome previews, including 390/393-pixel mobile viewports and desktop layouts. Checked light/dark contrast, input padding, private photo dialogs, receipt actions, charge forms, shipment cards, search and empty states.

Refinements include meaningful shipment titles, separate readable references, compact summary figures, role-appropriate review labels, consistent chevron disclosures and button classes, original shipment details, clear closed/read-only states, removal of stale refund prompts, hidden controls for dispatched receipts, consistent WAT timestamps, bounded update history, destination-specific dispatch routes and quantities that exclude goods already allocated to another plan. Fee configuration appears on the warehouse list, rather than beneath individual shipment records.

## Local review

- Admin: <http://localhost:3035/dashboard/warehouse?record=9b70d3d0-5d2e-4548-9df7-160c0e2fd9fc>
- Customer: <http://localhost:3034/dashboard/warehouse/9b70d3d0-5d2e-4548-9df7-160c0e2fd9fc>

This synthetic review shipment has private inspection photos, an air quote awaiting customer agreement, and a sea draft for the remaining goods. Its amounts are test values, not customer quotes. Outside-shipper fee settings remain unset.

## Verification limits and release requirements

- No real customer email was sent. Email rendering, queueing, acceptance/retry handling and deduplication were tested with a stub transport; real inbox delivery remains a controlled live check.
- No money was charged or transferred. Invoice settlement/refund fixtures are local simulations.
- No real Fez shipment was booked. Courier regressions use an injected fake client.
- Real private Cloudinary upload and authenticated retrieval passed. Native phone-camera capture still needs a physical handset check; responsive previews verify layout and controls, not camera hardware.
- Source type checks exclude generated development-route types. A complete production build and post-deployment smoke checks remain release checks.
- Production needs the additive warehouse SQL migration and deliberate warehouse service assignment. Existing approved legacy procurement orders retain their original workflow.
- Obtain specific release approval; reconcile live Git commits, commit intended changes, run release checks, push through Git integration and verify the exact deployed SHAs for both applications. Never deploy the working tree directly.

## Camera control correction

Replaced the capture-hint file input with a dedicated live-camera dialog. Take a photo requests a camera stream without audio, shows a preview, captures a still JPEG for review and supports retake before upload. Upload photos remains the existing multiple-image file picker. Camera tracks stop on capture, close, unmount or late permission resolution. Failed uploads retain the preview for retry.

Verified the real local Safari permission flow: the owner authorised camera access, the camera became ready and the capture button enabled. Closed the dialog and verified the capture indicator disappeared. No actual photo was taken or uploaded. Separately verified Upload photos opens the native file picker and cancelled it without uploading. Four mocked camera lifecycle/capture tests passed, as did both application source type checks and camera component lint. A physical phone/rear-camera check remains outstanding.

## Release double-check, 1 January 2027

The owner approved deployment after a second check. Re-ran 66 warehouse, camera, procurement shipping, FAQ and eligibility unit tests; all passed. The 24 fake-carrier Fez checks and 10 existing admin access/procurement unit tests passed. Re-ran the warehouse database scenarios, external-shipper handover, authenticated permission assignment/revocation, complete customer/admin invoice flow and existing procurement database regression successfully.

Both full production builds passed. The admin build also passed its native database engine/CA packaging assertion when built in its real repository. A copied build with linked dependencies could not trace that engine and was not used as the release verification. Both source TypeScript checks and Git whitespace checks passed.

The complete invoice-flow replay uses a fresh isolated fixture; a previously prepared two-consignment visual demonstration correctly stayed open when only one consignment was collected. No real customer payments, emails, refunds or courier bookings were created by these checks.

The existing device-shipping test harness now loads the current fee policy and checks its current 7.5% reward instead of the superseded 10% reward. This changes tests only, not production fees.

An additive, target-guarded, checksum-recorded installer is included at `scripts/warehouse/migrate.cjs`. External-shipper fee settings remain unset. The warehouse service is separately assignable; buyer permissions remain excluded. Physical phone-camera testing and real inbox delivery remain the live verification limits described above.
