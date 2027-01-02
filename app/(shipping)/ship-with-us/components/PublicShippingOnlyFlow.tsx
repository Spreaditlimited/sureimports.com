'use client';
import { useWarehouseConfirmation } from '@/components/warehouse/useWarehouseConfirmation';
import { warehouseConfirmationCopy } from '@/lib/warehouse/confirmation';

import {
  shippingOptionLabel,
  shippingMethodLabel,
} from '@/lib/shippingPresentation';
import { useRef, useEffect, useMemo, useState } from 'react';
import { executePublicCaptcha } from '@/lib/security/useRecaptchaV3';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import {
  Globe,
  Loader2,
  Ship,
  User,
  FileText,
  Weight,
  Hash,
  MessageSquare,
  ShieldCheck,
  PackageCheck,
  ChevronRight,
} from 'lucide-react';
import residenceCountries from '@/lib/data/countries';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { convertToTitleCase } from '@/app/utils/stringUtils';
import {
  buildFacebookLeadMeta,
  trackBrowserLeadEvent,
} from '@/lib/marketing/facebookLeadMeta';
import {
  PENDING_SHIPPING_ONLY_CHECKOUT_KEY,
  POST_AUTH_REDIRECT_KEY,
  SHIPPING_ONLY_RESUME_PATH,
} from '@/lib/auth/loginRedirect';

import ExpectedProductsFields, {
  type ExpectedProductInput,
} from '@/components/warehouse/ExpectedProductsFields';
import ShippingPreferenceFields from '@/components/warehouse/ShippingPreferenceFields';
import DestinationSelect from '@/components/shipping/DestinationSelect';
import {
  shipmentMeasurement,
  shippingOnlyRateLabel,
  validateShipmentMeasurement,
  type ShippingOnlyCountry,
} from '@/lib/shipping/options';

