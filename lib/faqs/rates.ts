import 'server-only';
import { prisma } from '@/lib/prisma';
export async function nigeriaFaqRates() {
  const rows = await prisma.$queryRaw<
    Array<{
      shippingPlanName: string | null;
      shippingPlanRate: number | null;
      shippingPlanUnit: string | null;
      seaRate: number | null;
      phoneNgn: number | null;
      laptopNgn: number | null;
    }>
  >`SELECT p.shippingPlanName,p.shippingPlanRate,p.shippingPlanUnit,e.quotationSeaRateNgnPerCbm seaRate,d.phoneNgn,d.laptopNgn FROM shippingplan p JOIN country c ON c.pidCountry=p.countryId LEFT JOIN exchange_rate e ON e.id=1 LEFT JOIN nigeria_device_shipping_settings d ON d.id=1 WHERE c.countryName='Nigeria' AND p.shippingPlanRate IS NOT NULL`;
  const names: Record<string, string> = {
    NORMAL_SHIPPING: 'Normal air',
    SPECIAL_SHIPPING: 'Special air',
    EXPRESS_SHIPPING: 'Express',
    SEA_SHIPPING: 'Sea freight',
  };
  const shipping = Object.keys(names).flatMap((key) => {
    const row = rows.find((row) => row.shippingPlanName === key);
    const amount = Number(
      key === 'SEA_SHIPPING' ? row?.seaRate : row?.shippingPlanRate,
    );
    if (!Number.isFinite(amount) || amount <= 0) return [];
    return [
      {
        label: names[key],
        amount,
        currency: key === 'SEA_SHIPPING' ? 'NGN' : 'USD',
        unit:
          key === 'SEA_SHIPPING'
            ? 'CBM'
            : row?.shippingPlanUnit?.toUpperCase() || 'KG',
      },
    ];
  });
  const devices = [
    {
      label: 'Phone shipping',
      amount: Number(rows[0]?.phoneNgn),
      unit: 'phone',
    },
    {
      label: 'Laptop shipping',
      amount: Number(rows[0]?.laptopNgn),
      unit: 'laptop',
    },
  ]
    .filter((rate) => Number.isFinite(rate.amount) && rate.amount > 0)
    .map((rate) => ({ ...rate, currency: 'NGN' }));
  return [...devices, ...shipping];
}
