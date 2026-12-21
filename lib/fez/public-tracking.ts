import { fezShipmentStatus } from './protocol';
const steps = [
  { key: 'SCHEDULED', label: 'Awaiting pickup' },
  { key: 'COLLECTED', label: 'Picked up' },
  { key: 'IN_TRANSIT', label: 'In transit' },
  { key: 'DELIVERED', label: 'Delivered' },
];
/** Explicit public allowlist: never spread carrier responses or parcel inputs. */
export function localTrackingSummary(row: {
  trackingId: string;
  providerStatus: string | null;
  lastCheckedAt: Date | null;
  updatedAt: Date;
}) {
  const status = fezShipmentStatus(row.providerStatus || '');
  const current = steps.findIndex((s) => s.key === status);
  return {
    trackingId: row.trackingId,
    carrier: 'Fez Delivery',
    originCountry: 'Nigeria',
    destinationCountry: 'Nigeria',
    currentStatus: status,
    currentStatusLabel: status
      ? row.providerStatus!.trim()
      : 'Awaiting carrier update',
    cancelled: status === 'CANCELLED',
    needsAttention: status === 'FAILED' || status === 'RETURNED',
    stages:
      current < 0
        ? []
        : steps.map((s, i) => ({
            ...s,
            state:
              i < current
                ? 'completed'
                : i === current
                  ? 'current'
                  : 'upcoming',
          })),
    updatedAt: row.lastCheckedAt || row.updatedAt,
  };
}
