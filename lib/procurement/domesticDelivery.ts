/** A charge is the delivery TOTAL for a product line, in the order's one currency. */
export type DomesticDeliveryDocument = {
  version: 2;
  currency: 'CNY' | 'USD';
  costs: Record<string, string>;
};
export function deliveryAmount(value: unknown): string {
  if (value == null || (typeof value === 'string' && !value.trim())) return '';
  if (typeof value !== 'string' && typeof value !== 'number')
    throw Error(
      'Enter delivery to our China warehouse, including 0 for free delivery.',
    );
  const text = String(value).trim();
  if (!/^\d{1,9}(?:\.\d{1,2})?$/.test(text))
    throw Error(
      'Enter a delivery total of 0 or more, with at most two decimal places.',
    );
  return Number(text).toFixed(2);
}
export function domesticDeliverySummary(
  products: { pidProduct: string }[],
  document: DomesticDeliveryDocument | null,
  currency: string,
  cnyPerUsd: number,
) {
  if (!document)
    return {
      version: 1,
      complete: true,
      total: null,
      usd: 5,
      costs: {} as Record<string, string>,
    };
  if (document.version !== 2 || document.currency !== currency)
    throw Error('Delivery charges must use the same currency as the order.');
  if (
    !['CNY', 'USD'].includes(currency) ||
    !Number.isFinite(cnyPerUsd) ||
    cnyPerUsd <= 0
  )
    throw Error('Delivery currency or exchange rate is invalid.');
  let cents = 0,
    complete = true;
  const costs: Record<string, string> = {};
  for (const product of products) {
    if (!Object.hasOwn(document.costs, product.pidProduct)) {
      complete = false;
      continue;
    }
    const amount = deliveryAmount(document.costs[product.pidProduct]);
    if (!amount) {
      complete = false;
      continue;
    }
    costs[product.pidProduct] = amount;
    cents += Math.round(Number(amount) * 100);
  }
  return {
    version: 2,
    complete,
    total: (cents / 100).toFixed(2),
    usd: cents / 100 / (currency === 'CNY' ? cnyPerUsd : 1),
    costs,
  };
}
