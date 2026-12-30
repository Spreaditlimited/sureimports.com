'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useOptionalConsent } from '@/lib/marketing/useOptionalConsent';
import { captureTrainingSource } from '@/lib/training/acquisition';
import Link from 'next/link';
import { ArrowRight, CalendarDays, Clock3, Video } from 'lucide-react';
import { Button } from '@/components/ui/button';
import RegistrationConfirmation from './RegistrationConfirmation';
import { executePublicCaptcha } from '@/lib/security/useRecaptchaV3';
import {
  buildFacebookLeadMeta,
  trackBrowserLeadEvent,
} from '@/lib/marketing/facebookLeadMeta';
import styles from './register.module.css';

export default function RegistrationForm({
  date,
  sessionIso,
  open,
  initial,
  preview,
}: {
  date: string;
  sessionIso: string;
  open: boolean;
  initial?: { name: string; email: string; whatsapp: string };
  preview: boolean;
}) {
  const [inviteUrl, setInviteUrl] = useState<string>();
  const optionalConsent = useOptionalConsent();
  useEffect(() => {
    captureTrainingSource();
  }, [optionalConsent]);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [complete, setComplete] = useState(false);
  const [confirmationOpen, setConfirmationOpen] = useState(false);
  const [confirmationEmail, setConfirmationEmail] = useState('');
  const submissionInFlight = useRef(false);
  const submitButton = useRef<HTMLButtonElement>(null);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!open || complete) return;
    if (submissionInFlight.current) return;
    submissionInFlight.current = true;
    setSubmitting(true);
    setNotice('');
    setError('');
    const data = new FormData(event.currentTarget);
    try {
      const facebookAttribution = buildFacebookLeadMeta();
      const recaptchaToken = await executePublicCaptcha(
        'training_registration',
      );
      const response = await fetch('/api/training/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          recaptchaToken,
          facebookAttribution,
          registrationSource: captureTrainingSource(),
          name: data.get('name'),
          email: data.get('email'),
          whatsapp: data.get('whatsapp'),
          reminders: data.get('reminders') === 'on',
        }),
        signal: AbortSignal.timeout(20000),
      });
      const result = await response.json();
      if (response.ok && result.ok) {
        setNotice(result.message);
        setInviteUrl(result.inviteUrl);
        setComplete(true);
        setConfirmationEmail(String(data.get('email') || '').trim());
        setConfirmationOpen(true);
        if (typeof result.leadEventId === 'string') {
          try {
            trackBrowserLeadEvent({
              eventId: result.leadEventId,
              contentName: 'Free Saturday import training',
              contentCategory: 'training',
            });
          } catch {
            // A blocked analytics script must not hide registration success.
          }
        }
      } else {
        setError(
          result.error ||
            'Security verification could not be completed. Please try again.',
        );
      }
    } catch {
      setError(
        'Security verification could not be completed. Check your connection and try again.',
      );
    } finally {
      submissionInFlight.current = false;
      setSubmitting(false);
    }
  }
  return (
    <section className={styles.formCard} aria-labelledby="registration-title">
      <div className={styles.session}>
        <span className={styles.sessionLabel}>Your free Saturday class</span>
        <div className={styles.sessionDate}>
          <CalendarDays size={22} />
          <time dateTime={sessionIso}>{date}</time>
        </div>
        <div className={styles.sessionMeta}>
          <span>
            <Clock3 size={15} /> 7–8pm WAT
          </span>
          <span>
            <Video size={16} /> Zoom
          </span>
          <strong>Free</strong>
        </div>
      </div>
      <div className={styles.formBody}>
        <h2 id="registration-title">Save your free place.</h2>
        <p className={styles.formIntro}>
          We’ll email your joining details and reminders.
        </p>
        {!open && (
          <div className={styles.previewNote}>
            Registration opens soon. Please check back shortly.
          </div>
        )}
        {open && preview && (
          <div className={styles.previewNote}>
            Local preview: registrations are saved locally. Emails are held for
            review.
          </div>
        )}
        <form onSubmit={submit} aria-busy={submitting}>
          <div className={styles.field}>
            <label htmlFor="training-name">Full name</label>
            <input
              id="training-name"
              name="name"
              autoComplete="name"
              defaultValue={initial?.name}
              required
              maxLength={80}
              placeholder="Your full name"
            />
          </div>
          <div className={styles.field}>
            <label htmlFor="training-email">Email address</label>
            <input
              id="training-email"
              name="email"
              type="email"
              autoComplete="email"
              defaultValue={initial?.email}
              required
              maxLength={254}
              placeholder="you@example.com"
            />
          </div>
          <div className={styles.field}>
            <label htmlFor="training-whatsapp">WhatsApp number</label>
            <input
              id="training-whatsapp"
              name="whatsapp"
              type="tel"
              autoComplete="tel"
              inputMode="tel"
              defaultValue={initial?.whatsapp}
              required
              maxLength={64}
              placeholder="+234 800 000 0000"
            />
            <p>
              Include your country code, for example +234. We may also send
              class reminders here.
            </p>
          </div>
          <label className={styles.consent}>
            <input type="checkbox" required name="reminders" />
            <span>
              I agree to receive the joining details and reminders for this
              training by email and WhatsApp.
            </span>
          </label>
          <Button
            ref={submitButton}
            type={complete ? 'button' : 'submit'}
            className={styles.submit}
            disabled={submitting || !open}
            onClick={complete ? () => setConfirmationOpen(true) : undefined}
          >
            {submitting
              ? 'Reserving your place…'
              : complete
                ? 'View confirmation'
                : 'Reserve my free place'}{' '}
            <ArrowRight size={18} />
          </Button>
          {error && (
            <p className={styles.error} role="alert">
              {error}
            </p>
          )}
          {notice && (
            <p className={styles.notice} role="status">
              {notice}
            </p>
          )}
          <p className={styles.legal}>
            Protected by reCAPTCHA. Google’s{' '}
            <a
              href="https://policies.google.com/privacy"
              target="_blank"
              rel="noopener noreferrer"
            >
              Privacy Policy
            </a>{' '}
            and{' '}
            <a
              href="https://policies.google.com/terms"
              target="_blank"
              rel="noopener noreferrer"
            >
              Terms of Service
            </a>{' '}
            apply.
          </p>
          <p className={styles.legal}>
            <button
              type="button"
              className="underline underline-offset-2"
              onClick={() => window.dispatchEvent(new Event('si:open-consent'))}
            >
              Cookie preferences
            </button>
          </p>
          <p className={styles.legal}>
            New to Sure Imports? We’ll create your account and email a secure
            setup link. By registering, you agree to our{' '}
            <Link href="/terms-and-conditions">terms</Link> and{' '}
            <Link href="/privacy-policy">privacy policy</Link>.
          </p>
        </form>
      </div>
      <RegistrationConfirmation
        inviteUrl={inviteUrl}
        open={confirmationOpen}
        onOpenChange={setConfirmationOpen}
        email={confirmationEmail}
        preview={preview}
        onCloseFocus={() => submitButton.current?.focus()}
      />
    </section>
  );
}
