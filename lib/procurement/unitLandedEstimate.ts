type Product = {
  pidProduct: string;
  productPrice: unknown;
  productQuantity: unknown;
  productCategory?: string | null;
  productWeight?: unknown;
  shippingMeasurePerUnit?: unknown;
  domesticDeliveryCost?: unknown;
};
const positive = (value: unknown) => {
  const number = Number(value);
  return Number.isFinite(number) && number > 0 ? number : 0;
};

/** Display allocation only: never changes checkout, paid totals or reconciliation. */
export function unitLandedEstimates(input: {
  products: Product[];
  productsTotalUsd: number;
  grandTotalUsd: number;
  domesticShippingUsd: number;
  estimatedShippingUsd: number;
  usesMeasurementPricing: boolean;
  deviceShipping: {
    enabled: boolean;
    phoneRateNgn: number;
    laptopRateNgn: number;
  } | null;
  ngnPerUsd: number;
}) {
  const lines = input.products.map((product) => {
    const quantity = positive(product.productQuantity);
    const deviceRate = input.deviceShipping?.enabled
      ? product.productCategory === 'PHONE'
        ? input.deviceShipping.phoneRateNgn
        : product.productCategory === 'LAPTOP'
          ? input.deviceShipping.laptopRateNgn
          : null
      : null;
    return {
      id: product.pidProduct,
      quantity,
      goods: positive(product.productPrice) * quantity,
      domestic: positive(product.domesticDeliveryCost),
      measure:
        deviceRate === null
          ? positive(
              input.usesMeasurementPricing
                ? product.shippingMeasurePerUnit
                : product.productWeight,
            ) * quantity
          : 0,
      device:
        deviceRate === null || input.ngnPerUsd <= 0
          ? 0
          : (deviceRate * quantity) / input.ngnPerUsd,
    };
  });
  const sum = (key: 'goods' | 'domestic' | 'measure' | 'device' | 'quantity') =>
    lines.reduce((total, line) => total + line[key], 0);
  const goods = sum('goods'),
    domestic = sum('domestic'),
    measure = sum('measure');
  const quantity = sum('quantity');
  if (
    !quantity ||
    !Number.isFinite(input.grandTotalUsd) ||
    input.grandTotalUsd <= 0
  )
    return {} as Record<string, number>;
  const share = (line: (typeof lines)[number]) =>
    goods ? line.goods / goods : line.quantity / quantity;
  const domesticTotal = Math.max(0, input.domesticShippingUsd);
  const internationalTotal = Math.max(
    0,
    input.estimatedShippingUsd - domesticTotal,
  );
  const deviceTotal = sum('device');
  const measuredFreight = Math.max(0, internationalTotal - deviceTotal);
  const weights = lines.map(
    (line) =>
      domesticTotal * (domestic ? line.domestic / domestic : share(line)) +
      line.device +
      measuredFreight * (measure ? line.measure / measure : share(line)),
  );
  const shippingWeight = weights.reduce((total, value) => total + value, 0);
  // Allocate the saved total, including historical snapshots, rather than recalculate payment.
  const sharedFees =
    input.grandTotalUsd - input.productsTotalUsd - input.estimatedShippingUsd;
  const estimates: Record<string, number> = {};
  lines.forEach((line, index) => {
    if (!line.quantity) return;
    const shippingShare = shippingWeight
      ? weights[index] / shippingWeight
      : share(line);
    const total =
      (input.productsTotalUsd + sharedFees) * share(line) +
      input.estimatedShippingUsd * shippingShare;
    estimates[line.id] = total / line.quantity;
  });
  return estimates;
}
