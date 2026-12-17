import Link from 'next/link';
import type { WholesaleOffer } from '@/lib/shop/wholesale/catalogue';
import { CARTON_SIZE, summarizeCarton } from '@/lib/shop/wholesale/carton';

const paragraph = 'mt-4 text-sm leading-7 text-[var(--si-muted)]';
const link =
  'font-semibold text-[var(--si-accent)] underline underline-offset-4';
const heading =
  'text-xl font-semibold tracking-tight text-[var(--si-ink)] sm:text-2xl';
const section = 'scroll-mt-28 border-t border-[var(--si-border)] pt-8';
const naira = (amount: number) =>
  new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN',
    maximumFractionDigits: 0,
  }).format(amount);

export default function WholesaleBuyingGuide({
  offers,
}: {
  offers: WholesaleOffer[];
}) {
  // Use existing public offers for an illustration, never supplier costs or a
  // made-up price. If either offer is withdrawn, keep the generic mix example.
  const exampleQuantity = CARTON_SIZE / 2;
  const example = ['LT-11', 'LT-05']
    .map((id) =>
      offers.find(
        (offer) =>
          offer.offerId === id &&
          offer.availability !== 'UNAVAILABLE' &&
          !offer.variantConfirmationRequired,
      ),
    )
    .filter((offer): offer is WholesaleOffer => Boolean(offer));
  const exampleSummary =
    example.length === 2
      ? summarizeCarton(
          example.map((offer) => ({
            offerId: offer.offerId,
            color: '',
            quantity: exampleQuantity,
          })),
          offers,
        )
      : null;

  return (
    <section
      id="wholesale-buying-guide"
      aria-labelledby="wholesale-guide-title"
      className="mx-auto max-w-[1440px] scroll-mt-28 px-4 pb-16 sm:px-6 lg:px-8"
    >
      <div className="rounded-[1.75rem] border border-[var(--si-border)] bg-[var(--si-surface)]">
        <header className="border-b border-[var(--si-border)] p-6 sm:p-9">
          <p className="text-xs font-bold uppercase tracking-[.2em] text-[var(--si-accent)]">
            Before your next stock order
          </p>
          <h2
            id="wholesale-guide-title"
            className="mt-3 max-w-3xl text-3xl font-semibold tracking-tight text-[var(--si-ink)] sm:text-4xl"
          >
            Plan a carton that fits your customers
          </h2>
          <p className="mt-5 max-w-3xl text-base leading-7 text-[var(--si-muted)]">
            Buying wholesale phones from China for resale in Nigeria? Start with
            the models and memory options your customers ask for. Build your
            mix, check the delivered cost and confirm the exact phones before
            payment.
          </p>
          <dl className="mt-7 grid gap-5 border-t border-[var(--si-border)] pt-6 sm:grid-cols-3">
            {[
              [`${CARTON_SIZE} phones`, 'The total for one carton'],
              ['Your choice of mix', 'Models, memory options and colours'],
              ['Quote before payment', 'Supplier stock and delivery confirmed'],
            ].map(([title, description]) => (
              <div key={title}>
                <dt className="font-semibold text-[var(--si-ink)]">{title}</dt>
                <dd className="mt-1 text-sm leading-6 text-[var(--si-muted)]">
                  {description}
                </dd>
              </div>
            ))}
          </dl>
        </header>
        <div className="grid lg:grid-cols-[220px_minmax(0,1fr)] xl:grid-cols-[250px_minmax(0,1fr)]">
          <aside className="border-b border-[var(--si-border)] bg-[var(--si-canvas)] p-6 sm:px-9 lg:border-b-0 lg:border-r lg:p-7">
            <nav
              aria-label="In this wholesale guide"
              className="lg:sticky lg:top-28"
            >
              <p className="text-xs font-bold uppercase tracking-[.16em] text-[var(--si-muted)]">
                In this guide
              </p>
              <ul className="mt-3 grid gap-x-5 sm:grid-cols-2 lg:grid-cols-1">
                {[
                  ['mixed-phone-cartons', 'Choose your mix'],
                  ['wholesale-phone-prices', 'Understand the prices'],
                  ['wholesale-variant-checks', 'Check the exact phones'],
                  ['wholesale-order-process', 'Request your quote'],
                  ['wholesale-delivery', 'Confirm delivery'],
                  ['wholesale-faq-title', 'Common questions'],
                ].map(([id, label]) => (
                  <li key={id}>
                    <a
                      href={`#${id}`}
                      className="inline-flex min-h-11 items-center py-2 text-sm font-semibold leading-5 text-[var(--si-accent)] underline-offset-4 hover:underline"
                    >
                      {label}
                    </a>
                  </li>
                ))}
              </ul>
              <Link
                href="/shop/wholesale/build-carton"
                className="mt-5 inline-flex min-h-11 items-center justify-center rounded-xl bg-[var(--si-primary)] px-5 py-3 text-sm font-bold text-[var(--si-on-primary)] transition hover:brightness-95"
              >
                Build your carton
              </Link>
            </nav>
          </aside>
          <div className="min-w-0 max-w-4xl space-y-9 p-6 sm:p-9">
            <section id="mixed-phone-cartons" className="scroll-mt-28">
              <h3 className={heading}>Choose the mix you want to sell</h3>
              <p className={paragraph}>
                Request {CARTON_SIZE} phones from one offer or combine different
                offers to reach {CARTON_SIZE}. Use your recent enquiries and
                sales to decide how much of the carton to allocate to each model
                and memory option. The Redmi, POCO and Xiaomi offers above have
                separate configurations and prices.
              </p>
              <p className={paragraph}>
                Add a separate row for each memory option and colour allocation.
                To request the same phone in two colours, add it twice and set
                the quantities. Choose “Any available colour” when you are
                flexible. We confirm the available mix and agree any
                alternatives with you before payment.
              </p>
              {example.length === 2 && (
                <div className="mt-6 overflow-hidden rounded-2xl border border-[var(--si-border)]">
                  <div className="bg-[var(--si-canvas)] px-5 py-4">
                    <h4 className="font-semibold text-[var(--si-ink)]">
                      Example: {exampleQuantity} + {exampleQuantity} phones
                    </h4>
                    <p className="mt-1 text-xs leading-6 text-[var(--si-muted)]">
                      An illustration using current offers. Your preferred
                      models, quantities and colours are confirmed by quote.
                    </p>
                  </div>
                  <div className="grid sm:grid-cols-2">
                    {example.map((offer, index) => (
                      <div
                        key={offer.offerId}
                        className={`p-5 ${index === 1 ? 'border-t border-[var(--si-border)] sm:border-l sm:border-t-0' : ''}`}
                      >
                        <p className="text-xs font-semibold text-[var(--si-muted)]">
                          {exampleQuantity} phones · {offer.offerId}
                        </p>
                        <Link
                          href={`/shop/wholesale/${offer.modelSlug}?offer=${offer.offerId}`}
                          className={`mt-2 block ${link}`}
                        >
                          {offer.model}
                        </Link>
                        <p className="mt-1 text-sm text-[var(--si-muted)]">
                          {offer.ramStorage.replace('+', 'GB RAM / ')} storage
                        </p>
                        <dl className="mt-4 space-y-3 text-sm">
                          <div>
                            <dt className="text-[var(--si-muted)]">
                              Per phone equivalent
                            </dt>
                            <dd className="mt-1 font-semibold text-[var(--si-ink)]">
                              {offer.perPhoneNgn === null
                                ? 'Quote needed'
                                : naira(offer.perPhoneNgn)}
                            </dd>
                          </div>
                          <div>
                            <dt className="text-[var(--si-muted)]">
                              For these {exampleQuantity}
                            </dt>
                            <dd className="mt-1 font-semibold text-[var(--si-ink)]">
                              {offer.perPhoneNgn === null
                                ? 'Quote needed'
                                : naira(offer.perPhoneNgn * exampleQuantity)}
                            </dd>
                          </div>
                        </dl>
                      </div>
                    ))}
                  </div>
                  <div className="border-t border-[var(--si-border)] bg-[var(--si-canvas)] p-5">
                    <p className="text-xs font-semibold uppercase tracking-wider text-[var(--si-muted)]">
                      Indicative phone total
                    </p>
                    <p className="mt-1 text-2xl font-bold tracking-tight text-[var(--si-ink)]">
                      {exampleSummary?.totalNgn != null
                        ? naira(exampleSummary.totalNgn)
                        : 'Request a complete quote'}
                    </p>
                    <p className="mt-2 text-xs leading-6 text-[var(--si-muted)]">
                      Delivery is quoted separately. This example does not
                      reserve stock.
                    </p>
                  </div>
                </div>
              )}
            </section>

            <section id="wholesale-phone-prices" className={section}>
              <h3 className={heading}>Know what each price covers</h3>
              <dl className="mt-5 space-y-5 text-sm leading-7">
                {[
                  [
                    'Per phone equivalent',
                    'Use this to compare offers within a carton. The wholesale shop accepts 20 phones in total; this figure does not establish a single-unit purchase price.',
                  ],
                  [
                    'Full-carton price',
                    'Each catalogue card shows the indicative cost of 20 phones of that exact offer. A mixed carton uses the unit equivalents and quantities of all the offers you select.',
                  ],
                  [
                    'Phone total and delivery',
                    'A priced subtotal may cover only part of your carton. Check that every line is priced and available. The final quote confirms the phone lines, delivery charge and grand total before payment.',
                  ],
                ].map(([title, description]) => (
                  <div key={title}>
                    <dt className="font-semibold text-[var(--si-ink)]">
                      {title}
                    </dt>
                    <dd className="mt-1 text-[var(--si-muted)]">
                      {description}
                    </dd>
                  </div>
                ))}
              </dl>
              <p className={paragraph}>
                Before setting your resale prices, allow for delivery, local
                handling, selling expenses and after-sales costs. Calculate your
                margin from the confirmed delivered cost. Sales and margins
                depend on your own market and expenses.
              </p>
            </section>

            <section id="wholesale-variant-checks" className={section}>
              <h3 className={heading}>
                Confirm what will actually be in the carton
              </h3>
              <p className={paragraph}>
                Keep the offer ID with your enquiry and confirm these details
                before quoting your own customers:
              </p>
              <ul className="mt-4 list-disc space-y-3 pl-5 text-sm leading-7 text-[var(--si-muted)]">
                <li>
                  <strong className="text-[var(--si-ink)]">
                    Model and memory:
                  </strong>{' '}
                  exact model code, RAM and storage, plus the 4G or 5G version.
                </li>
                <li>
                  <strong className="text-[var(--si-ink)]">
                    Regional features:
                  </strong>{' '}
                  supported network bands, SIM configuration and NFC if your
                  buyers need it.
                </li>
                <li>
                  <strong className="text-[var(--si-ink)]">
                    What is supplied:
                  </strong>{' '}
                  condition, seals, accessories, packaging and available colour
                  quantities.
                </li>
                <li>
                  <strong className="text-[var(--si-ink)]">
                    After-sales terms:
                  </strong>{' '}
                  warranty provider, claims process and any shipping or service
                  costs for this order.
                </li>
              </ul>
              <p className={paragraph}>
                Read each model’s supplier note. The{' '}
                <Link href="/shop/wholesale/redmi-note-14s" className={link}>
                  Redmi Note 14S offer
                </Link>
                , for example, says its charger is not included. Other offers
                need box-label confirmation. Manufacturer images identify the
                model; confirm the supplier’s actual units and packaging
                separately.
              </p>
            </section>

            <section id="wholesale-order-process" className={section}>
              <h3 className={heading}>Request, review, then approve</h3>
              <ol className="mt-5 list-decimal space-y-4 pl-5 text-sm leading-7 text-[var(--si-muted)]">
                <li>
                  <strong className="text-[var(--si-ink)]">
                    Build a complete carton.
                  </strong>{' '}
                  Select offers, colours and quantities totalling exactly{' '}
                  {CARTON_SIZE}. Enter your name, email and WhatsApp number,
                  then send it for review. If your email already has an account,
                  sign in to continue with that account.
                </li>
                <li>
                  <strong className="text-[var(--si-ink)]">
                    Confirm the requirements.
                  </strong>{' '}
                  We review the requested mix and supplier availability. Give us
                  the delivery city and address, plus any essential variant,
                  colour or packaging requirements, during follow-up. An initial
                  request does not reserve stock or create a payment obligation.
                </li>
                <li>
                  <strong className="text-[var(--si-ink)]">
                    Review the itemised quote.
                  </strong>{' '}
                  Check each model, memory, colour and quantity, the phone
                  total, delivery charge, grand total and any accompanying
                  terms. You receive an email when the quote is ready and can
                  review it in your{' '}
                  <Link
                    href="/dashboard/orders?view=wholesale"
                    className={link}
                  >
                    wholesale requests
                  </Link>
                  .
                </li>
                <li>
                  <strong className="text-[var(--si-ink)]">
                    Request changes or an invoice.
                  </strong>{' '}
                  Ask for changes if the mix or terms need adjustment. When the
                  quote matches your requirements, approve that version and
                  request an invoice. Check the invoice and payment instructions
                  before paying.
                </li>
              </ol>
            </section>

            <section id="wholesale-delivery" className={section}>
              <h3 className={heading}>Delivery to your Nigerian destination</h3>
              <p className={paragraph}>
                Tell us where the carton needs to go so the quote can include
                the applicable delivery charge. A dealer in Lagos and a buyer in
                another state should each check their own destination and
                delivery arrangement. These are China supplier offers; a
                catalogue listing does not mean stock is waiting for immediate
                collection in Lagos.
              </p>
              <p className={paragraph}>
                Ask about the procurement and shipping stages, the estimated
                dispatch and delivery timing, and any collection or address
                requirements. Supplier availability and the requested mix must
                be confirmed first. Read the{' '}
                <Link href="/shipping-policy" className={link}>
                  shipping policy
                </Link>{' '}
                and check the terms accompanying your wholesale quote; a general
                shipping estimate is not a guaranteed end-to-end deadline for
                every carton.
              </p>
            </section>

            <section className={section} aria-labelledby="wholesale-faq-title">
              <h3
                id="wholesale-faq-title"
                className={`${heading} scroll-mt-28`}
              >
                Questions before buying in bulk
              </h3>
              <div className="mt-5 divide-y divide-[var(--si-border)]">
                {[
                  [
                    'Can I order fewer than 20 phones here?',
                    'The carton builder accepts exactly 20 phones. For a smaller requirement, contact us to discuss the appropriate buying route. Do not treat a per-phone wholesale equivalent as an available single-unit price.',
                  ],
                  [
                    'Can I combine two memory options from the same model?',
                    'Yes, you can request separate offers in the same 20-phone carton. Add one row per memory and colour allocation. We still check each exact configuration and quantity with the supplier.',
                  ],
                  [
                    'Is delivery included in the displayed carton price?',
                    'Delivery to your address is confirmed separately in the final quote. Review the delivery charge and grand total before approving the quote and requesting an invoice.',
                  ],
                  [
                    'Does sending a carton request buy or reserve the phones?',
                    'No. Sending it starts a review of your requirements. Supplier stock, the exact mix and the final payable amount must be confirmed before payment.',
                  ],
                ].map(([question, answer]) => (
                  <details key={question} className="py-4">
                    <summary className="cursor-pointer text-sm font-semibold leading-6 text-[var(--si-ink)]">
                      {question}
                    </summary>
                    <p className={paragraph}>{answer}</p>
                  </details>
                ))}
              </div>
              <p className={paragraph}>
                For individual phones, explore the{' '}
                <Link href="/shop/category/phones" className={link}>
                  retail phone shop
                </Link>{' '}
                and{' '}
                <Link href="/shop/phone-prices" className={link}>
                  current model price guides
                </Link>
                . For requirements beyond these offers, see our{' '}
                <Link href="/buy-phones-from-china" className={link}>
                  phone sourcing service
                </Link>
                .
              </p>
              <p className={paragraph}>
                Need help choosing?{' '}
                <Link href="/contact-us" className={link}>
                  Ask about your requirements
                </Link>{' '}
                or return to the{' '}
                <a href="#wholesale-offers" className={link}>
                  current wholesale offers
                </a>
                .
              </p>
            </section>
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-5 rounded-b-[1.75rem] border-t border-[var(--si-border)] bg-[var(--si-canvas)] p-6 sm:px-9">
          <div>
            <h3 className="text-lg font-semibold text-[var(--si-ink)]">
              Ready to choose your {CARTON_SIZE} phones?
            </h3>
            <p className="mt-1 text-sm leading-6 text-[var(--si-muted)]">
              Build your mix and send it for a supplier check and itemised
              quote.
            </p>
          </div>
          <Link
            href="/shop/wholesale/build-carton"
            className="inline-flex min-h-12 items-center justify-center rounded-xl bg-[var(--si-primary)] px-5 py-3 text-sm font-bold text-[var(--si-on-primary)] transition hover:brightness-95"
          >
            Build your carton
          </Link>
        </div>
      </div>
    </section>
  );
}
