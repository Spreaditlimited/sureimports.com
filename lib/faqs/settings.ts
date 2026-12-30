import type { FaqDocument } from './policy';
import { formatNairaAmount } from '@/lib/procurement/minimumOrder';

export const PROCUREMENT_MINIMUM_TOKEN = '{{procurementMinimumOrderNgn}}';
export const PURCHASING_FEE_TOKEN = '{{purchasingFeePercent}}';
export const RMB_RATE_TOKEN = '{{rmbRateStatement}}';

/** Resolve the published answer and its schema from the same current setting. */
export function resolveFaqFinancialSettings(
  document: FaqDocument,
  minimum: number,
  purchasingFee: unknown,
  rmbRate?: unknown,
): FaqDocument {
  const parsed = Number(purchasingFee);
  const fee =
    purchasingFee != null &&
    String(purchasingFee).trim() &&
    Number.isFinite(parsed)
      ? parsed
      : 10;
  const rate = Number(rmbRate);
  const rateStatement =
    Number.isFinite(rate) && rate > 0
      ? `Our current rate is ₦${rate.toLocaleString('en-NG', { maximumFractionDigits: 6 })} for RMB 1 (1 Chinese yuan).`
      : 'Check your order breakdown for the applicable RMB-to-naira rate.';
  return {
    ...document,
    sections: document.sections.map((section) => ({
      ...section,
      items: section.items.map((item) => ({
        ...item,
        answer: item.answer
          .replaceAll(PROCUREMENT_MINIMUM_TOKEN, formatNairaAmount(minimum))
          .replaceAll(
            PURCHASING_FEE_TOKEN,
            `${fee.toLocaleString('en-NG', { maximumFractionDigits: 6 })}%`,
          )
          .replaceAll(RMB_RATE_TOKEN, rateStatement),
      })),
    })),
  };
}
