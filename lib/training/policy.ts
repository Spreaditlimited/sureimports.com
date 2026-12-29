export const PROGRAMME = 'china-import-training';
export const CAPTCHA_ACTION = 'training_registration';
export const TIMEZONE = 'Africa/Lagos';
export const DURATION = 60;
export const SETUP_KEY = 'training_account_setup';
export type NoticeKind =
  | 'CONFIRMATION'
  | 'DAY_BEFORE'
  | 'ONE_HOUR'
  | 'FIFTEEN_MINUTES'
  | 'CANCELLED';

export function nextSaturday(now = new Date()) {
  const lagos = new Date(now.getTime() + 3600000);
  const start = new Date(
    Date.UTC(
      lagos.getUTCFullYear(),
      lagos.getUTCMonth(),
      lagos.getUTCDate() + ((6 - lagos.getUTCDay() + 7) % 7),
      18,
    ),
  );
  if (start <= now) start.setUTCDate(start.getUTCDate() + 7);
  return start;
}
export function sessionLabel(start: Date) {
  return new Intl.DateTimeFormat('en-GB', {
    timeZone: TIMEZONE,
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(start);
}
export function reminderSchedule(start: Date, now = new Date()) {
  const slots: Array<[NoticeKind, number]> = [
    ['DAY_BEFORE', 1440],
    ['ONE_HOUR', 60],
    ['FIFTEEN_MINUTES', 15],
  ];
  return slots
    .map(([kind, minutes]) => ({
      kind,
      dueAt: new Date(start.getTime() - minutes * 60000),
    }))
    .filter((row) => row.dueAt > now);
}
export function normalizeTrainingPhone(value: unknown) {
  const raw = typeof value === 'string' ? value.trim() : '';
  const message =
    'Enter your WhatsApp number with its country code, for example +234 806 123 4567.';
  if (!raw || raw.length > 64 || !/^[+\d\s().\-\u2010-\u2015]+$/.test(raw))
    throw Error(message);
  // A parenthesised zero after a country code denotes an optional domestic prefix.
  let phone = raw
    .replace(/^(\+?\d{1,3}|00\d{1,3})[\s.\-]*\(0\)/, '$1')
    .replace(/[\s().\-\u2010-\u2015]/g, '');
  if (phone.startsWith('00')) phone = `+${phone.slice(2)}`;
  else if (!phone.startsWith('+')) phone = `+${phone}`;
  // Nigerian numbers commonly retain the local 0 when the +234 is added.
  phone = phone.replace(/^\+2340(\d{10})$/, '+234$1');
  if (!/^\+[1-9]\d{7,14}$/.test(phone)) throw Error(message);
  return phone;
}
export function registrationInput(body: Record<string, unknown>) {
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const email =
    typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  if (
    !name ||
    name.length > 80 ||
    /[<>\r\n\x00-\x1f]|https?:|www\./i.test(name)
  )
    throw Error('Enter your full name, using no more than 80 characters.');
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    throw Error('Enter a valid email address.');
  const whatsapp = normalizeTrainingPhone(body.whatsapp);
  if (body.reminders !== true)
    throw Error('Please agree to receive your training details and reminders.');
  return { name, email, whatsapp };
}
export function escapeHtml(value: string) {
  return value.replace(
    /[&<>"']/g,
    (c) =>
      ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[
        c
      ]!,
  );
}
export function calendarInvite(id: string, start: Date, location: string) {
  const stamp = (d: Date) =>
    d
      .toISOString()
      .replace(/[-:]/g, '')
      .replace(/\.\d{3}/, '');
  const text = (s: string) =>
    s.replace(/\\/g, '\\\\').replace(/\r?\n/g, '\\n').replace(/[,;]/g, '\\$&');
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Sure Imports//Live Training//EN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:training-${id}@sureimports.com`,
    `DTSTAMP:${stamp(new Date())}`,
    `DTSTART:${stamp(start)}`,
    `DTEND:${stamp(new Date(start.getTime() + DURATION * 60000))}`,
    'SUMMARY:Free China import training with Sure Imports',
    `LOCATION:${text(location)}`,
    `DESCRIPTION:${text('Live on Zoom, 7–8pm WAT. Open your registration link for joining details.')}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ];
  return lines.join('\r\n') + '\r\n';
}
