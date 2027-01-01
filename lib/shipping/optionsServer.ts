import 'server-only';
import { prisma } from '@/lib/prisma';
import { shippingOnlyCountries, validateShipmentMeasurement } from './options';
export async function getShippingOnlyCountries() {
  const [countries, financial] = await Promise.all([
    prisma.country.findMany({
      select: {
        pidCountry: true,
        countryName: true,
        status: true,
        shippingPlans: {
          select: {
            pidShippingPlan: true,
            shippingPlanName: true,
            shippingPlanRate: true,
            shippingPlanUnit: true,
            status: true,
          },
        },
      },
    }),
    prisma.exchange_rate.findUnique({
      where: { id: 1 },
      select: { quotationSeaRateNgnPerCbm: true },
    }),
  ]);
  return shippingOnlyCountries(countries, financial?.quotationSeaRateNgnPerCbm);
}
export async function resolveShippingOnlyMeasurement(
  countryId: string,
  planId: string,
  value: unknown,
) {
  const country = (await getShippingOnlyCountries()).find(
    (c) => c.pidCountry === countryId,
  );
  const plan = country?.shippingPlans.find((p) => p.pidShippingPlan === planId);
  if (!country || !plan)
    throw new Error('Choose an available shipping plan for your destination.');
  const amount = validateShipmentMeasurement(value, plan, country.countryName);
  // The legacy text column is shared with admin invoicing (which parses its numeric prefix).
  // Keep the unit alongside the value instead of silently reinterpreting a bare number later.
  return {
    grossWeight: `${amount} ${plan.shippingPlanUnit}`,
    measurement: plan,
    countryName: country.countryName,
  };
}
