import { createHmac, timingSafeEqual } from 'node:crypto';

function signature(id: string) {
  const secret = process.env.TRAINING_TOKEN_SECRET || process.env.JWT_SECRET;
  if (!secret || secret.length < 32)
    throw Error('Training access is not configured.');
  return createHmac('sha256', secret)
    .update(`training:v1:${id}`)
    .digest('base64url');
}
export function trainingToken(id: string) {
  return `${id}.${signature(id)}`;
}
export function registrationId(token: string) {
  if (!/^[a-f0-9-]{36}\.[A-Za-z0-9_-]{43}$/.test(token)) return null;
  const [id, supplied] = token.split('.');
  const expected = signature(id);
  return timingSafeEqual(Buffer.from(supplied), Buffer.from(expected))
    ? id
    : null;
}
export function publicUrl(path: string) {
  const base =
    process.env.NEXT_PUBLIC_SITE_URL ||
    process.env.ROOT_URL ||
    'https://www.sureimports.com';
  return new URL(path, base).toString();
}

// A separate capability appears only in email, never in the signed-in dashboard.
export function trainingEmailProof(id: string) {
  return signature(`email-confirmation:${id}`);
}
export function validTrainingEmailProof(id: string, value: string) {
  if (!/^[\w-]{43}$/.test(value)) return false;
  return timingSafeEqual(
    Buffer.from(value),
    Buffer.from(trainingEmailProof(id)),
  );
}
