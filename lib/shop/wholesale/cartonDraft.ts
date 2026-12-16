export const WHOLESALE_CARTON_DRAFT_KEY = 'sureimports:wholesaleCartonDraft:v1';

export type WholesaleCartonDraft = {
  name: string;
  email: string;
  whatsappNumber: string;
  requestKey: string;
  rows: Array<{ offerId: string; color: string; quantity: number }>;
};

export function saveWholesaleCartonDraft(draft: WholesaleCartonDraft): boolean {
  try {
    window.sessionStorage.setItem(WHOLESALE_CARTON_DRAFT_KEY, JSON.stringify({
      ...draft,
      version: 1,
      expiresAt: Date.now() + 24 * 60 * 60 * 1000,
    }));
    return true;
  } catch {
    return false;
  }
}

export function readWholesaleCartonDraft(): WholesaleCartonDraft | null {
  try {
    const raw = window.sessionStorage.getItem(WHOLESALE_CARTON_DRAFT_KEY);
    if (!raw) return null;
    const value = JSON.parse(raw);
    const valid = value.version === 1 && Number.isFinite(value.expiresAt) &&
      value.expiresAt >= Date.now() &&
      typeof value.name === 'string' && value.name.length <= 191 &&
      typeof value.email === 'string' && value.email.length <= 191 &&
      typeof value.whatsappNumber === 'string' && value.whatsappNumber.length <= 24 &&
      typeof value.requestKey === 'string' && /^[0-9a-f-]{36}$/i.test(value.requestKey) &&
      Array.isArray(value.rows) && value.rows.length > 0 && value.rows.length <= 20 &&
      value.rows.every((row: unknown) => {
        if (!row || typeof row !== 'object') return false;
        const item = row as Record<string, unknown>;
        return typeof item.offerId === 'string' && item.offerId.length <= 24 &&
          typeof item.color === 'string' && item.color.length <= 80 &&
          Number.isInteger(item.quantity) && Number(item.quantity) >= 1 && Number(item.quantity) <= 20;
      });
    if (!valid) {
      clearWholesaleCartonDraft();
      return null;
    }
    return { name: value.name, email: value.email,
      whatsappNumber: value.whatsappNumber, requestKey: value.requestKey, rows: value.rows };
  } catch {
    return null;
  }
}

export function clearWholesaleCartonDraft() {
  try {
    window.sessionStorage.removeItem(WHOLESALE_CARTON_DRAFT_KEY);
  } catch {
    /* Session storage may be unavailable. */
  }
}
