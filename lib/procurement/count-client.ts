import {
  PROCUREMENT_STATUS_ITEMS,
  type ProcurementStatusItem,
} from '@/app/dashboard/procurement/constants/order-statuses';

export type ProcurementCounts = Record<
  ProcurementStatusItem['countKey'],
  number
>;

// Share simultaneous provider/page requests, without retaining stale counts.
// A mutation can explicitly request a new read instead of joining an older one.
export function createProcurementCountLoader(fetcher: typeof fetch = fetch) {
  const pending = new Map<string, Promise<ProcurementCounts>>();
  return function load(
    pidUser: string,
    fresh = false,
  ): Promise<ProcurementCounts> {
    if (!fresh && pending.has(pidUser)) return pending.get(pidUser)!;
    const request = fetcher(
      `/api/get-data/procurement-count/${encodeURIComponent(pidUser)}/saved`,
      { cache: 'no-store' },
    )
      .then(async (response) => {
        if (!response.ok) throw new Error('Counts unavailable');
        const data = await response.json();
        if (
          !data ||
          !PROCUREMENT_STATUS_ITEMS.every(
            (item) =>
              Number.isSafeInteger(data[item.countKey]) &&
              data[item.countKey] >= 0,
          )
        )
          throw new Error('Invalid counts');
        return data as ProcurementCounts;
      })
      .finally(() => {
        if (pending.get(pidUser) === request) pending.delete(pidUser);
      });
    pending.set(pidUser, request);
    return request;
  };
}

export const fetchProcurementCounts = createProcurementCountLoader();
