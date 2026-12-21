import { prisma } from '@/lib/prisma';
import { internalFezAuthorised } from '@/lib/fez/http';
import { processShopFezJobs } from '@/lib/fez/shop-worker';
import { processFezJobs } from '@/lib/fez/worker';
import { warrantyBody, warrantyFailure } from '@/lib/warranty/http';
import { safeHeaders } from '@/lib/warranty/policy';
export const maxDuration = 30;
export async function POST(request: Request) {
  if (!internalFezAuthorised(request))
    return Response.json(
      { error: 'Unauthorised' },
      { status: 401, headers: safeHeaders },
    );
  try {
    const input = await warrantyBody(request);
    if (typeof input.jobId !== 'string' || !/^[a-f0-9-]{36}$/.test(input.jobId))
      return Response.json(
        { error: 'Invalid request.' },
        { status: 400, headers: safeHeaders },
      );
    return Response.json(
      await (input.scope === 'shop'
        ? processShopFezJobs(prisma, { jobId: input.jobId })
        : processFezJobs(prisma, { jobId: input.jobId })),
      {
        headers: safeHeaders,
      },
    );
  } catch (e) {
    return warrantyFailure(e);
  }
}
