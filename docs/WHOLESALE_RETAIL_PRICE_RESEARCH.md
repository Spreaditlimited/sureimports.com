# Wholesale phone resale price research

Checked: 15 December 2026. The source records and exact prices are in
[`retail-research.json`](../lib/shop/wholesale/retail-research.json).

We compared the supplier's exact RAM and storage variants with listings at
SLOT, Pointek, Jumia and Konga. A retailer's category page is linked where a
stable product URL was unavailable; the displayed price is a dated observation,
not a live feed. Jumia and Konga are marketplaces, so sellers, promotions,
regional versions and warranty terms can differ from those of other retailers.

The site uses one observation per retailer. It requires two independent
retailers, ignores observations older than 30 days and rejects a set of prices
that differs by over 25% from lowest to highest. It caps the suggested price
at the lowest matching listing, rounded down to the nearest ₦1,000. This is a
conservative planning price, not an instruction to undercut a short promotion.
The suggested price and wholesale carton amount are shown only when the
conservatively rounded retail price exceeds the current wholesale equivalent
by at least ₦30,000 per phone. Other offers remain listed with a request for
a current quote; their wholesale amounts are omitted from public page data.
Gross profit
assumes all 20 phones sell at that price and excludes the reseller's own costs.
Supplier offers awaiting exact-variant confirmation also get no displayed
price. Retail research expires unless refreshed.

Research was recorded for 18 of the 37 supplier offers. The other variants did
not yield two sufficiently reliable, exact-match Nigerian retailer prices in
this check. All 37 offers remain visible; their pages say when research is
pending. This avoids treating a different memory configuration or model as a
valid comparable.

At the local rate of ₦1,500 per USD and default wholesale settings, the
Redmi Note 17 6GB/128GB (LT-25) has an indicative wholesale equivalent of
₦324,000 per phone. The lowest observed matching listing is ₦356,999, so the
site suggests ₦356,000 and shows ₦32,000 estimated gross profit per phone.
Conversely, the Redmi A7 Pro 4GB/128GB (LT-05) calculates to ₦222,000 per
phone while the lowest observed matching listing is ₦169,299. Its wholesale
price is withheld from public pages and customers can request a current quote.
The team should renegotiate or check the supplier quote before promoting that
carton as a reseller opportunity.
