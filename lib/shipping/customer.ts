import type { NextRequest } from 'next/server';
import { verifyToken } from '@/lib/jwt';
export function shippingCustomerId(request: NextRequest): string | null {
  try {
    const payload = verifyToken(request.cookies.get('token')?.value || '');
    return payload &&
      typeof payload === 'object' &&
      'pidUser' in payload &&
      typeof payload.pidUser === 'string'
      ? payload.pidUser
      : null;
  } catch {
    return null;
  }
}
