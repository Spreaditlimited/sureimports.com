import { PrismaClient } from '@prisma/client';

const globalForPrisma = global as unknown as { prisma: PrismaClient };

function serverlessDatabaseUrl(value: string | undefined) {
  if (!value) return value;

  try {
    const url = new URL(value);
    const certificate = url.searchParams.get('sslcert');
    if (certificate && !certificate.startsWith('/')) {
      url.searchParams.set('sslcert', `${process.cwd()}/${certificate.replace(/^\.\//, '')}`);
    }
    if (process.env.NODE_ENV !== 'production') return url.toString();
    if (!url.searchParams.has('connection_limit')) {
      url.searchParams.set('connection_limit', '1');
    }
    if (!url.searchParams.has('connect_timeout')) {
      url.searchParams.set('connect_timeout', '10');
    }
    if (!url.searchParams.has('pool_timeout')) {
      url.searchParams.set('pool_timeout', '10');
    }
    return url.toString();
  } catch {
    return value;
  }
}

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
    ...(datasourceUrl
      ? { datasources: { db: { url: datasourceUrl } } }
      : {}),
  });

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;
