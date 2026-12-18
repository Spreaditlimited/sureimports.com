'use client';
import {
  CommerceCopy,
  CommerceLiteral,
  CommerceLink,
  CommerceImage,
} from '@/components/commerce/CommerceContent';
import { useEffect, useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Plus, Trash2 } from 'lucide-react';
import { useAuth } from '@/app/context/AuthContext';
import { WHOLESALE_CARTON_RESUME_PATH } from '@/lib/auth/loginRedirect';
import type { WholesaleOffer } from '@/lib/shop/wholesale/catalogue';
import { CARTON_SIZE, summarizeCarton } from '@/lib/shop/wholesale/carton';
import {
  clearWholesaleCartonDraft,
  readWholesaleCartonDraft,
  saveWholesaleCartonDraft,
} from '@/lib/shop/wholesale/cartonDraft';
type Row = {
  id: number;
  offerId: string;
  color: string;
  quantity: number;
};
const naira = (amount: number) =>
  new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN',
    maximumFractionDigits: 0,
  }).format(amount);
export default function CartonBuilder({
  offers,
  initialOfferId,
}: {
  offers: WholesaleOffer[];
  initialOfferId?: string;
}) {
  const firstOffer =
    offers.find(
      (offer) =>
        offer.perPhoneNgn !== null && offer.availability !== 'UNAVAILABLE',
    ) ?? offers[0];
  const [rows, setRows] = useState<Row[]>(
    initialOfferId
      ? [{ id: 1, offerId: initialOfferId, color: '', quantity: 1 }]
      : [],
  );
  const nextId = useRef(initialOfferId ? 2 : 1);
  const byId = useMemo(
    () => new Map(offers.map((offer) => [offer.offerId, offer])),
    [offers],
  );
  const { user, checkAuth } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [whatsappNumber, setWhatsappNumber] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [resumeNotice, setResumeNotice] = useState(false);
  const [signInRequired, setSignInRequired] = useState(false);
  const [submitted, setSubmitted] = useState<{
    requestNumber: string;
    accountSetupRequired: boolean;
    emailWarnings?: string[];
  } | null>(null);
  const requestKey = useRef<string | null>(null);
  const summary = summarizeCarton(rows, offers);
  const remaining = CARTON_SIZE - summary.quantity;
  const canSend = summary.valid && summary.quantity === CARTON_SIZE;
  const accountMismatch = Boolean(
    user && email && user.userEmail.toLowerCase() !== email.toLowerCase(),
  );
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get('resumeCarton') !== '1')
      return;
    const draft = readWholesaleCartonDraft();
    if (!draft) {
      setSubmitError(
        'Your saved carton has expired. Please rebuild it to continue.',
      );
      return;
    }
    const restored = draft.rows.map((row, index) => ({
      ...row,
      id: index + 1,
    }));
    const restoredSummary = summarizeCarton(restored, offers);
    if (!restoredSummary.valid || restoredSummary.quantity !== CARTON_SIZE) {
      clearWholesaleCartonDraft();
      setSubmitError(
        'Some phone options have changed. Please rebuild your carton.',
      );
      return;
    }
    setRows(restored);
    nextId.current = restored.length + 1;
    setName(draft.name);
    setEmail(draft.email);
    setWhatsappNumber(draft.whatsappNumber);
    requestKey.current = draft.requestKey;
    setResumeNotice(true);
  }, [offers]);
  useEffect(() => {
    if (!signInRequired) return;
    const refreshAccount = () => {
      void checkAuth().then((valid) => {
        if (valid) {
          setSignInRequired(false);
          setSubmitError('');
          setResumeNotice(true);
        }
      });
    };
    window.addEventListener('focus', refreshAccount);
    return () => window.removeEventListener('focus', refreshAccount);
  }, [signInRequired, checkAuth]);
  function updateRow(id: number, change: Partial<Row>) {
    setRows((current) =>
      current.map((row) =>
        row.id !== id
          ? row
          : {
              ...row,
              ...change,
              color: change.offerId ? '' : (change.color ?? row.color),
            },
      ),
    );
  }
  function addRow() {
    if (!firstOffer || remaining <= 0) return;
    const id = nextId.current++;
    setRows((current) => [
      ...current,
      { id, offerId: firstOffer.offerId, color: '', quantity: 1 },
    ]);
  }
  async function submitRequest(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canSend || submitting) return;
    if (accountMismatch) {
      setSubmitError(
        `This carton was started with ${email}. Sign in using that account to continue.`,
      );
      return;
    }
    setSubmitting(true);
    setSubmitError('');
    try {
      requestKey.current ||= crypto.randomUUID();
      const response = await fetch('/api/shop/wholesale/requests', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          requestKey: requestKey.current,
          name,
          email: user?.userEmail || email,
          whatsappNumber,
          lines: rows.map(({ offerId, color, quantity }) => ({
            offerId,
            color,
            quantity,
          })),
        }),
      });
      const data = await response.json();
      if (response.status === 409 && data.code === 'SIGN_IN_REQUIRED') {
        const saved = saveWholesaleCartonDraft({
          name,
          email: user?.userEmail || email,
          whatsappNumber,
          requestKey: requestKey.current,
          rows: rows.map(({ offerId, color, quantity }) => ({
            offerId,
            color,
            quantity,
          })),
        });
        if (saved) {
          // Reload the auth boundary so the login form and post-login carton use fresh session state.
          // eslint-disable-next-line @next/next/no-location-assign-relative-destination
          window.location.assign(
            `/auth/login?next=${encodeURIComponent(WHOLESALE_CARTON_RESUME_PATH)}`,
          );
          return;
        }
        setSignInRequired(true);
        throw new Error(
          'Your browser could not save this carton for sign-in. Open sign-in in another tab, then return here to send it.',
        );
      }
      if (!response.ok)
        throw new Error(data.message || 'Could not save your request.');
      clearWholesaleCartonDraft();
      setSubmitted(data);
    } catch (error) {
      setSubmitError(
        error instanceof Error ? error.message : 'Could not save your request.',
      );
    } finally {
      setSubmitting(false);
    }
  }
  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(300px,.42fr)] lg:items-start">
      <div className="space-y-4">
        <div className="rounded-[1.5rem] border border-[var(--si-border)] bg-[var(--si-surface)] p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-semibold text-[var(--si-ink)]">
                <CommerceCopy
                  document="ui.app.shop.wholesale.buildcarton.CartonBuilder"
                  field="text_8f8e5038"
                  fallback="Choose your phones"
                />
              </h2>
              <p className="mt-1 text-sm leading-6 text-[var(--si-muted)]">
                <CommerceCopy
                  document="ui.app.shop.wholesale.buildcarton.CartonBuilder"
                  field="text_9047db8b"
                  fallback="Add any listed model, choose a colour and set its quantity. Repeat a model to request more than one colour."
                />
              </p>
            </div>
            <span className="rounded-full border border-[var(--si-border)] bg-[var(--si-canvas)] px-3 py-1.5 text-sm font-semibold text-[var(--si-accent)]">
              <CommerceCopy
                document="ui.app.shop.wholesale.buildcarton.CartonBuilder"
                field="text_155c68ac"
                fallback="{s0} / {s1} phones"
                slots={{
                  s0: summary.quantity,
                  s1: CARTON_SIZE,
                }}
              />
            </span>
          </div>
        </div>

        {rows.map((row, index) => {
          const offer = byId.get(row.offerId)!;
          const priced = offer.perPhoneNgn !== null;
          return (
            <div
              key={row.id}
              className="rounded-[1.5rem] border border-[var(--si-border)] bg-[var(--si-surface)] p-5 sm:p-6"
            >
              <div className="flex items-start gap-4">
                {offer.image && (
                  <div className="relative h-16 w-16 shrink-0 rounded-xl bg-[var(--si-inset)]">
                    <Image
                      src={offer.image}
                      alt=""
                      fill
                      sizes="64px"
                      className="object-contain p-1"
                    />
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold uppercase tracking-wider text-[var(--si-accent)]">
                    <CommerceCopy
                      document="ui.app.shop.wholesale.buildcarton.CartonBuilder"
                      field="text_13cee5ac"
                      fallback="Phone {s0}"
                      slots={{
                        s0: index + 1,
                      }}
                    />
                  </p>
                  <h3 className="mt-1 font-semibold text-[var(--si-ink)]">
                    {offer.model}
                  </h3>
                  <p className="text-xs text-[var(--si-muted)]">
                    <CommerceCopy
                      document="ui.app.shop.wholesale.buildcarton.CartonBuilder"
                      field="text_ab8998d7"
                      fallback="{s0} · {s1}"
                      slots={{
                        s0: offer.ramStorage,
                        s1: offer.offerId,
                      }}
                    />
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setRows((current) =>
                      current.filter((item) => item.id !== row.id),
                    )
                  }
                  aria-label={`Remove ${offer.model} row ${index + 1}`}
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[var(--si-border)] text-[var(--si-muted)] hover:text-[var(--si-ink)]"
                >
                  <Trash2 size={17} aria-hidden="true" />
                </button>
              </div>
              <div className="mt-5 grid gap-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,.7fr)_110px]">
                <label className="text-xs font-semibold text-[var(--si-muted)]">
                  <CommerceCopy
                    document="ui.app.shop.wholesale.buildcarton.CartonBuilder"
                    field="text_7001bef3"
                    fallback="Model and memory{s0}"
                    slots={{
                      s0: (
                        <select
                          value={row.offerId}
                          onChange={(event) =>
                            updateRow(row.id, { offerId: event.target.value })
                          }
                          className="mt-1.5 w-full rounded-xl border border-[var(--si-border)] bg-[var(--si-surface)] px-3 py-3 text-sm text-[var(--si-ink)]"
                        >
                          {offers.map((option) => (
                            <option key={option.offerId} value={option.offerId}>
                              <CommerceCopy
                                document="ui.app.shop.wholesale.buildcarton.CartonBuilder"
                                field="text_5ebdfd5b"
                                fallback="{s0} · {s1} · {s2}{s3}"
                                slots={{
                                  s0: option.model,
                                  s1: option.ramStorage,
                                  s2:
                                    option.perPhoneNgn !== null
                                      ? naira(option.perPhoneNgn)
                                      : 'Quote needed',
                                  s3:
                                    option.availability === 'UNAVAILABLE'
                                      ? ' · unavailable now'
                                      : '',
                                }}
                              />
                            </option>
                          ))}
                        </select>
                      ),
                    }}
                  />
                </label>
                <label className="text-xs font-semibold text-[var(--si-muted)]">
                  <CommerceCopy
                    document="ui.app.shop.wholesale.buildcarton.CartonBuilder"
                    field="text_45cc988c"
                    fallback="Colour{s0}"
                    slots={{
                      s0: (
                        <select
                          value={row.color}
                          onChange={(event) =>
                            updateRow(row.id, { color: event.target.value })
                          }
                          className="mt-1.5 w-full rounded-xl border border-[var(--si-border)] bg-[var(--si-surface)] px-3 py-3 text-sm text-[var(--si-ink)]"
                        >
                          <option value="">
                            <CommerceCopy
                              document="ui.app.shop.wholesale.buildcarton.CartonBuilder"
                              field="text_1ea080b6"
                              fallback="Any available colour"
                            />
                          </option>
                          {offer.colors.map((color) => (
                            <option key={color} value={color}>
                              {
                                <CommerceLiteral
                                  document="ui.app.shop.wholesale.buildcarton.CartonBuilder"
                                  value={color}
                                />
                              }
                            </option>
                          ))}
                        </select>
                      ),
                    }}
                  />
                </label>
                <label className="text-xs font-semibold text-[var(--si-muted)]">
                  <CommerceCopy
                    document="ui.app.shop.wholesale.buildcarton.CartonBuilder"
                    field="text_59376e15"
                    fallback="Quantity{s0}"
                    slots={{
                      s0: (
                        <input
                          type="number"
                          min="1"
                          max={CARTON_SIZE}
                          step="1"
                          inputMode="numeric"
                          value={row.quantity}
                          onChange={(event) =>
                            updateRow(row.id, {
                              quantity: Number(event.target.value),
                            })
                          }
                          className="mt-1.5 w-full rounded-xl border border-[var(--si-border)] bg-[var(--si-surface)] px-3 py-3 text-sm text-[var(--si-ink)]"
                        />
                      ),
                    }}
                  />
                </label>
              </div>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--si-border)] pt-4 text-sm">
                <span className="text-[var(--si-muted)]">
                  {priced
                    ? `${naira(offer.perPhoneNgn!)} per phone · indicative`
                    : offer.availability === 'UNAVAILABLE'
                      ? 'Currently unavailable · ask us about alternatives'
                      : 'Price confirmed on enquiry'}
                </span>
                <strong className="text-[var(--si-ink)]">
                  {priced && Number.isInteger(row.quantity) && row.quantity > 0
                    ? naira(offer.perPhoneNgn! * row.quantity)
                    : 'Quote needed'}
                </strong>
              </div>
            </div>
          );
        })}

        <button
          type="button"
          onClick={addRow}
          disabled={!firstOffer || remaining <= 0}
          className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-[var(--si-border)] bg-[var(--si-surface)] px-5 text-sm font-bold text-[var(--si-accent)] hover:border-[var(--si-primary)] hover:bg-[var(--si-soft)] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <CommerceCopy
            document="ui.app.shop.wholesale.buildcarton.CartonBuilder"
            field="text_ba088d38"
            fallback="{s0} Add another phone"
            slots={{
              s0: <Plus size={18} aria-hidden="true" />,
            }}
          />
        </button>
        {!rows.length && (
          <p className="text-sm text-[var(--si-muted)]">
            <CommerceCopy
              document="ui.app.shop.wholesale.buildcarton.CartonBuilder"
              field="text_ef2ccb29"
              fallback="Start by adding a phone. Your carton needs exactly 20 phones in total."
            />
          </p>
        )}
        <p className="text-xs leading-5 text-[var(--si-muted)]">
          <CommerceCopy
            document="ui.app.shop.wholesale.buildcarton.CartonBuilder"
            field="text_e9dbd27b"
            fallback="Colours shown are supplier options, not live stock. We confirm the exact mix before accepting payment."
          />
        </p>
      </div>

      <aside
        className="rounded-[1.5rem] border border-[var(--si-border)] bg-[var(--si-surface)] p-5 shadow-[var(--si-shadow)] sm:p-6 lg:sticky lg:top-24"
        aria-live="polite"
      >
        <p className="text-xs font-bold uppercase tracking-[.18em] text-[var(--si-accent)]">
          <CommerceCopy
            document="ui.app.shop.wholesale.buildcarton.CartonBuilder"
            field="text_7aed07c5"
            fallback="Your carton"
          />
        </p>
        <h2 className="mt-2 text-2xl font-semibold text-[var(--si-ink)]">
          <CommerceCopy
            document="ui.app.shop.wholesale.buildcarton.CartonBuilder"
            field="text_848d7a63"
            fallback="Order summary"
          />
        </h2>
        <div className="mt-5 flex justify-between border-b border-[var(--si-border)] pb-4 text-sm">
          <span className="text-[var(--si-muted)]">
            <CommerceCopy
              document="ui.app.shop.wholesale.buildcarton.CartonBuilder"
              field="text_af4a91d5"
              fallback="Phones selected"
            />
          </span>
          <strong className="text-[var(--si-ink)]">
            <CommerceCopy
              document="ui.app.shop.wholesale.buildcarton.CartonBuilder"
              field="text_c32fda53"
              fallback="{s0} of {s1}"
              slots={{
                s0: summary.quantity,
                s1: CARTON_SIZE,
              }}
            />
          </strong>
        </div>
        {!summary.valid && (
          <p
            role="alert"
            className="mt-4 text-sm font-semibold text-rose-700 dark:text-rose-300"
          >
            <CommerceCopy
              document="ui.app.shop.wholesale.buildcarton.CartonBuilder"
              field="text_a44d25a9"
              fallback="Check each quantity and keep the carton at 20 phones."
            />
          </p>
        )}
        {summary.valid && remaining > 0 && (
          <p className="mt-4 text-sm text-[var(--si-muted)]">
            <CommerceCopy
              document="ui.app.shop.wholesale.buildcarton.CartonBuilder"
              field="text_5ebc386e"
              fallback="Add {s0} more {s1} to complete your carton."
              slots={{
                s0: remaining,
                s1: remaining === 1 ? 'phone' : 'phones',
              }}
            />
          </p>
        )}
        <div className="mt-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-[var(--si-muted)]">
            {summary.totalNgn !== null
              ? 'Indicative phone total'
              : 'Priced phones subtotal'}
          </p>
          <p className="mt-1 text-3xl font-bold tracking-tight text-[var(--si-ink)]">
            {naira(summary.knownSubtotalNgn)}
          </p>
        </div>
        {summary.needsQuote && (
          <p className="mt-3 text-sm leading-6 text-[var(--si-muted)]">
            <CommerceCopy
              document="ui.app.shop.wholesale.buildcarton.CartonBuilder"
              field="text_699efd52"
              fallback="At least one selected offer needs a price or stock check, so the complete phone total is available by quote."
            />
          </p>
        )}
        <p className="mt-4 text-sm leading-6 text-[var(--si-muted)]">
          <CommerceCopy
            document="ui.app.shop.wholesale.buildcarton.CartonBuilder"
            field="text_e5690a7c"
            fallback="Delivery to your address is confirmed separately. The final payable amount follows our supplier stock check and itemised quote."
          />
        </p>
        {submitted ? (
          <div className="mt-6 rounded-xl border border-emerald-300 bg-emerald-50 p-4 text-sm text-emerald-950 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-100">
            <strong>
              <CommerceCopy
                document="ui.app.shop.wholesale.buildcarton.CartonBuilder"
                field="text_22ba2fa8"
                fallback="Request {s0} received."
                slots={{
                  s0: submitted.requestNumber,
                }}
              />
            </strong>
            <p className="mt-2">
              <CommerceCopy
                document="ui.app.shop.wholesale.buildcarton.CartonBuilder"
                field="text_1540aa1a"
                fallback="We will review your carton and email you when the quote is ready. No payment is due yet."
              />
            </p>
            {submitted.accountSetupRequired && (
              <p className="mt-2">
                <CommerceCopy
                  document="ui.app.shop.wholesale.buildcarton.CartonBuilder"
                  field="text_48740c0e"
                  fallback="Check your email for the link to set up your account."
                />
              </p>
            )}
            {submitted.emailWarnings?.length ? (
              <p className="mt-2">
                <CommerceCopy
                  document="ui.app.shop.wholesale.buildcarton.CartonBuilder"
                  field="text_de94bff3"
                  fallback="One or more emails are delayed. Save this request number and contact Support if the account link does not arrive."
                />
              </p>
            ) : null}
          </div>
        ) : (
          <form onSubmit={submitRequest} className="mt-6 space-y-3">
            {resumeNotice && (
              <p
                role="status"
                className="rounded-xl border border-indigo-200 bg-indigo-50 p-3 text-sm text-indigo-950 dark:border-indigo-900 dark:bg-indigo-950 dark:text-indigo-100"
              >
                <CommerceCopy
                  document="ui.app.shop.wholesale.buildcarton.CartonBuilder"
                  field="text_542c471c"
                  fallback="Your carton was restored. Review it, then send it for review."
                />
              </p>
            )}
            <label className="block text-sm font-semibold text-[var(--si-ink)]">
              <CommerceCopy
                document="ui.app.shop.wholesale.buildcarton.CartonBuilder"
                field="text_9612ec5e"
                fallback="Full name{s0}"
                slots={{
                  s0: (
                    <input
                      required
                      minLength={2}
                      maxLength={191}
                      value={name}
                      onChange={(event) => setName(event.target.value)}
                      placeholder={
                        user
                          ? `${user.userFirstname || ''} ${user.userLastname || ''}`.trim()
                          : ''
                      }
                      className="mt-1.5 w-full rounded-xl border border-[var(--si-border)] bg-[var(--si-surface)] px-4 py-3 text-[var(--si-ink)]"
                    />
                  ),
                }}
              />
            </label>
            {!user && (
              <label className="block text-sm font-semibold text-[var(--si-ink)]">
                <CommerceCopy
                  document="ui.app.shop.wholesale.buildcarton.CartonBuilder"
                  field="text_62222d76"
                  fallback="Email{s0}"
                  slots={{
                    s0: (
                      <input
                        required
                        type="email"
                        value={email}
                        onChange={(event) => setEmail(event.target.value)}
                        className="mt-1.5 w-full rounded-xl border border-[var(--si-border)] bg-[var(--si-surface)] px-4 py-3 text-[var(--si-ink)]"
                      />
                    ),
                  }}
                />
              </label>
            )}
            {user && (
              <p className="text-xs text-[var(--si-muted)]">
                <CommerceCopy
                  document="ui.app.shop.wholesale.buildcarton.CartonBuilder"
                  field="text_38aac4a8"
                  fallback="We will email {s0} about this request."
                  slots={{
                    s0: user.userEmail,
                  }}
                />
              </p>
            )}
            <label className="block text-sm font-semibold text-[var(--si-ink)]">
              <CommerceCopy
                document="ui.app.shop.wholesale.buildcarton.CartonBuilder"
                field="text_ae73be3d"
                fallback="WhatsApp number{s0}"
                slots={{
                  s0: (
                    <input
                      required
                      type="tel"
                      minLength={10}
                      maxLength={24}
                      value={whatsappNumber}
                      onChange={(event) =>
                        setWhatsappNumber(event.target.value)
                      }
                      placeholder="For stock and delivery follow-up"
                      className="mt-1.5 w-full rounded-xl border border-[var(--si-border)] bg-[var(--si-surface)] px-4 py-3 text-[var(--si-ink)]"
                    />
                  ),
                }}
              />
            </label>
            {accountMismatch && (
              <p
                role="alert"
                className="text-sm text-rose-700 dark:text-rose-300"
              >
                <CommerceCopy
                  document="ui.app.shop.wholesale.buildcarton.CartonBuilder"
                  field="text_78e9573b"
                  fallback="This carton was started with {s0}. You are signed in as {s1}."
                  slots={{
                    s0: email,
                    s1: user?.userEmail,
                  }}
                />
              </p>
            )}
            {submitError && (
              <p
                role="alert"
                className="text-sm text-rose-700 dark:text-rose-300"
              >
                {
                  <CommerceLiteral
                    document="ui.app.shop.wholesale.buildcarton.CartonBuilder"
                    value={submitError}
                  />
                }
              </p>
            )}
            {signInRequired && (
              <CommerceLink
                href="/auth/login"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center text-sm font-semibold text-[var(--si-accent)] underline"
                document="ui.app.shop.wholesale.buildcarton.CartonBuilder"
              >
                <CommerceCopy
                  document="ui.app.shop.wholesale.buildcarton.CartonBuilder"
                  field="text_eed65a95"
                  fallback="Open sign-in in another tab"
                />
              </CommerceLink>
            )}
            <button
              type="submit"
              disabled={!canSend || submitting || accountMismatch}
              className="inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-[var(--si-primary)] px-5 py-3 text-sm font-bold text-[var(--si-on-primary)] transition hover:brightness-95 disabled:opacity-50"
            >
              {submitting
                ? 'Saving request…'
                : canSend
                  ? 'Send for review'
                  : 'Complete 20 phones'}
            </button>
            <p className="text-xs leading-5 text-[var(--si-muted)]">
              <CommerceCopy
                document="ui.app.shop.wholesale.buildcarton.CartonBuilder"
                field="text_89e55c08"
                fallback="Submitting this carton does not reserve stock or create a payment obligation."
              />
            </p>
          </form>
        )}
        <CommerceLink
          href="/shop/wholesale"
          className="mt-4 inline-block text-sm font-semibold text-[var(--si-accent)] underline underline-offset-4"
          document="ui.app.shop.wholesale.buildcarton.CartonBuilder"
        >
          <CommerceCopy
            document="ui.app.shop.wholesale.buildcarton.CartonBuilder"
            field="text_368a275e"
            fallback="Back to wholesale offers"
          />
        </CommerceLink>
      </aside>
    </div>
  );
}
