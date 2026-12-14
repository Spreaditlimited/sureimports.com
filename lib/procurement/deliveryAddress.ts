import { defaultCompanyContactSettings } from '@/lib/intelligence/companyContacts';

export function resolveProcurementDeliveryAddress(
  storedAddress: string | null | undefined,
  destinationCountry: string,
) {
  const address = storedAddress?.trim();
  if (address) return { address, usesDefaultPickup: false };
  if (destinationCountry.trim().toLowerCase() !== 'nigeria')
    return { address: '', usesDefaultPickup: false };
  return {
    address: `Sure Imports Lagos office (pickup): ${defaultCompanyContactSettings.lagosAddress}`,
    usesDefaultPickup: true,
  };
}
