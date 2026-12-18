/** UI limits are also enforced before any procurement product write.
 * productName is VARCHAR(191); link and notes are TEXT (65,535 bytes).
 * The TEXT limits below leave room for four-byte Unicode characters.
 */
export const productFieldLimits = {
  productName: 191,
  productLink: 2000,
  productInfo: 10000,
} as const;

const labels = {
  productName: 'Product name',
  productLink: 'Product link',
  productInfo: 'Variants and specifications',
};

export function productTextProblem(input: {
  productName?: unknown;
  productLink?: unknown;
  productInfo?: unknown;
}) {
  for (const field of Object.keys(productFieldLimits) as Array<
    keyof typeof productFieldLimits
  >) {
    const value = input[field];
    if (value == null) continue;
    if (typeof value !== 'string')
      return { field, message: `${labels[field]} must be text.` };
    if (value.length > productFieldLimits[field])
      return {
        field,
        message: `${labels[field]} must be ${productFieldLimits[field].toLocaleString('en-GB')} characters or fewer.`,
      };
  }
  return null;
}
