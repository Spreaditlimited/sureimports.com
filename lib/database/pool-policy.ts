/** Small per-instance pools allow concurrent serverless requests without unbounded connections. */
export function serverlessDatabaseUrl(
  value: string | undefined,
  environment = process.env.NODE_ENV,
  cwd = process.cwd(),
) {
  if (!value) return value;
  try {
    const url = new URL(value);
    const certificate = url.searchParams.get('sslcert');
    if (certificate && !certificate.startsWith('/')) {
      url.searchParams.set(
        'sslcert',
        `${cwd}/${certificate.replace(/^\.\//, '')}`,
      );
    }
    if (environment !== 'production') return url.toString();
    // One connection serialises CAPTCHA throttling, enrolments and reminder workers.
    // Preserve deliberately configured URL limits; the default stays bounded at three.
    if (!url.searchParams.has('connection_limit'))
      url.searchParams.set('connection_limit', '3');
    if (!url.searchParams.has('connect_timeout'))
      url.searchParams.set('connect_timeout', '10');
    if (!url.searchParams.has('pool_timeout'))
      url.searchParams.set('pool_timeout', '10');
    return url.toString();
  } catch {
    return value;
  }
}

export function isPoolAcquisitionFailure(error: unknown): boolean {
  if (!error || typeof error !== 'object') return false;
  const value = error as { code?: string; name?: string; message?: string };
  return (
    value.code === 'P2024' ||
    (value.name === 'PrismaClientInitializationError' &&
      typeof value.message === 'string' &&
      value.message.includes(
        'Timed out fetching a new connection from the connection pool',
      ))
  );
}

/** Only acquisition failures are retryable: the SQL never obtained a connection. */
export async function withPoolAcquisitionRetry<T>(
  operation: () => Promise<T>,
): Promise<T> {
  try {
    return await operation();
  } catch (error) {
    if (!isPoolAcquisitionFailure(error)) throw error;
    await new Promise((resolve) => setTimeout(resolve, 100));
    return operation();
  }
}
