import 'server-only';
import { prisma } from '@/lib/prisma';
import { currentUser } from '@/lib/auth/current-user';
import { warrantyEndpoints } from './http';
export async function warrantyCustomer() {
  const user = await currentUser();
  if (!user) return null;
  const account = await prisma.users.findUnique({
    where: { pidUser: user.pidUser },
    select: { userCid: true, userStatus: true, loginStatus: true },
  });
  if (
    !account ||
    account.userCid !== 'VERIFIED' ||
    (account.userStatus && account.userStatus !== 'AL1') ||
    ['TEMP_PASSWORD_UNUSED', 'TEMP_PASSWORD_USED'].includes(
      account.loginStatus || '',
    )
  )
    return null;
  return { id: user.pidUser, kind: 'CUSTOMER' as const };
}
export const customerWarranty = warrantyEndpoints(prisma, warrantyCustomer);
