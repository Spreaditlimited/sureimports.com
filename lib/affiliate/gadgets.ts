const categories = new Set([
  'phone',
  'phones',
  'laptop',
  'laptops',
  'watch',
  'watches',
  'tablet',
  'tablets',
]);

export function isCommissionableGadget(category: string | null | undefined) {
  return categories.has(
    String(category || '')
      .trim()
      .toLowerCase(),
  );
}

/** Count server-priced order lines, never quantities or categories supplied by a referral link. */
export function gadgetCommissionBasis(
  items: Array<{
    productCategory: string;
    quantity: number;
    unitMinor: number;
  }>,
) {
  let quantity = 0;
  let eligibleMinor = 0;
  for (const item of items) {
    if (!isCommissionableGadget(item.productCategory)) continue;
    if (
      !Number.isSafeInteger(item.quantity) ||
      item.quantity <= 0 ||
      !Number.isSafeInteger(item.unitMinor) ||
      item.unitMinor <= 0
    ) {
      throw new Error('Invalid paid gadget quantity or price.');
    }
    quantity += item.quantity;
    eligibleMinor += item.unitMinor * item.quantity;
  }
  if (!Number.isSafeInteger(quantity) || !Number.isSafeInteger(eligibleMinor))
    throw new Error('Gadget commission basis exceeds supported limits.');
  return { quantity, eligibleMinor };
}
