import { hasOptionalCookieConsent } from '@/lib/marketing/optionalConsent';

const KEY = 'si:training:source:v1';
const TTL = 24 * 3600000;
const FIELDS = [
  'utm_source',
  'utm_medium',
  'utm_campaign',
  'utm_content',
  'utm_term',
  'campaign_id',
  'adset_id',
  'ad_id',
] as const;
export type TrainingSource = Partial<
  Record<(typeof FIELDS)[number], string>
> & {
  referrer?:
    | 'facebook'
    | 'instagram'
    | 'google'
    | 'bing'
    | 'whatsapp'
    | 'other';
};

// Keep only campaign labels, never full URLs, search queries, contact details,
// invitation tokens or arbitrary referrer paths. Tags describe a journey;
// they are not proof of Meta-attributed conversions.
export function cleanTrainingSource(raw: unknown): TrainingSource {
  const input =
    raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};
  const result: TrainingSource = {};
  for (const key of FIELDS) {
    const value = input[key];
    if (typeof value === 'string' && /^[a-zA-Z0-9_ .-]{1,100}$/.test(value))
      result[key] = value.trim();
  }
  if (
    typeof input.referrer === 'string' &&
    ['facebook', 'instagram', 'google', 'bing', 'whatsapp', 'other'].includes(
      input.referrer,
    )
  )
    result.referrer = input.referrer as TrainingSource['referrer'];
  return result;
}

function referrerSource(
  referrer: string,
): TrainingSource['referrer'] | undefined {
  try {
    const host = new URL(referrer).hostname.toLowerCase();
    if (host === window.location.hostname) return;
    if (/(^|\.)facebook\.com$/.test(host) || host === 'fb.com')
      return 'facebook';
    if (/(^|\.)instagram\.com$/.test(host)) return 'instagram';
    if (/(^|\.)google\.[a-z.]+$/.test(host)) return 'google';
    if (/(^|\.)bing\.com$/.test(host)) return 'bing';
    if (/(^|\.)whatsapp\.com$/.test(host) || host === 'wa.me')
      return 'whatsapp';
    return 'other';
  } catch {
    return;
  }
}

export function captureTrainingSource(): TrainingSource | null {
  if (typeof window === 'undefined') return null;
  if (!hasOptionalCookieConsent()) {
    try {
      sessionStorage.removeItem(KEY);
    } catch {
      /* Storage can be unavailable. */
    }
    return null;
  }
  const params = new URLSearchParams(window.location.search);
  const current = cleanTrainingSource(
    Object.fromEntries(FIELDS.map((key) => [key, params.get(key)])),
  );
  const referrer = referrerSource(document.referrer);
  if (referrer) current.referrer = referrer;
  let previous: { source: TrainingSource; at: number } | null = null;
  try {
    const stored = JSON.parse(sessionStorage.getItem(KEY) || 'null');
    if (
      stored &&
      Number.isFinite(stored.at) &&
      Date.now() >= stored.at &&
      Date.now() - stored.at < TTL
    )
      previous = { source: cleanTrainingSource(stored.source), at: stored.at };
  } catch {
    /* Use this visit. */
  }
  // A direct visit or referrer-only refresh must not erase a tagged campaign.
  // Repeated reads do not extend the original attribution lifetime.
  const tagged = FIELDS.some((key) => current[key]);
  const sameCampaign =
    previous && FIELDS.every((key) => current[key] === previous.source[key]);
  const result =
    tagged && !sameCampaign
      ? { source: current, at: Date.now() }
      : previous || { source: current, at: Date.now() };
  try {
    sessionStorage.setItem(KEY, JSON.stringify(result));
  } catch {
    /* Current-page data still works. */
  }
  return result.source;
}

export function trainingConsent(cookie: string) {
  if (hasOptionalCookieConsent(cookie, '')) return 'ACCEPTED';
  return cookie.split(';').some((v) => v.trim() === 'consent=false')
    ? 'DECLINED'
    : 'DEFAULT';
}

export function trainingMeasurement(request: Request, raw: unknown) {
  const consent = trainingConsent(request.headers.get('cookie') || '');
  return {
    consent,
    source: ['ACCEPTED', 'DEFAULT'].includes(consent) ? cleanTrainingSource(raw) : null,
  };
}
