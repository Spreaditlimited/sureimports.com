'use client';
import {
  CommerceCopy,
  CommerceLiteral,
  CommerceLink,
  CommerceImage,
} from '@/components/commerce/CommerceContent';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter, useSearchParams } from 'next/navigation';
import { ArrowLeft, ArrowUpRight, ShieldCheck, Play } from 'lucide-react';
import type { PublicVehicle } from '@/lib/vehicles/data';
import { cbm, naira, youtubeId } from '@/lib/vehicles/policy';
import {
  PENDING_VEHICLE_REQUEST_KEY,
  POST_AUTH_REDIRECT_KEY,
  VEHICLE_RESUME_PATH,
} from '@/lib/auth/loginRedirect';
import { readVehicleDraft } from '@/lib/vehicles/requestDraft';
import { createVehicleRequestKey } from '@/lib/vehicles/requestKey';
import VehiclePlanPreview from '@/components/vehicles/VehiclePlanPreview';
import {
  DEFAULT_PLAN_SETTINGS,
  moneyDecimal,
  moneyMinor,
  type PlanSettings,
} from '@/lib/vehicles/installments';
import VehiclePicker from '@/components/vehicles/VehiclePicker';
export default function VehicleDetail({
  model,
  planSettings = DEFAULT_PLAN_SETTINGS,
  children,
}: {
  model: PublicVehicle;
  planSettings?: PlanSettings;
  children?: React.ReactNode;
}) {
  const router = useRouter();
  const search = useSearchParams();
  const [selected, setSelected] = useState(
    model.variants.some((v) => v.id === search.get('configuration'))
      ? search.get('configuration')!
      : model.variants[0].id,
  );
  const [paymentOption, setPaymentOption] = useState('FULL');
  const [photo, setPhoto] = useState(0);
  const [quantity, setQuantity] = useState(
    Math.max(1, Math.min(100, Math.trunc(Number(search.get('quantity')) || 1))),
  );
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [video, setVideo] = useState<string | null>(null);
  const [requestKey, setRequestKey] = useState(() => createVehicleRequestKey());
  const formRef = useRef<HTMLFormElement>(null);
  useEffect(() => {
    try {
      const draft = readVehicleDraft(
        window.localStorage.getItem(PENDING_VEHICLE_REQUEST_KEY),
      );
      if (
        !draft ||
        draft.modelSlug !== model.slug ||
        !model.variants.some((v) => v.id === draft.variantId)
      )
        return;
      setSelected(draft.variantId);
      setQuantity(draft.quantity);
      setPaymentOption(
        planSettings.enabled ? draft.paymentOption || 'FULL' : 'FULL',
      );
      setRequestKey(draft.requestKey);
      for (const name of ['customerName', 'phone', 'notes'] as const) {
        const field = formRef.current?.elements.namedItem(name) as
          | HTMLInputElement
          | HTMLTextAreaElement
          | null;
        if (field) field.value = draft[name];
      }
      const consent = formRef.current?.elements.namedItem(
        'whatsappConsent',
      ) as HTMLInputElement | null;
      if (consent) consent.checked = draft.whatsappConsent;
    } catch {
      /* The public form remains usable if storage is unavailable. */
    }
  }, [model.slug, model.variants, planSettings.enabled]);
  const v = model.variants.find((v) => v.id === selected)!;
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError('');
    const form = new FormData(e.currentTarget);
    try {
      const payload = {
        paymentOption,
        customerName: String(form.get('customerName') || ''),
        phone: String(form.get('phone') || ''),
        notes: String(form.get('notes') || ''),
        modelSlug: model.slug,
        variantId: selected,
        quantity,
        requestKey,
        whatsappConsent: form.get('whatsappConsent') === 'on',
      };
      const authenticate = () => {
        try {
          window.localStorage.setItem(
            PENDING_VEHICLE_REQUEST_KEY,
            JSON.stringify(payload),
          );
          window.localStorage.setItem(
            POST_AUTH_REDIRECT_KEY,
            VEHICLE_RESUME_PATH,
          );
        } catch {
          throw new Error(
            'Please enable browser storage so we can keep your request while you sign in.',
          );
        }
        router.push(
          `/auth/login?next=${encodeURIComponent(VEHICLE_RESUME_PATH)}`,
        );
      };
      const authResponse = await fetch('/api/auth/me', { cache: 'no-store' });
      if (authResponse.status === 401) {
        authenticate();
        return;
      }
      if (!authResponse.ok)
        throw new Error('We could not check your account. Please try again.');
      const r = await fetch('/api/vehicles/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (r.status === 401) {
        authenticate();
        return;
      }
      const data = await r.json();
      if (!r.ok) throw new Error(data.message);
      try {
        window.localStorage.removeItem(PENDING_VEHICLE_REQUEST_KEY);
        if (
          window.localStorage.getItem(POST_AUTH_REDIRECT_KEY) ===
          VEHICLE_RESUME_PATH
        )
          window.localStorage.removeItem(POST_AUTH_REDIRECT_KEY);
      } catch {
        /* The request has already been saved. */
      }
      router.push(`/dashboard/vehicles/${data.id}`);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="vehicle-detail">
      <CommerceLink
        className="vehicle-back"
        href="/cars"
        document="ui.app.cars.VehicleDetail"
      >
        <CommerceCopy
          document="ui.app.cars.VehicleDetail"
          field="text_6fa75712"
          fallback="{s0}Back to the range"
          slots={{
            s0: <ArrowLeft size={16} />,
          }}
        />
      </CommerceLink>
      <div className="vehicle-detail-grid">
        <div>
          <div className="vehicle-detail-image">
            {model.images[photo] ? (
              <Image
                src={model.images[photo]}
                alt={`${model.name} view ${photo + 1}`}
                fill
                priority
                sizes="(max-width: 800px) 100vw, 60vw"
              />
            ) : (
              <div className="vehicle-image-placeholder">
                {
                  <CommerceLiteral
                    document="ui.app.cars.VehicleDetail"
                    value={model.name}
                  />
                }
              </div>
            )}
          </div>
          <div className="vehicle-thumbnails">
            {model.images.map((src, i) => (
              <button
                key={src}
                onClick={() => setPhoto(i)}
                aria-label={`View photo ${i + 1}`}
                aria-pressed={photo === i}
              >
                <Image src={src} alt="" width={100} height={75} />
              </button>
            ))}
          </div>
          <p className="vehicle-footnote">
            <CommerceCopy
              document="ui.app.cars.VehicleDetail"
              field="text_8b02b7c4"
              fallback="Photos show examples from the model range. Final configuration is confirmed in your quotation."
            />
          </p>
        </div>
        <div className="vehicle-detail-intro">
          <p className="vehicle-eyebrow">
            <CommerceCopy
              document="ui.app.cars.VehicleDetail"
              field="text_accabc9f"
              fallback="{s0} / {s1}"
              slots={{
                s0: model.powertrain,
                s1: model.category,
              }}
            />
          </p>
          <h1>
            {
              <CommerceLiteral
                document="ui.app.cars.VehicleDetail"
                value={model.name}
              />
            }
          </h1>
          <p>
            {
              <CommerceLiteral
                document="ui.app.cars.VehicleDetail"
                value={model.description}
              />
            }
          </p>
          <VehiclePicker
            label="Choose your configuration"
            value={selected}
            onValueChange={setSelected}
            options={model.variants.map((variant) => ({
              value: variant.id,
              label: variant.name,
            }))}
          />
          <label className="vehicle-field">
            <CommerceCopy
              document="ui.app.cars.VehicleDetail"
              field="text_c606454b"
              fallback="Number of vehicles{s0}"
              slots={{
                s0: (
                  <input
                    type="number"
                    min="1"
                    max="100"
                    value={quantity}
                    onChange={(e) =>
                      setQuantity(
                        Math.max(1, Math.min(100, Number(e.target.value) || 1)),
                      )
                    }
                  />
                ),
              }}
            />
          </label>
          <VehiclePlanPreview
            settings={planSettings}
            landed={
              v.price
                ? Number(moneyDecimal(moneyMinor(v.price.totalNgn) * quantity))
                : null
            }
            option={paymentOption}
            onChange={setPaymentOption}
          />
          <div className="vehicle-price-box">
            {v.price ? (
              <>
                <small>
                  <CommerceCopy
                    document="ui.app.cars.VehicleDetail"
                    field="text_433b5cb0"
                    fallback="Estimated landed price · {s0} vehicle{s1}"
                    slots={{
                      s0: quantity,
                      s1: quantity > 1 ? 's' : '',
                    }}
                  />
                </small>
                <h2>{naira(v.price.totalNgn * quantity)}</h2>
                <dl>
                  <div>
                    <dt>
                      <CommerceCopy
                        document="ui.app.cars.VehicleDetail"
                        field="text_9be25022"
                        fallback="Vehicle price"
                      />
                    </dt>
                    <dd>{naira(v.price.vehicleNgn * quantity)}</dd>
                  </div>
                  <div>
                    <dt>
                      <CommerceCopy
                        document="ui.app.cars.VehicleDetail"
                        field="text_cfc89855"
                        fallback="Estimated shipping"
                      />
                    </dt>
                    <dd>{naira(v.price.shippingNgn * quantity)}</dd>
                  </div>
                </dl>
              </>
            ) : v.indicativePrice ? (
              <>
                <small>
                  <CommerceCopy
                    document="ui.app.cars.VehicleDetail"
                    field="text_82f5a318"
                    fallback="Indicative {s0} price range · {s1} vehicle{s2}"
                    slots={{
                      s0:
                        v.indicativePrice.landedMinNgn !== null
                          ? 'landed'
                          : 'vehicle',
                      s1: quantity,
                      s2: quantity > 1 ? 's' : '',
                    }}
                  />
                </small>
                <h2>
                  <CommerceCopy
                    document="ui.app.cars.VehicleDetail"
                    field="text_473949b3"
                    fallback="{s0} – {s1}"
                    slots={{
                      s0: naira(
                        (v.indicativePrice.landedMinNgn ??
                          v.indicativePrice.minNgn) * quantity,
                      ),
                      s1: naira(
                        (v.indicativePrice.landedMaxNgn ??
                          v.indicativePrice.maxNgn) * quantity,
                      ),
                    }}
                  />
                </h2>
                <dl>
                  <div>
                    <dt>
                      <CommerceCopy
                        document="ui.app.cars.VehicleDetail"
                        field="text_755ae5d3"
                        fallback="Vehicle price range"
                      />
                    </dt>
                    <dd>
                      <CommerceCopy
                        document="ui.app.cars.VehicleDetail"
                        field="text_473949b3"
                        fallback="{s0} – {s1}"
                        slots={{
                          s0: naira(v.indicativePrice.minNgn * quantity),
                          s1: naira(v.indicativePrice.maxNgn * quantity),
                        }}
                      />
                    </dd>
                  </div>
                  <div>
                    <dt>
                      <CommerceCopy
                        document="ui.app.cars.VehicleDetail"
                        field="text_cfc89855"
                        fallback="Estimated shipping"
                      />
                    </dt>
                    <dd>
                      {v.indicativePrice.shippingNgn !== null
                        ? naira(v.indicativePrice.shippingNgn * quantity)
                        : 'To be confirmed'}
                    </dd>
                  </div>
                </dl>
                <p>
                  <CommerceCopy
                    document="ui.app.cars.VehicleDetail"
                    field="text_3b9c77d4"
                    fallback="Budget estimate across the supplier’s model range. We confirm the model year, exact trim, battery, availability and final price before issuing your quotation."
                  />
                </p>
                <p>{v.dimensionsNote}</p>
              </>
            ) : (
              <>
                <small>
                  <CommerceCopy
                    document="ui.app.cars.VehicleDetail"
                    field="text_ab10e058"
                    fallback="PRICING UPDATE IN PROGRESS"
                  />
                </small>
                <h2>
                  <CommerceCopy
                    document="ui.app.cars.VehicleDetail"
                    field="text_e0115733"
                    fallback="Let’s get your quotation."
                  />
                </h2>
                <p>
                  <CommerceCopy
                    document="ui.app.cars.VehicleDetail"
                    field="text_874721ab"
                    fallback="We’re confirming manufacturer pricing for this configuration. Register your interest and we’ll follow up with a Naira quotation."
                  />
                </p>
              </>
            )}
            <p className="vehicle-included">
              <CommerceCopy
                document="ui.app.cars.VehicleDetail"
                field="text_c049783"
                fallback="{s0} Shipping includes clearing, all duties and taxes."
                slots={{
                  s0: <ShieldCheck size={18} />,
                }}
              />
            </p>
            <p>
              <CommerceCopy
                document="ui.app.cars.VehicleDetail"
                field="text_47b7729f"
                fallback="Vehicles are sourced from China on order. These Naira estimates and delivery arrangements apply to Nigeria only; we confirm the final specification and availability before your quotation."
              />
            </p>
          </div>
          <CommerceLink
            className="vehicle-button"
            href="#enquire"
            document="ui.app.cars.VehicleDetail"
          >
            {v.price ? 'Request this vehicle' : 'Request a quotation'}
            <ArrowUpRight size={18} />
          </CommerceLink>
        </div>
      </div>
      <section className="vehicle-spec-section">
        <p className="vehicle-eyebrow">
          <CommerceCopy
            document="ui.app.cars.VehicleDetail"
            field="text_ee49d030"
            fallback="THE DETAILS THAT MATTER"
          />
        </p>
        <h2>
          {
            <CommerceLiteral
              document="ui.app.cars.VehicleDetail"
              value={v.name}
            />
          }
        </h2>
        <dl className="vehicle-spec-grid">
          {[
            [
              'Battery',
              v.batteryKwh ? `${v.batteryKwh} kWh` : 'To be confirmed',
            ],
            [
              'Supplier-stated range',
              v.rangeKm
                ? `${v.rangeKm} km ${v.rangeStandard || ''}`
                : 'To be confirmed',
            ],
            ['Seats', v.seats ?? 'To be confirmed'],
            [
              'Exterior dimensions',
              v.lengthMm && v.widthMm && v.heightMm
                ? `${v.lengthMm} × ${v.widthMm} × ${v.heightMm} mm`
                : 'To be confirmed',
            ],
            [
              'Shipping volume',
              cbm(v) ? `${cbm(v)!.toFixed(3)} CBM` : 'To be confirmed',
            ],
            [
              'Cargo capacity',
              v.cargoM3 ? `${v.cargoM3} m³` : 'Confirm with quotation',
            ],
          ].map(([label, value]) => (
            <div key={label}>
              <dt>
                {
                  <CommerceLiteral
                    document="ui.app.cars.VehicleDetail"
                    value={label}
                  />
                }
              </dt>
              <dd>
                {
                  <CommerceLiteral
                    document="ui.app.cars.VehicleDetail"
                    value={value}
                  />
                }
              </dd>
            </div>
          ))}
        </dl>
        <p className="vehicle-footnote">
          <CommerceCopy
            document="ui.app.cars.VehicleDetail"
            field="text_d26346a6"
            fallback="Range is a supplier-stated figure, not a guaranteed real-world distance. Charging compatibility, equipment, warranty and support arrangements will be confirmed with your quotation."
          />
        </p>
      </section>
      {
        <CommerceLiteral
          document="ui.app.cars.VehicleDetail"
          value={children}
        />
      }
      {model.youtubeUrls.length > 0 && (
        <section className="vehicle-spec-section">
          <h2>
            <CommerceCopy
              document="ui.app.cars.VehicleDetail"
              field="text_de789176"
              fallback="See it in action"
            />
          </h2>
          {model.youtubeUrls.map((url) => {
            const id = youtubeId(url);
            return id ? (
              <div key={id} className="vehicle-video">
                {video === id ? (
                  <iframe
                    title={`${model.name} walkthrough`}
                    src={`https://www.youtube-nocookie.com/embed/${id}`}
                    allowFullScreen
                  />
                ) : (
                  <button
                    className="vehicle-button"
                    onClick={() => setVideo(id)}
                  >
                    <CommerceCopy
                      document="ui.app.cars.VehicleDetail"
                      field="text_9d63d279"
                      fallback="{s0}Watch walkthrough"
                      slots={{
                        s0: <Play size={18} />,
                      }}
                    />
                  </button>
                )}
              </div>
            ) : null;
          })}
        </section>
      )}
      <section id="enquire" className="vehicle-enquiry">
        <div>
          <p className="vehicle-eyebrow">
            <CommerceCopy
              document="ui.app.cars.VehicleDetail"
              field="text_8b16be88"
              fallback="YOUR NEXT MOVE"
            />
          </p>
          <h2>
            <CommerceCopy
              document="ui.app.cars.VehicleDetail"
              field="text_d99524b0"
              fallback="Tell us where{s0}you want to go."
              slots={{
                s0: <br />,
              }}
            />
          </h2>
          <p>
            <CommerceCopy
              document="ui.app.cars.VehicleDetail"
              field="text_b32de4ac"
              fallback="One vehicle or a fleet. Your request goes directly to our team, and you can follow the response in your dashboard."
            />
          </p>
        </div>
        <form ref={formRef} onSubmit={submit}>
          <label className="vehicle-field">
            <CommerceCopy
              document="ui.app.cars.VehicleDetail"
              field="text_9612ec5e"
              fallback="Full name{s0}"
              slots={{
                s0: (
                  <input
                    name="customerName"
                    autoComplete="name"
                    required
                    maxLength={160}
                  />
                ),
              }}
            />
          </label>
          <label className="vehicle-field">
            <CommerceCopy
              document="ui.app.cars.VehicleDetail"
              field="text_4f607f08"
              fallback="Phone / WhatsApp number{s0}"
              slots={{
                s0: (
                  <input
                    name="phone"
                    type="tel"
                    autoComplete="tel"
                    placeholder="+234"
                    required
                    maxLength={40}
                  />
                ),
              }}
            />
          </label>
          <p className="vehicle-footnote">
            <CommerceCopy
              document="ui.app.cars.VehicleDetail"
              field="text_720fa116"
              fallback="All vehicles arrive in Lagos. You arrange collection and any onward delivery from Lagos; last-mile delivery is not included."
            />
          </p>
          <label className="vehicle-field">
            <CommerceCopy
              document="ui.app.cars.VehicleDetail"
              field="text_38de06da"
              fallback="Anything else we should know?{s0}"
              slots={{
                s0: (
                  <textarea
                    name="notes"
                    maxLength={2000}
                    placeholder="Business use, colour preference, delivery timing…"
                  />
                ),
              }}
            />
          </label>
          <label className="vehicle-check">
            <CommerceCopy
              document="ui.app.cars.VehicleDetail"
              field="text_1ba79b01"
              fallback="{s0}Send me order updates on WhatsApp. Email updates are included."
              slots={{
                s0: <input name="whatsappConsent" type="checkbox" />,
              }}
            />
          </label>
          {error && (
            <p role="alert" className="vehicle-error">
              {
                <CommerceLiteral
                  document="ui.app.cars.VehicleDetail"
                  value={error}
                />
              }
            </p>
          )}
          <button className="vehicle-button" disabled={busy}>
            {busy
              ? 'Submitting…'
              : `Request ${quantity} vehicle${quantity > 1 ? 's' : ''}`}
            <ArrowUpRight size={18} />
          </button>
          <small>
            <CommerceCopy
              document="ui.app.cars.VehicleDetail"
              field="text_a44d9db3"
              fallback="Complete your request, then sign in or create an account if needed. No payment is taken at this stage."
            />
          </small>
        </form>
      </section>
    </main>
  );
}
