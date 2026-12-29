import { createHmac, timingSafeEqual } from 'node:crypto';
export const INVITE_COOKIE = 'si_training_invite';
export function publicName(name: string) {
  const parts = name.trim().split(/\s+/);
  return `${parts[0]}${parts.length > 1 ? ` ${parts.at(-1)![0]}.` : ''}`.slice(
    0,
    80,
  );
}
export function emailIdentity(email: string) {
  const [local, domain] = email.trim().toLowerCase().split('@');
  return ['gmail.com', 'googlemail.com'].includes(domain)
    ? `${local.split('+')[0].replaceAll('.', '')}@gmail.com`
    : `${local.split('+')[0]}@${domain}`;
}
function sign(value: string) {
  const secret = process.env.TRAINING_TOKEN_SECRET || process.env.JWT_SECRET;
  if (!secret || secret.length < 32)
    throw Error('Training access is not configured.');
  return createHmac('sha256', secret)
    .update(`training-invite:v1:${value}`)
    .digest('base64url');
}
export function inviteCookie(code: string, now = Date.now()) {
  const value = `${code}.${now + 30 * 86400000}`;
  return `${value}.${sign(value)}`;
}
export function inviteFromCookie(cookie = '', now = Date.now()) {
  if (!/^[a-f0-9]{24}\.\d{13}\.[\w-]{43}$/.test(cookie)) return null;
  const [code, expires, signature] = cookie.split('.');
  const expected = sign(`${code}.${expires}`);
  return Number(expires) > now &&
    timingSafeEqual(Buffer.from(signature), Buffer.from(expected))
    ? code
    : null;
}
