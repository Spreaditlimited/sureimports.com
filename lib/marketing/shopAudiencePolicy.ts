export const SHOP_AUDIENCE_LIST_ID = 31;

type Contact = {
  status: string;
  consentStatus: string;
  consentAt?: Date | string | null;
  unsubscribedAt?: Date | string | null;
  bouncedAt?: Date | string | null;
  complainedAt?: Date | string | null;
};

/** Account eligibility is a separate basis; it must never fabricate opt-in. */
export function shopAudienceDecision(input: {
  verifiedActiveAccount: boolean;
  contact: Contact | null;
  historicalExclusion: boolean;
}) {
  const c = input.contact;
  if (input.historicalExclusion) return 'SUPPRESSED' as const;
  if (c && (
    c.unsubscribedAt || c.bouncedAt || c.complainedAt ||
    ['OPTED_OUT', 'SUPPRESSED', 'TEST_ONLY'].includes(c.consentStatus) ||
    ['UNSUBSCRIBED', 'BOUNCED', 'COMPLAINED', 'ARCHIVED', 'SUPPRESSED'].includes(c.status)
  )) return 'SUPPRESSED' as const;
  if (input.verifiedActiveAccount) return 'VERIFIED_ACCOUNT' as const;
  if (c?.status === 'ACTIVE' && c.consentStatus === 'OPTED_IN' && c.consentAt)
    return 'CONFIRMED_OPT_IN' as const;
  return 'NOT_ELIGIBLE' as const;
}

export function shopAudienceSyncEnabled() {
  return process.env.SHOP_AUDIENCE_SYNC_ENABLED === 'true';
}
