export function isTrainingRegistrationPath(pathname: string) {
  return pathname === '/register' || pathname === '/register/';
}

export function hasOptionalCookieConsent(
  cookie = typeof document === 'undefined' ? '' : document.cookie,
  pathname = typeof window === 'undefined' ? '' : window.location?.pathname || '',
) {
  const values = cookie.split(';').map((value) => value.trim());
  // An explicit refusal always wins, including malformed duplicate cookies.
  if (values.includes('consent=false')) return false;
  if (values.includes('consent=true')) return true;
  // This route-specific default never writes a site-wide acceptance cookie.
  return isTrainingRegistrationPath(pathname);
}