export default function PublicShippingOnlyFlow() {
  const { confirm, confirmationDialog } = useWarehouseConfirmation();
  const router = useRouter();

  const [countries, setCountries] = useState<ShippingOnlyCountry[]>([]);
  const [countriesLoading, setCountriesLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [requestKey, setRequestKey] = useState(() => crypto.randomUUID());
  const sending = useRef(false);
  const [account, setAccount] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    country: '',
  });

  const [request, setRequest] = useState({
    whatsappNumber: '',
    shippingName: '',
    shippingTo: '',
    grossWeight: '',
    trackingNumber: '',
    expectedProducts: [
      { name: '', quantity: '', info: '' },
    ] as ExpectedProductInput[],
    shippingPlan: '',
    shippingPreference: 'SELECTED',
    shippingPreferenceNotes: '',
    expectedShipments: '',
    wantProductVerification: false,
    wantConsolidation: false,
    multipleSuppliers: false,
  });

  useEffect(() => {
    let cancelled = false;
    const loadCountries = async () => {
      try {
        const response = await fetch('/api/shipping/options', {
          cache: 'no-store',
        });
        if (!response.ok) throw new Error('Failed to fetch countries');
        const data = (await response.json()) as ShippingOnlyCountry[];
        if (!cancelled) setCountries(Array.isArray(data) ? data : []);
      } catch {
        if (!cancelled) toast.error('Unable to load destination countries.');
      } finally {
        if (!cancelled) setCountriesLoading(false);
      }
    };
    loadCountries();
    return () => {
      cancelled = true;
    };
  }, []);

  const selectedCountry = useMemo(
    () =>
      countries.find((country) => country.pidCountry === request.shippingTo),
    [countries, request.shippingTo],
  );

  const selectedPlan = selectedCountry?.shippingPlans.find(
    (p) => p.pidShippingPlan === request.shippingPlan,
  );
  const measure = shipmentMeasurement(
    selectedPlan,
    selectedCountry?.countryName,
  );

  useEffect(() => {
    let active = true;
    try {
      const raw = localStorage.getItem(PENDING_SHIPPING_ONLY_CHECKOUT_KEY);
      if (raw) {
        const pending = JSON.parse(raw);
        if (pending?.request && pending?.account) {
          setAccount((current) => ({ ...current, ...pending.account }));
          setRequest((current) => ({
            ...current,
            ...pending.request,
            expectedProducts: Array.isArray(pending.request.expectedProducts)
              ? pending.request.expectedProducts
              : current.expectedProducts,
          }));
          if (typeof pending.requestKey === 'string')
            setRequestKey(pending.requestKey);
        }
      }
    } catch {
      /* Keep the editable form when an older saved draft cannot be restored. */
    }
    fetch('/api/auth/me', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!active || !data?.user) return;
        const user = data.user;
        setAccount((current) => ({
          ...current,
          firstName: current.firstName || user.userFirstname || '',
          lastName: current.lastName || user.userLastname || '',
          email: user.userEmail || current.email,
          phone: current.phone || user.userPhone || user.phone || '',
          country: user.country || current.country,
        }));
        setRequest((current) => ({
          ...current,
          whatsappNumber:
            current.whatsappNumber || user.userPhone || user.phone || '',
        }));
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);
  const submitRequest = async () => {
    if (sending.current) return;
    if (
      !request.shippingName.trim() ||
      !request.shippingTo ||
      !request.shippingPlan ||
      !request.grossWeight.trim()
    ) {
      toast.error('Please complete all required shipment fields.');
      return;
    }
    if (
      !account.firstName.trim() ||
      !account.email.trim() ||
      !request.whatsappNumber.trim() ||
      !account.country
    ) {
      toast.error('Enter your contact details and country of residence.');
      return;
    }

    try {
      if (!selectedPlan || !selectedCountry)
        throw new Error('Choose an available shipping plan.');
      validateShipmentMeasurement(
        request.grossWeight,
        selectedPlan,
        selectedCountry.countryName,
      );
    } catch (error) {
      toast.error((error as Error).message);
      return;
    }

    if (
      !(await confirm({
        ...warehouseConfirmationCopy.create_request,
        details: [
          { label: 'Shipment', value: request.shippingName },
          { label: 'Destination', value: selectedCountry?.countryName || '' },
          {
            label: 'Shipping plan',
            value: shippingOptionLabel(
              selectedPlan.shippingPlanName,
              selectedCountry.countryName,
            ),
          },
          {
            label: measure.label,
            value: `${request.grossWeight.trim()} ${measure.unit}`,
          },
        ],
      }))
    )
      return;
    const leadMeta = buildFacebookLeadMeta();
    const payload = { requestKey, account, request, ...leadMeta };
    sending.current = true;
    setSubmitting(true);
    try {
      window.localStorage.setItem(
        PENDING_SHIPPING_ONLY_CHECKOUT_KEY,
        JSON.stringify(payload),
      );
      const recaptchaToken = await executePublicCaptcha('shipping_request');
      const response = await fetch(
        '/api/public/shipping-only/bootstrap-request',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...payload, recaptchaToken }),
        },
      );

      const data = await response.json();

      if (data?.statusx === 'SUCCESS') {
        trackBrowserLeadEvent({
          eventId: leadMeta.fbEventId,
          contentName: 'Shipping Only Submission',
          contentCategory: 'Shipping Only',
          value: 1,
          currency: 'NGN',
        });
        window.localStorage.removeItem(PENDING_SHIPPING_ONLY_CHECKOUT_KEY);
        window.localStorage.removeItem(POST_AUTH_REDIRECT_KEY);
        toast.success('Shipment created successfully!');
        router.replace(data.redirectTo);
        return;
      }

      if (
        data?.statusx === 'AUTH_REQUIRED' ||
        data?.statusx === 'ACCOUNT_EXISTS_LOGIN_REQUIRED'
      ) {
        if (typeof window !== 'undefined') {
          window.localStorage.setItem(
            PENDING_SHIPPING_ONLY_CHECKOUT_KEY,
            JSON.stringify(payload),
          );
          window.localStorage.setItem(
            POST_AUTH_REDIRECT_KEY,
            SHIPPING_ONLY_RESUME_PATH,
          );
        }
        toast.info(
          'Sign in to your existing account to continue. Your shipment details are saved.',
        );
        router.push(
          data.loginPath ||
            `/auth/login?next=${encodeURIComponent(SHIPPING_ONLY_RESUME_PATH)}&email=${encodeURIComponent(account.email)}`,
        );
        return;
      }

      toast.error(data?.message || 'Submission failed.');
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : 'Network error. Please try again.',
      );
    } finally {
      sending.current = false;
      setSubmitting(false);
    }
  };

  return (
    <div className="si-public-form bg-transparent">
      {confirmationDialog}
      {/* Main Grid */}
      <section className="w-full">
        <div className="grid min-w-0 grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(340px,380px)] xl:items-start 2xl:grid-cols-[minmax(0,1fr)_400px]">
          {/* Form Side */}
          <div className="min-w-0 space-y-6">
            {/* 1. Contact */}
            <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-8">
              <div className="mb-6 flex items-center gap-3 border-b border-slate-100 pb-4 dark:border-slate-800">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-900/30 dark:text-indigo-400">
                  <User className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                    1. Contact Information
                  </h2>
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    New to Sure Imports? We’ll create your account and send a
                    secure password-setup link when you submit your request.
                  </p>
                </div>
              </div>

              <div className="grid min-w-0 grid-cols-1 gap-5 sm:grid-cols-2 [&>*]:min-w-0">
                <div className="space-y-1.5">
                  <label
                    htmlFor="shipping-field-1"
                    className="text-[11px] font-bold uppercase tracking-widest text-slate-500"
                  >
                    First Name
                  </label>
                  <Input
                    id="shipping-field-1"
                    placeholder="John"
                    value={account.firstName}
                    onChange={(e) =>
                      setAccount((p) => ({ ...p, firstName: e.target.value }))
                    }
                    className="h-12 rounded-xl dark:bg-slate-800/50"
                  />
                </div>
                <div className="space-y-1.5">
                  <label
                    htmlFor="shipping-field-2"
                    className="text-[11px] font-bold uppercase tracking-widest text-slate-500"
                  >
                    Last Name
                  </label>
                  <Input
                    id="shipping-field-2"
                    placeholder="Doe"
                    value={account.lastName}
                    onChange={(e) =>
                      setAccount((p) => ({ ...p, lastName: e.target.value }))
                    }
                    className="h-12 rounded-xl dark:bg-slate-800/50"
                  />
                </div>
                <div className="space-y-1.5">
                  <label
                    htmlFor="shipping-field-3"
                    className="text-[11px] font-bold uppercase tracking-widest text-slate-500"
                  >
                    Email Address
                  </label>
                  <Input
                    id="shipping-field-3"
                    type="email"
                    placeholder="john@company.com"
                    value={account.email}
                    onChange={(e) =>
                      setAccount((p) => ({ ...p, email: e.target.value }))
                    }
                    className="h-12 rounded-xl dark:bg-slate-800/50"
                  />
                </div>
                <div className="space-y-1.5">
                  <label
                    htmlFor="shipping-field-4"
                    className="text-[11px] font-bold uppercase tracking-widest text-slate-500"
                  >
                    WhatsApp Number
                  </label>
                  <Input
                    id="shipping-field-4"
                    placeholder="+234..."
                    value={request.whatsappNumber}
                    onChange={(e) => {
                      const value = e.target.value;
                      setRequest((p) => ({ ...p, whatsappNumber: value }));
                      setAccount((p) => ({ ...p, phone: value }));
                    }}
                    className="h-12 rounded-xl dark:bg-slate-800/50"
                  />
                </div>
                <div className="space-y-1.5 sm:col-span-2">
                  <label
                    htmlFor="shipping-residence"
                    className="text-[11px] font-bold uppercase tracking-widest text-slate-500"
                  >
                    Country of residence
                  </label>
                  <select
                    id="shipping-residence"
                    value={account.country}
                    onChange={(e) =>
                      setAccount((p) => ({ ...p, country: e.target.value }))
                    }
                    className="flex h-12 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-800 dark:bg-slate-800/50"
                  >
                    <option value="">Select your country</option>
                    <option value="Nigeria">Nigeria</option>
                    {residenceCountries
                      .filter(
                        (c) => c.optionValue && c.optionValue !== 'Nigeria',
                      )
                      .map((c) => (
                        <option key={c.optionValue} value={c.optionValue}>
                          {c.optionName}
                        </option>
                      ))}
                  </select>
                  <p className="text-xs leading-5 text-slate-500">
                    Where you live. Choose the shipment’s destination separately
                    below.
                  </p>
                </div>
              </div>
            </div>

            {/* 2. Shipment details */}
            <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-8">
              <div className="mb-6 flex items-center gap-3 border-b border-slate-100 pb-4 dark:border-slate-800">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-900/30 dark:text-indigo-400">
                  <Globe className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                    2. Shipment Particulars
                  </h2>
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    What are we expecting at the warehouse?
                  </p>
                </div>
              </div>

              <div className="grid min-w-0 grid-cols-1 gap-5 sm:grid-cols-2 [&>*]:min-w-0">
                <div className="space-y-1.5">
                  <label
                    htmlFor="shipping-field-5"
                    className="text-[11px] font-bold uppercase tracking-widest text-slate-500"
                  >
                    Name on Shipment
                  </label>
                  <Input
                    id="shipping-field-5"
                    placeholder="Package label name"
                    value={request.shippingName}
                    onChange={(e) =>
                      setRequest((p) => ({
                        ...p,
                        shippingName: e.target.value,
                      }))
                    }
                    className="h-12 rounded-xl dark:bg-slate-800/50"
                  />
                </div>
                <div className="space-y-1.5">
                  <label
                    htmlFor="shipping-field-6"
                    className="text-[11px] font-bold uppercase tracking-widest text-slate-500"
                  >
                    Destination
                  </label>
                  <DestinationSelect
                    id="shipping-field-6"
                    countries={countries}
                    value={request.shippingTo}
                    loading={countriesLoading}
                    onChange={(shippingTo) =>
                      setRequest((p) => ({
                        ...p,
                        shippingTo,
                        shippingPlan: '',
                        grossWeight: '',
                      }))
                    }
                  />
                  {!countriesLoading && !countries.length && (
                    <p role="alert" className="text-sm text-red-600">
                      No configured routes are available. Please retry shortly.
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="shipping-field-7"
                    className="text-[11px] font-bold uppercase tracking-widest text-slate-500"
                  >
                    Shipping Mode
                  </label>
                  <select
                    id="shipping-field-7"
                    className="flex h-12 w-full items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm shadow-sm ring-offset-white focus:outline-none focus:ring-2 focus:ring-slate-950 focus:ring-offset-2 dark:border-slate-800 dark:bg-slate-800/50 dark:ring-offset-slate-950 dark:focus:ring-slate-300"
                    value={request.shippingPlan}
                    onChange={(e) =>
                      setRequest((p) => ({
                        ...p,
                        shippingPlan: e.target.value,
                        grossWeight: '',
                      }))
                    }
                    disabled={!selectedCountry}
                  >
                    <option value="" className="dark:bg-slate-900">
                      {selectedCountry ? 'Select Plan' : 'Select Country First'}
                    </option>
                    {(selectedCountry?.shippingPlans || []).map((p) => (
                      <option
                        key={p.pidShippingPlan}
                        value={p.pidShippingPlan}
                        className="dark:bg-slate-900"
                      >
                        {shippingMethodLabel(p.shippingPlanName)} —{' '}
                        {shippingOnlyRateLabel(p)}
                      </option>
                    ))}
                  </select>
                  {selectedPlan && (
                    <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                      {shippingOnlyRateLabel(selectedPlan)}
                    </p>
                  )}
                  <p className="text-xs leading-5 text-slate-600 dark:text-slate-300">
                    Shipping cost estimates begin after all goods reach our
                    China warehouse. Consolidation and product checks are free
                    for all goods shipped by Sure Imports
                  </p>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="shipping-field-8"
                    className="flex items-center gap-1 text-[11px] font-bold uppercase tracking-widest text-slate-500"
                  >
                    <Weight className="h-3 w-3" /> {measure.label}
                  </label>
                  <Input
                    id="shipping-field-8"
                    inputMode="decimal"
                    disabled={!selectedPlan}
                    aria-describedby="shipping-measure-help"
                    placeholder={measure.placeholder}
                    value={request.grossWeight}
                    onChange={(e) =>
                      setRequest((p) => ({ ...p, grossWeight: e.target.value }))
                    }
                    className="h-12 rounded-xl dark:bg-slate-800/50"
                  />
                  <p
                    id="shipping-measure-help"
                    className="text-xs leading-5 text-slate-600 dark:text-slate-300"
                  >
                    {measure.helper}
                  </p>
                </div>
                <p className="text-sm leading-6 text-muted-foreground">
                  No supplier tracking number needed yet. After your supplier
                  ships, record the parcel and its tracking number in your
                  dashboard.
                </p>
              </div>

              {/* Service Selection Tiles - Corrected to Brand Indigo */}
              <div className="mt-10 grid gap-3 sm:grid-cols-3">
                {[
                  {
                    key: 'wantProductVerification',
                    label: 'Verify Quality',
                    icon: ShieldCheck,
                  },
                  {
                    key: 'wantConsolidation',
                    label: 'Consolidate',
                    icon: PackageCheck,
                  },
                  {
                    key: 'multipleSuppliers',
                    label: 'Multi-Supplier',
                    icon: Ship,
                  },
                ].map((s) => (
                  <button
                    key={s.key}
                    type="button"
                    onClick={() =>
                      setRequest((p) => ({
                        ...p,
                        [s.key]: !p[s.key as keyof typeof p],
                      }))
                    }
                    className={`flex min-h-[112px] flex-col items-center justify-center gap-3 rounded-2xl border p-4 transition-all active:scale-95 ${
                      request[s.key as keyof typeof request]
                        ? 'border-indigo-500 bg-indigo-50 text-indigo-700 dark:bg-indigo-900/20 dark:text-indigo-400'
                        : 'border-slate-100 bg-slate-50 text-slate-500 hover:border-slate-300 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-400'
                    }`}
                  >
                    <s.icon
                      className={`h-6 w-6 ${request[s.key as keyof typeof request] ? 'text-indigo-600' : 'text-slate-400'}`}
                    />
                    <span className="text-xs font-black uppercase tracking-widest">
                      {s.label}
                    </span>
                  </button>
                ))}
              </div>

              <div className="mt-8">
                <ExpectedProductsFields
                  value={request.expectedProducts}
                  onChange={(expectedProducts) =>
                    setRequest((p) => ({ ...p, expectedProducts }))
                  }
                />
              </div>
              <div className="mt-8 space-y-1.5">
                <label
                  htmlFor="shipping-field-10"
                  className="flex items-center gap-1 text-[11px] font-bold uppercase tracking-widest text-slate-500"
                >
                  <MessageSquare className="h-3 w-3" /> Handling notes
                  (optional)
                </label>
                <Textarea
                  id="shipping-field-10"
                  placeholder="Mention batteries, liquids, fragile goods or other handling instructions."
                  value={request.expectedShipments}
                  onChange={(e) =>
                    setRequest((p) => ({
                      ...p,
                      expectedShipments: e.target.value,
                    }))
                  }
                  className="min-h-[140px] rounded-2xl dark:bg-slate-800/50"
                />
              </div>
              <div className="mt-5">
                <ShippingPreferenceFields
                  value={request.shippingPreference}
                  note={request.shippingPreferenceNotes}
                  onChange={(value) =>
                    setRequest((p) => ({ ...p, shippingPreference: value }))
                  }
                  onNoteChange={(value) =>
                    setRequest((p) => ({
                      ...p,
                      shippingPreferenceNotes: value,
                    }))
                  }
                />
              </div>
            </div>
          </div>

          {/* Sticky Summary - Corrected to Brand Indigo */}
          <div className="space-y-6 xl:sticky xl:top-28">
            <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xl shadow-slate-200/40 dark:border-slate-800 dark:bg-slate-900 dark:shadow-none sm:p-6">
              <div className="mb-6 flex items-center gap-2">
                <FileText className="h-5 w-5 text-brand-orange-500" />
                <h3 className="text-lg font-black text-slate-900 dark:text-white">
                  Shipment Summary
                </h3>
              </div>

              <dl className="space-y-4 text-sm font-medium">
                {[
                  { label: 'Shipment Label', val: request.shippingName },
                  { label: 'Destination', val: selectedCountry?.countryName },
                  {
                    label: 'Plan',
                    val: shippingOptionLabel(
                      selectedCountry?.shippingPlans.find(
                        (p) => p.pidShippingPlan === request.shippingPlan,
                      )?.shippingPlanName,
                      selectedCountry?.countryName,
                    ),
                  },
                  {
                    label:
                      selectedPlan?.measurementKind === 'CBM'
                        ? 'Est. Volume'
                        : 'Est. Weight',
                    val: request.grossWeight
                      ? `${request.grossWeight} ${measure.unit}`
                      : null,
                  },
                ].map((item, i) => (
                  <div
                    key={i}
                    className="grid min-w-0 grid-cols-1 gap-y-1.5 border-b border-slate-50 py-2 dark:border-slate-800 sm:grid-cols-[7.5rem_minmax(0,1fr)] sm:items-start sm:gap-x-4"
                  >
                    <dt className="text-xs font-bold uppercase leading-5 text-slate-500 dark:text-slate-400">
                      {item.label}
                    </dt>
                    <dd className="min-w-0 font-black leading-6 text-slate-900 [overflow-wrap:anywhere] dark:text-white sm:text-right">
                      {item.val || '—'}
                    </dd>
                  </div>
                ))}
              </dl>

              <div className="mt-8 space-y-4">
                <Button
                  type="button"
                  onClick={submitRequest}
                  disabled={submitting}
                  className="h-14 w-full rounded-2xl border-0 bg-indigo-600 text-base font-black text-white shadow-lg shadow-indigo-500/20 transition-all hover:bg-indigo-500 active:scale-[0.98]"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="mr-2 h-5 w-5 animate-spin" />{' '}
                      Finalizing...
                    </>
                  ) : (
                    <>
                      Submit Request <ChevronRight className="ml-2 h-5 w-5" />
                    </>
                  )}
                </Button>
                <p className="text-center text-sm leading-6 text-slate-600 dark:text-slate-300">
                  After submitting, you’ll see our China warehouse address and
                  receiving contact in your dashboard, ready to share with your
                  supplier.
                </p>
                <p className="text-center text-xs leading-5 text-slate-500 dark:text-slate-400">
                  Unused requests with no supplier dispatch or warehouse arrival
                  are automatically closed after 14 days.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
