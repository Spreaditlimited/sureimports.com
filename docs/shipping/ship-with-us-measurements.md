# Ship With Us route measurements

Implemented locally, 1 January 2027. Production code deployment requires the owner's approval.

Both public and customer-dashboard forms use `/api/shipping/options`. This reads the existing country/shipping-plan catalogue and Nigeria's sea rate in Settings, filters unavailable/unpriced routes and puts Nigeria first. It does not use the global country list or invent rates from the older country-rate table.

- Nigeria sea: Settings rate in NGN/CBM, total packed volume, 0.1 CBM acceptance minimum. 0.2 CBM is a recommendation, not a rounding/billing floor.
- Nigeria air: actual packed kg, no minimum weight.
- Ghana sea: the owner confirmed Accra at USD 250/CBM. The rate must be an explicit CBM plan.
- Other configured routes: keep their saved rate/unit. KG overseas routes request chargeable/volumetric weight. No carrier divisor has been invented.

Changing country or plan clears the old measurement. Both submission paths resolve the selected route and unit on the server. Invalid numbers, country/plan mismatches and unavailable routes fail before saving. New request measurements retain their unit in the existing text column, e.g. `0.15 CBM`; historical records are unchanged. Admin invoice prefill already reads its numeric prefix and the shipping-plan unit. The shared purchasing-plan reader also respects configured CBM units so adding Ghana cannot make its purchasing orders use KG inadvertently.

The legacy customer submission route now verifies the login session and takes the owner/email from that account. It generates the shipment reference on the server. The confirmation email and customer record use “Shipment measurement” instead of “Gross Weight”.

## Ghana configuration at release

The active production catalogue had no Ghana sea plan. The older table's Accra rate was checked and explicitly confirmed by the owner, not automatically imported. The local preview has the plan for testing. No production rate has been changed yet.

After the approved Git deployment is READY, run `node scripts/shipping/configure-ghana-sea.cjs` for a dry run. With release approval, apply using `--apply --production-approved`. It creates the plan only when absent, rejects conflicting existing settings and records an activity entry. Never apply before the compatible code release, because the older catalogue endpoint forces non-Nigeria units to KG. Thereafter the plan remains editable through existing Shipping Plans admin controls.

## Verification

- 26 focused FAQ, shipping presentation and route/validation tests pass.
- Source TypeScript check passes with the temporary local config excluding generated Next build types. The unmodified dev-generated types contain unrelated existing route/export errors.
- Four actual local database submissions verified Nigeria sea 0.15 CBM, Ghana sea 0.25 CBM, US sea 12 KG and Nigeria air 0.05 KG. Only the email transport was stubbed; no one was emailed.
- Desktop public form checked for country search, Ghana rate/CBM, US volumetric kg and clearing old measurements on route changes.
- Both public and customer-dashboard forms checked on desktop and 390px mobile. Fixed mobile field overflow and kept the selected rate visible.
- An additional older device-shipping test suite cannot load its existing `./feePolicy` dependency in its custom loader. Neither that loader nor orderLifecycle.ts was changed by this work.

Private fixture and verification output is under `.local/shipping-route-review/`.
