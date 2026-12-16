# Wholesale phone retail comparison and catalogue order

Research snapshot: 15 December 2026. The dated observations and their source
URLs are in [`retail-research.json`](../lib/shop/wholesale/retail-research.json).
They are internal merchandising evidence, not public resale prices or promises
of stock, a selling price or reseller profit. Marketplace listings can differ
in region, warranty, seller and delivery cost.

All offers with a published wholesale price remain visible, regardless of
their comparison with a Nigerian retailer. The default **Recommended** order
puts offers with a stronger observed price gap first only when:

- The supplier variant is confirmed and the offer is not marked unavailable.
- The comparison is a dated product page for the exact listed memory variant.
  Category pages do not qualify.
- The observation is at most 30 days old and the lowest exact-listing price
  exceeds the current published wholesale price by at least ₦30,000 per phone.
- If two or more independent exact listings exist, their highest and lowest
  prices differ by no more than 25%.

Offers with two matching retailer product pages come before offers with only
one. Within each group, the larger percentage difference comes first, followed
by the Naira difference. The other offers remain in the catalogue, ordered by
wholesale price. A current exact-variant benchmark saved in admin can supplement
the research snapshot. Stale observations automatically stop influencing the
order; refreshing the snapshot requires review and a Git release.

At the published ₦1,500/USD rate and ₦20,000 allowance plus ₦25,000 markup,
LT-58 (POCO F8 Ultra 16GB/512GB) calculates to ₦1,020,000 per phone. The
15 December observations were ₦1,200,000 at Konga and ₦1,350,000 at Jumia.
This explains why it precedes LT-28, LT-40, LT-25 and LT-54 in the local
preview on 16 December 2026. These are observed asking prices, not confirmed
resale proceeds; the order will change if the published wholesale price or
benchmark evidence changes.
