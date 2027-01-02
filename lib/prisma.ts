import { serverlessDatabaseUrl } from './database/pool-policy';
import { PrismaClient } from '@prisma/client';

const globalForPrisma = global as unknown as { prisma: PrismaClient };

const datasourceUrl = serverlessDatabaseUrl(process.env.DATABASE_URL);

export function createPrismaClient() {
  return new PrismaClient({
    ...(datasourceUrl ? { datasources: { db: { url: datasourceUrl } } } : {}),
  });
}

export const prisma =
  globalForPrisma.prisma ||
  new PrismaClient({
    log: ['query'],
    ...(datasourceUrl ? { datasources: { db: { url: datasourceUrl } } } : {}),
  });

// Reuse the pool in warm production instances as well as during local reloads.
globalForPrisma.prisma = prisma;
