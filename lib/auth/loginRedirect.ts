export const PENDING_VEHICLE_REQUEST_KEY = 'sureimports:pendingVehicleRequest';
export const VEHICLE_RESUME_PATH = '/checkout/resume-vehicle';
export const DEFAULT_LOGIN_REDIRECT = '/dashboard';
export const POST_AUTH_REDIRECT_KEY = 'sureimports:postAuthRedirect';
export const POST_LOGOUT_REDIRECT_KEY = 'sureimports:postLogoutRedirect';
export const PENDING_PROCUREMENT_CHECKOUT_KEY =
  'sureimports:pendingProcurementCheckout';
export const PROCUREMENT_RESUME_CHECKOUT_PATH = '/checkout/resume-procurement';
export const CORPORATE_SOURCING_RESUME_PATH =
  '/checkout/resume-corporate-sourcing';
export const PENDING_SHIPPING_ONLY_CHECKOUT_KEY =
  'sureimports:pendingShippingOnlyCheckout';
export const SHIPPING_ONLY_RESUME_PATH = '/checkout/resume-shipping-only';
export const PENDING_SUPPLIER_VERIFICATION_KEY =
  'sureimports:pendingSupplierVerification';
export const SUPPLIER_VERIFICATION_DRAFT_VERSION = 1;
export const SUPPLIER_VERIFICATION_RESUME_PATH =
  '/checkout/resume-supplier-verification';
export const SUPPLIER_INTELLIGENCE_PATH = '/supplier-intelligence';
export const WHOLESALE_CARTON_RESUME_PATH =
  '/shop/wholesale/build-carton?resumeCarton=1';

export function shouldHydrateAuthPath(pathname: string): boolean {
  return (
    pathname.startsWith('/dashboard') ||
    pathname.startsWith('/checkout/') ||
    pathname.startsWith('/buy-from-chinese-websites') ||
    pathname.startsWith('/ship-with-us') ||
    pathname.startsWith('/intelligence') ||
    pathname.startsWith('/auth') ||
    pathname === '/login' ||
    pathname.startsWith('/group-buy') ||
    pathname.startsWith('/shop/checkout') ||
    pathname.startsWith('/shop/order-success') ||
    pathname === '/shop/wholesale/build-carton'
  );
}

export function getSupplierReportResumePath(reportSlug: string) {
  return `${SUPPLIER_INTELLIGENCE_PATH}/reports/${encodeURIComponent(reportSlug)}?resumeCheckout=1`;
}

export function getIntelligenceSubscriptionResumePath(plan: string) {
  const safePlan = plan === 'pro' ? 'pro' : 'starter';
  return `${SUPPLIER_INTELLIGENCE_PATH}?resumeSubscription=${safePlan}`;
}

export function getSafeLoginRedirect(redirectCandidate: string | null): string {
  if (redirectCandidate === '/connect-social') return '/connect-social';
  if (!redirectCandidate) return DEFAULT_LOGIN_REDIRECT;
  if (
    !redirectCandidate.startsWith('/') ||
    redirectCandidate.startsWith('//') ||
    redirectCandidate.startsWith('/auth/')
  ) {
    return DEFAULT_LOGIN_REDIRECT;
  }

  try {
    const url = new URL(redirectCandidate, 'https://sureimports.local');
    const isGroupBuyPath = /^\/group-buy(?:\/[a-z0-9]+(?:-[a-z0-9]+)*)?$/.test(
      url.pathname,
    );
    const isDashboardPath = url.pathname.startsWith('/dashboard');
    const isVehicleModel = /^\/cars\/models\/[a-z0-9]+(?:-[a-z0-9]+)*$/.test(
      url.pathname,
    );
    const isShopCheckoutResume =
      url.pathname === '/shop/checkout' &&
      url.searchParams.get('resumeCheckout') === '1';
    const isWholesaleCartonResume =
      url.pathname === '/shop/wholesale/build-carton' &&
      url.searchParams.get('resumeCarton') === '1';
    const isProcurementCheckoutResume =
      url.pathname === PROCUREMENT_RESUME_CHECKOUT_PATH;
    const isCorporateSourcingResume =
      url.pathname === CORPORATE_SOURCING_RESUME_PATH;
    const isShippingCheckoutResume = url.pathname === SHIPPING_ONLY_RESUME_PATH;
    const isSupplierVerificationResume =
      url.pathname === SUPPLIER_VERIFICATION_RESUME_PATH;
    const isIntelligencePath = url.pathname.startsWith('/intelligence');
    const isSupplierReportCheckoutResume =
      /^\/supplier-intelligence\/reports\/[^/]+$/.test(url.pathname) &&
      url.searchParams.get('resumeCheckout') === '1';
    const isSupplierSubscriptionResume =
      url.pathname === SUPPLIER_INTELLIGENCE_PATH &&
      ['starter', 'pro'].includes(
        url.searchParams.get('resumeSubscription') || '',
      );

    if (
      isGroupBuyPath ||
      isDashboardPath ||
      isVehicleModel ||
      url.pathname === VEHICLE_RESUME_PATH ||
      isShopCheckoutResume ||
      isWholesaleCartonResume ||
      isProcurementCheckoutResume ||
      isCorporateSourcingResume ||
      isShippingCheckoutResume ||
      isSupplierVerificationResume ||
      isIntelligencePath ||
      isSupplierReportCheckoutResume ||
      isSupplierSubscriptionResume
    ) {
      return `${url.pathname}${url.search}${url.hash}`;
    }
  } catch {
    return DEFAULT_LOGIN_REDIRECT;
  }

  return DEFAULT_LOGIN_REDIRECT;
}
