import mailTemplate from '@/lib/email/temp/mailTemplate2';
import {
  calendarInvite,
  escapeHtml,
  sessionLabel,
  SETUP_KEY,
  type NoticeKind,
} from './policy';
import { publicUrl, trainingToken } from './tokens';
import type { Registration } from './store';

export function trainingEmail(
  registration: Registration,
  kind: NoticeKind,
  user?: {
    loginKey: string | null;
    cidStatus: string | null;
    loginStamp: string | null;
  } | null,
) {
  const token = trainingToken(registration.id);
  const manageUrl = publicUrl(
    `/register/booking?token=${encodeURIComponent(token)}`,
  );
  const startsAt = new Date(registration.startsAt);
  const date = sessionLabel(startsAt);
  const cancelled = kind === 'CANCELLED';
  const subjects: Record<NoticeKind, string> = {
    CONFIRMATION: `Your free Sure Imports training: ${date}`,
    DAY_BEFORE: 'Tomorrow at 7pm WAT: your China import training',
    ONE_HOUR: 'Your China import training starts in one hour',
    FIFTEEN_MINUTES: 'We start in 15 minutes: join your Sure Imports training',
    CANCELLED: 'Your Sure Imports training session has been cancelled',
  };
  let setup = '';
  if (
    kind === 'CONFIRMATION' &&
    registration.setupAccount &&
    user?.loginKey === SETUP_KEY
  ) {
    const valid =
      user.cidStatus &&
      user.loginStamp &&
      new Date(user.loginStamp).getTime() > Date.now();
    const link = valid
      ? publicUrl(
          `/auth/password-reset-link?pidUser=${encodeURIComponent(registration.pidUser)}&resetCode=${encodeURIComponent(user.cidStatus!)}`,
        )
      : publicUrl('/auth/forgot-password');
    setup = `<h3>Your Sure Imports account</h3><p>We created an account for you. ${valid ? 'Choose a password using the secure link below. It expires 48 hours after registration and can be used once.' : 'Your original setup link has expired. Use Forgot password to request a fresh secure link.'} You can attend the class without setting a password first.</p><p><a href="${escapeHtml(link)}">${valid ? 'Set up my account' : 'Request a new setup link'}</a></p>`;
  }
  const body = cancelled
    ? `<p>Hello ${escapeHtml(registration.fullName)},</p><p>We’re sorry, the training scheduled for <strong>${escapeHtml(date)}, 7–8pm WAT</strong> has been cancelled. Your reminders have stopped. We have not moved you to another date automatically.</p><p>Please <a href="${publicUrl('/contact-us#contact-options')}">contact our team</a> if you need help.</p>`
    : `<p>Hello ${escapeHtml(registration.fullName)},</p><p>${kind === 'CONFIRMATION' ? 'Your place is reserved for our free live training on buying and shipping from China.' : 'A reminder about your free live training with Sure Imports.'}</p><p><strong>${escapeHtml(date)}<br>7–8pm WAT (Nigeria time)<br>Live on Zoom · 60 minutes</strong></p><p>We’ll cover turning a Chinese website product link into an order, understanding purchasing and shipping costs, and getting your goods to Nigeria by air or sea. Bring your questions and a product you have in mind.</p><p>Use the button below to view your joining details. Please join a few minutes before 7pm.</p>${setup}`;
  const html = mailTemplate({
    zTitle: subjects[kind],
    zBodyTitle: cancelled
      ? 'An update to your training'
      : kind === 'CONFIRMATION'
        ? 'You’re on the list for Saturday.'
        : 'See you at the training.',
    zBody1: body,
    zBody2: cancelled
      ? ''
      : `<p>This registration is for one session. <a href="${escapeHtml(manageUrl)}">Manage your training reminders</a>. This does not change your marketing preferences.</p>`,
    zButtonTitle: cancelled ? 'Contact our team' : 'View my joining details',
    zButtonLink: cancelled
      ? publicUrl('/contact-us#contact-options')
      : manageUrl,
  }) as string;
  return {
    to: registration.email,
    subject: subjects[kind],
    html,
    calendar: cancelled
      ? null
      : calendarInvite(registration.id, startsAt, manageUrl),
  };
}
