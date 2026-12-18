/** Compare exact origins. Development may use the two loopback names on the same HTTP port. */
export function sameRequestOrigin(requestUrl, origin, development = false) {
  if (!origin) return false;
  try {
    const current = new URL(requestUrl);
    if (origin === current.origin) return true;
    if (!development) return false;
    const source = new URL(origin);
    return (
      ['127.0.0.1', 'localhost'].includes(source.hostname) &&
      ['127.0.0.1', 'localhost'].includes(current.hostname) &&
      source.protocol === 'http:' &&
      current.protocol === 'http:' &&
      source.port === current.port &&
      source.origin === origin
    );
  } catch {
    return false;
  }
}
