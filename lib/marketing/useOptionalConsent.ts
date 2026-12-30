'use client';

import { useSyncExternalStore } from 'react';
import { usePathname } from 'next/navigation';
import { hasOptionalCookieConsent } from './optionalConsent';

function subscribe(callback: () => void) {
  window.addEventListener('si:consent-change', callback);
  window.addEventListener('storage', callback);
  return () => {
    window.removeEventListener('si:consent-change', callback);
    window.removeEventListener('storage', callback);
  };
}

export function useOptionalConsent() {
  const pathname = usePathname();
  return useSyncExternalStore(
    subscribe,
    () => hasOptionalCookieConsent(undefined, pathname || ''),
    () => false,
  );
}
