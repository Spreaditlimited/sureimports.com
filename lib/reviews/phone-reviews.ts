export const phoneReviewsDocument = 'reviews.retail.phones';
export const phoneReviewsCopy = {
  heading: 'What our customers say',
  description: 'Customer experiences, shared on Google.',
  overallRatingLabel: 'Overall Sure Imports rating',
  emptyMessage: 'Read our customers’ experiences directly on Google.',
};

/** Topic selection only: preserve Google's order, star ratings and original text. */
export function phonePurchaseReviews<T extends { text: string }>(
  reviews: T[],
): T[] {
  return reviews.filter((review) => {
    const text =
      typeof review?.text === 'string' ? review.text.normalize('NFKC') : '';
    const models =
      /\b(?:iphone(?:\s*\d+)?|(?:google\s+)?pixel\s*\d+\w*|samsung\s+galaxy|galaxy\s+(?:s\d+|note\s*\d+|(?:z\s*)?(?:fold|flip)\s*\d+))\b/gi;
    for (const match of text.matchAll(models)) {
      const context = text.slice(
        Math.max(0, match.index - 180),
        match.index + match[0].length + 180,
      );
      if (
        /\b(?:bought|purchased|ordered|received|delivered|got)\b/i.test(context)
      )
        return true;
    }
    return (
      /\b(?:bought|purchased|ordered)\s+(?:(?:a|the|my|our|new|used|pre-owned)\s+){0,4}(?:phone|smartphone|handset)\b/i.test(
        text,
      ) ||
      /\b(?:my|our)\s+(?:(?:new|used|pre-owned)\s+)?(?:phone|smartphone|handset)\s+(?:(?:was|has|just|finally|been)\s+){0,3}(?:arrived|delivered|received)\b/i.test(
        text,
      )
    );
  });
}
