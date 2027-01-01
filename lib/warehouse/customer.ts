import { cookies } from 'next/headers';
import { verifyToken } from '@/lib/jwt';
import { WarehouseError, type WarehouseActor } from './policy';
export async function resolveWarehouseCustomer(): Promise<WarehouseActor> {
  let payload;
  try {
    payload = verifyToken((await cookies()).get('token')?.value || '');
  } catch {
    throw new WarehouseError('Please sign in to view your goods.', 401);
  }
  if (
    !payload ||
    typeof payload !== 'object' ||
    !('pidUser' in payload) ||
    typeof payload.pidUser !== 'string'
  )
    throw new WarehouseError('Please sign in to view your goods.', 401);
  return { id: payload.pidUser, kind: 'CUSTOMER' };
}
