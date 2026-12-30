'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { isTrainingRegistrationPath } from '@/lib/marketing/optionalConsent';
import { Button } from '@/components/ui/button';
import { X, Cookie } from 'lucide-react';

interface CookieConsentProps {
  onNavigateToPrivacyPolicy?: () => void;
}

export default function CookieConsent({
  onNavigateToPrivacyPolicy,
}: CookieConsentProps) {
  const [isVisible, setIsVisible] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    setIsVisible(false);
    // The registration page has default measurement; preferences remain available on request.
    if (isTrainingRegistrationPath(pathname || '')) return;
    // Tracking reads this cookie, so an old localStorage preference cannot
    // suppress a fresh choice when the consent cookie is missing or expired.
    if (
      !document.cookie
        .split(';')
        .some((value) => /^consent=(true|false)$/.test(value.trim()))
    ) {
      const timer = setTimeout(() => setIsVisible(true), 1000);
      return () => clearTimeout(timer);
    }
  }, [pathname]);

  useEffect(() => {
    const open = () => setIsVisible(true);
    window.addEventListener('si:open-consent', open);
    return () => window.removeEventListener('si:open-consent', open);
  }, []);

  const handleAccept = () => {
    try {
      localStorage.setItem('cookie-consent', 'accepted');
    } catch {
      /* Use the cookie. */
    }
    document.cookie = 'consent=true; Path=/; Max-Age=31536000; SameSite=Lax';
    window.dispatchEvent(new Event('si:consent-change'));
    setIsVisible(false);
  };

  const handleDecline = () => {
    try {
      localStorage.setItem('cookie-consent', 'declined');
    } catch {
      /* Use the cookie. */
    }
    document.cookie = 'consent=false; Path=/; Max-Age=31536000; SameSite=Lax';
    window.dispatchEvent(new Event('si:consent-change'));
    setIsVisible(false);
  };

  if (!isVisible) return null;

  return (
    <div className="si-menu fixed bottom-6 left-6 right-6 z-[60] mx-auto grid max-w-4xl grid-cols-[minmax(0,1fr)_2rem] gap-x-4 gap-y-5 rounded-3xl border border-slate-800 bg-slate-950/90 p-5 shadow-2xl md:grid-cols-[minmax(0,1fr)_auto_2rem] md:items-center md:gap-x-5 md:p-6">
      <button
        type="button"
        aria-label="Close cookie notice"
        onClick={() => setIsVisible(false)}
        className="col-start-2 row-start-1 flex h-8 w-8 items-center justify-center self-start text-slate-500 hover:text-white md:col-start-3"
      >
        <X className="h-5 w-5" />
      </button>
      <div className="col-start-1 row-start-1 flex min-w-0 items-start gap-4">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-orange-500/20 text-brand-orange-500">
          <Cookie className="h-5 w-5" />
        </div>
        <div>
          <h3 className="text-sm font-bold text-white">We use cookies</h3>
          <p className="mt-1 text-xs text-slate-400">
            Optional cookies help us measure website use and advertising,
            including registrations from our ads. You can register whether you
            accept or decline.{' '}
            {onNavigateToPrivacyPolicy ? (
              <button
                onClick={onNavigateToPrivacyPolicy}
                className="text-indigo-600 underline underline-offset-2"
              >
                Read our privacy policy
              </button>
            ) : (
              <Link
                href="/privacy-policy"
                className="text-indigo-600 underline underline-offset-2"
              >
                Read our privacy policy
              </Link>
            )}
            .
          </p>
        </div>
      </div>
      <div className="col-span-2 row-start-2 flex flex-wrap gap-3 md:col-span-1 md:col-start-2 md:row-start-1">
        <Button
          onClick={handleDecline}
          variant="ghost"
          className="text-slate-300 hover:bg-slate-800 hover:text-white"
        >
          Decline
        </Button>
        <Button
          onClick={handleAccept}
          className="border-0 bg-brand-orange-500 text-white hover:bg-brand-orange-600"
        >
          Accept Cookies
        </Button>
      </div>
    </div>
  );
}
