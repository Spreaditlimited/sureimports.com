import mailTemplate from '@/lib/email/temp/mailTemplate2';
import {
  calendarInvite,
  escapeHtml,
  sessionLabel,
  SETUP_KEY,
  type NoticeKind,
} from './policy';
import { publicUrl, trainingEmailProof, trainingToken } from './tokens';
import type { Registration } from './store';
import { trainingBroadcastUrl } from './broadcast';

export function trainingEmail(
  registration: Registration,
  kind: NoticeKind,
  user?: {
    loginKey: string | null;
    cidStatus: string | null;
    loginStamp: string | null;
  } | null,
  invitationUrl?: string,
) {
  const token = trainingToken(registration.id);
  const manageUrl = publicUrl(
    `/register/booking?token=${encodeURIComponent(token)}`,
  );
  const emailUrl = `${manageUrl}&emailProof=${trainingEmailProof(registration.id)}`;
  const startsAt = new Date(registration.startsAt);
  const date = sessionLabel(startsAt);
  const cancelled = kind === 'CANCELLED';
  const broadcastUrl =
    !cancelled &&
    registration.status === 'REGISTERED' &&
    registration.sessionStatus === 'OPEN'
      ? trainingBroadcastUrl(startsAt)
      : null;
  const overflow = broadcastUrl
    ? `<h3>If Zoom is full</h3><p>Watch the same class on YouTube and ask questions in the live chat. There is a short broadcast delay. The stream starts when the host goes live.</p><p><a href="${escapeHtml(broadcastUrl)}">Watch the training on YouTube</a></p>`
    : '';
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
    const valid = Boolean(user.cidStatus);
    const link = valid
      ? publicUrl(
          `/auth/password-reset-link?pidUser=${encodeURIComponent(registration.pidUser)}&resetCode=${encodeURIComponent(user.cidStatus!)}`,
        )
      : publicUrl('/auth/forgot-password');
    setup = `<h3>Your Sure Imports account</h3><p>${registration.bookingKey ? 'Your existing Sure Imports account is ready to set up.' : 'We created an account for you.'} ${valid ? 'Choose a password using the secure link below. It stays active until you use it and can be used only once.' : 'Use Forgot password to request a fresh secure link.'} You can attend the class without setting a password first.</p><p><a href="${escapeHtml(link)}">${valid ? 'Set up my account' : 'Request a new setup link'}</a></p>`;
  }
  const body = cancelled
    ? `<p>Hello ${escapeHtml(registration.fullName)},</p><p>We’re sorry, the training scheduled for <strong>${escapeHtml(date)}, 7–8pm WAT</strong> has been cancelled. Your reminders have stopped. We have not moved you to another date automatically.</p><p>Please <a href="${publicUrl('/contact-us#contact-options')}">contact our team</a> if you need help.</p>`
    : `<p>Hello ${escapeHtml(registration.fullName)},</p><p>${kind === 'CONFIRMATION' ? (registration.bookingKey ? 'Your place is reserved for another Saturday. Your existing account, invitations and rewards stay with you.' : 'Your place is reserved for our free live training on buying and shipping from China.') : 'A reminder about your free live training with Sure Imports.'}</p><p><strong>${escapeHtml(date)}<br>7–8pm WAT (Nigeria time)<br>Live on Zoom · 60 minutes</strong></p><p>We’ll cover turning a Chinese website product link into an order, understanding purchasing and shipping costs, and getting your goods to Nigeria by air or sea. Bring your questions and a product you have in mind.</p><p>Use the button below to view your joining details and confirm your email. Confirming also gives credit to the person who invited you, if applicable. Please join a few minutes before 7pm.</p>${setup}`;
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
      : `${overflow}<p>This registration is for one session. <a href="${escapeHtml(manageUrl)}">Manage your training reminders</a>. This does not change your marketing preferences.</p>${invitationUrl ? `<h3>Bring someone along</h3><p>Copy and send your personal invitation link:<br><a href="${escapeHtml(invitationUrl)}">${escapeHtml(invitationUrl)}</a></p><p>Welcome 10 people who confirm their email and get 25% off our purchasing fee on your first Buy from Chinese Websites order: 7.5% instead of 10%. Purchasing fee only. See your invitations, badges and terms in <a href="${publicUrl('/dashboard/training')}">My training</a>.</p>` : ''}`,

    zButtonTitle: cancelled ? 'Contact our team' : 'View my joining details',
    zButtonLink: cancelled
      ? publicUrl('/contact-us#contact-options')
      : emailUrl,
  }) as string;
  return {
    to: registration.email,
    subject: subjects[kind],
    html,
    calendar: cancelled
      ? null
      : calendarInvite(
          registration.bookingKey
            ? `${registration.id}-${registration.bookingKey}`
            : registration.id,
          startsAt,
          manageUrl,
        ),
  };
}
