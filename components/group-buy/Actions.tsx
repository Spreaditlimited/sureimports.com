'use client';
import { useState, useEffect, useId } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Lightbulb, Check, ThumbsUp, Minus, Plus } from 'lucide-react';
import styles from './group-buy.module.css';
import { money, RESELLER_LOT_SIZE } from '@/lib/group-buy/policy';
async function post(action: string, body: unknown) {
  const r = await fetch('/api/group-buy/' + action, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  });
  const data = await r.json();
  if (!r.ok) throw Error(data.error || 'Please try again.');
  return data.data;
}
export function SuggestProduct({ signedIn }: { signedIn: boolean }) {
  const router = useRouter(),
    [open, setOpen] = useState(false),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(''),
    [done, setDone] = useState(false);
  if (!signedIn)
    return (
      <Button asChild>
        <a
          href={
            '/auth/login?next=' +
            encodeURIComponent('/dashboard/group-buy?tab=board')
          }
        >
          Sign in to suggest a product
        </a>
      </Button>
    );
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Lightbulb size={17} /> Suggest a product
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>What should we buy together?</DialogTitle>
          <DialogDescription>
            Share one product. Sure Imports checks suggestions before they
            appear on the board.
          </DialogDescription>
        </DialogHeader>
        {done ? (
          <div className={styles.empty}>
            <Check />
            <h2>Your idea is in!</h2>
            <p>
              We’ll review it for the board. Supporting an idea does not commit
              anyone to paying.
            </p>
            <Button onClick={() => setOpen(false)}>Done</Button>
          </div>
        ) : (
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              setBusy(true);
              setError('');
              try {
                const f = new FormData(e.currentTarget);
                await post('suggest', Object.fromEntries(f));
                setDone(true);
                router.refresh();
              } catch (e) {
                setError((e as Error).message);
              } finally {
                setBusy(false);
              }
            }}
            className={styles.fields}
          >
            <label>
              Product name
              <input
                required
                name="title"
                maxLength={120}
                placeholder="For example, a rechargeable desk fan"
              />
            </label>
            <label>
              Product link
              <input
                required
                name="productUrl"
                type="url"
                maxLength={1000}
                placeholder="https://…"
              />
              <span>
                A supplier or product page helps us find the exact item and its
                MOQ.
              </span>
            </label>
            <label>
              What makes it worth buying?
              <textarea
                required
                name="description"
                maxLength={1200}
                rows={4}
                placeholder="Tell us what you like, who it is for and any important specifications."
              />
            </label>
            {error && (
              <p role="alert" className={styles.error}>
                {error}
              </p>
            )}
            <Button disabled={busy} type="submit">
              {busy ? 'Sending your idea…' : 'Submit for review'}
            </Button>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
export function SupportIdea({
  id,
  value,
  signedIn,
  invite,
}: {
  id: string;
  value: number;
  signedIn: boolean;
  invite?: { title: string; path: string };
}) {
  const [q, setQ] = useState(value || RESELLER_LOT_SIZE),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(''),
    router = useRouter();
  if (!signedIn)
    return (
      <Button asChild variant="outline">
        <a
          href={
            '/auth/login?next=' +
            encodeURIComponent('/dashboard/group-buy?tab=board')
          }
        >
          Support this idea
        </a>
      </Button>
    );
  return (
    <div>
      <form
        className={`${styles.support} ${invite ? styles.supportCampaign : ''}`}
        onSubmit={async (e) => {
          e.preventDefault();
          setBusy(true);
          setError('');
          try {
            await post('support', { id, quantity: q });
            router.refresh();
          } catch (e) {
            setError((e as Error).message);
          } finally {
            setBusy(false);
          }
        }}
      >
        <label>
          Units I would stock
          <Input
            aria-label="Quantity I might buy"
            type="number"
            min={RESELLER_LOT_SIZE}
            step={RESELLER_LOT_SIZE}
            max={1000000}
            required
            value={q}
            onChange={(e) => setQ(Number(e.target.value))}
          />
        </label>
        <div className={invite ? styles.supportButtons : styles.supportButton}>
          <Button
            disabled={busy}
            variant={value ? 'secondary' : 'outline'}
            type="submit"
          >
            <ThumbsUp size={16} />
            {value ? 'Update interest' : 'I’m interested'}
          </Button>
          {invite && <ShareGroup title={invite.title} path={invite.path} />}
        </div>
      </form>
      {value > 0 && (
        <Button
          size="sm"
          variant="link"
          disabled={busy}
          onClick={async () => {
            setBusy(true);
            try {
              await post('support', { id, quantity: 0 });
              router.refresh();
            } catch (e) {
              setError((e as Error).message);
            } finally {
              setBusy(false);
            }
          }}
        >
          Remove my interest
        </Button>
      )}
      {error && (
        <p role="alert" className={styles.error}>
          {error}
        </p>
      )}
    </div>
  );
}
export function JoinCampaign({
  campaign,
  signedIn,
  enabled,
}: {
  campaign: any;
  signedIn: boolean;
  enabled: boolean;
}) {
  const [q, setQ] = useState<number | ''>(campaign.minimumPerOrder),
    [variant, setVariant] = useState(campaign.variants[0]),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(''),
    [reference, setReference] = useState(''),
    [simulation, setSimulation] = useState(false),
    router = useRouter();
  const optionId = useId();
  const quantityId = useId();
  const quantity = Number(q);
  const validQuantity =
    q !== '' &&
    Number.isInteger(quantity) &&
    quantity >= campaign.minimumPerOrder &&
    quantity <= campaign.maximumQuantity &&
    quantity % campaign.quantityStep === 0;
  if (campaign.status !== 'OPEN' || new Date(campaign.closesAt) <= new Date())
    return (
      <div className={styles.buybox}>
        <h2 className="text-lg font-semibold">
          Orders for this group are closed
        </h2>
        <p className="mt-2 text-sm">
          If you joined, follow your purchase in My Group Buys. We will update
          it as the batch progresses.
        </p>
        <Button className="mt-4" variant="outline" asChild>
          <a href="/dashboard/group-buy?tab=purchases">My purchases</a>
        </Button>
      </div>
    );
  return (
    <div className={styles.buybox}>
      <form
        className={styles.fields}
        onSubmit={async (e) => {
          e.preventDefault();
          setBusy(true);
          setError('');
          try {
            const storage =
              'group-buy-checkout:' + campaign.id + ':' + q + ':' + variant;
            let key = sessionStorage.getItem(storage);
            if (!key) {
              key = crypto.randomUUID();
              sessionStorage.setItem(storage, key);
            }
            const result = await post('checkout', {
              campaignId: campaign.id,
              quantity: q,
              variant,
              requestKey: key,
            });
            setReference(result.reference);
            if (result.simulation) setSimulation(true);
            else if (result.url) window.location.assign(result.url);
            else router.push('/dashboard/group-buy?tab=purchases');
          } catch (e) {
            setError((e as Error).message);
          } finally {
            setBusy(false);
          }
        }}
      >
        <div
          className={styles.orderTotal}
          aria-live="polite"
          aria-atomic="true"
        >
          <span>Total for your quantity</span>
          <strong>
            {validQuantity ? money(quantity * campaign.unitPriceMinor) : '—'}
          </strong>
          <p>
            {validQuantity
              ? `${quantity} ${quantity === 1 ? 'unit' : 'units'} × ${money(campaign.unitPriceMinor)}`
              : 'Enter a valid quantity to see your total'}
          </p>
        </div>
        <div className={styles.orderFields}>
          <div className={styles.optionField}>
            <label htmlFor={optionId}>Choose your option</label>
            <Select value={variant} onValueChange={setVariant} disabled={busy}>
              <SelectTrigger id={optionId} className={styles.orderSelect}>
                <SelectValue placeholder="Select an option" />
              </SelectTrigger>
              <SelectContent>
                {campaign.variants.map((v: string) => (
                  <SelectItem key={v} value={v}>
                    {v}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className={styles.quantityField}>
            <div className={styles.quantityHeading}>
              <label htmlFor={quantityId}>How many would you like?</label>
            </div>
            <div className={styles.quantityRow}>
              <div className={styles.quantityStepper}>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label="Decrease quantity"
                  disabled={busy || quantity <= campaign.minimumPerOrder}
                  onClick={() =>
                    setQ(
                      Math.max(
                        campaign.minimumPerOrder,
                        quantity - campaign.quantityStep,
                      ),
                    )
                  }
                >
                  <Minus size={17} />
                </Button>
                <input
                  // The shared field boundary belongs to the whole quantity stepper.
                  data-si-unstyled
                  id={quantityId}
                  aria-describedby={quantityId + '-hint'}
                  aria-invalid={q !== '' && !validQuantity}
                  required
                  type="number"
                  inputMode="numeric"
                  min={campaign.minimumPerOrder}
                  max={campaign.maximumQuantity}
                  step={campaign.quantityStep}
                  value={q}
                  disabled={busy}
                  onChange={(e) =>
                    setQ(e.target.value === '' ? '' : Number(e.target.value))
                  }
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label="Increase quantity"
                  disabled={
                    busy ||
                    quantity + campaign.quantityStep > campaign.maximumQuantity
                  }
                  onClick={() =>
                    setQ(
                      q === ''
                        ? campaign.minimumPerOrder
                        : Math.min(
                            campaign.maximumQuantity,
                            quantity + campaign.quantityStep,
                          ),
                    )
                  }
                >
                  <Plus size={17} />
                </Button>
              </div>
              <p id={quantityId + '-hint'} className={styles.quantityHint}>
                Minimum {campaign.minimumPerOrder}{' '}
                {campaign.minimumPerOrder === 1 ? 'unit' : 'units'}
                {campaign.quantityStep > 1 && (
                  <> · Order in multiples of {campaign.quantityStep}</>
                )}
              </p>
            </div>
          </div>
        </div>
        <div className={styles.orderSubmit}>
          {signedIn ? (
            <Button
              className={styles.joinButton}
              size="lg"
              disabled={
                busy ||
                !validQuantity ||
                !enabled ||
                new Date(campaign.closesAt) <= new Date() ||
                campaign.status !== 'OPEN'
              }
              type="submit"
            >
              {busy
                ? 'Reserving your quantity…'
                : campaign.status !== 'OPEN' ||
                    new Date(campaign.closesAt) <= new Date()
                  ? 'Orders closed'
                  : !enabled
                    ? 'Purchases paused'
                    : 'Join and pay'}
            </Button>
          ) : (
            <Button asChild className={styles.joinButton} size="lg">
              <a
                href={
                  '/auth/login?next=' +
                  encodeURIComponent('/dashboard/group-buy/' + campaign.slug)
                }
              >
                Sign in to join
              </a>
            </Button>
          )}
        </div>
        <p className={styles.orderTerms}>
          Shipping and clearing to Lagos included. Onward delivery is extra. A
          full refund becomes available if the paid target is missed.
        </p>
        {error && (
          <p role="alert" className={styles.error}>
            {error}
          </p>
        )}
      </form>
      {reference && (
        <p className="mt-3 break-all text-xs text-muted-foreground">
          Payment reference: {reference}
        </p>
      )}
      {simulation && (
        <div className={styles.notice}>
          <p>Isolated demonstration only. No money will move.</p>
          <Button
            className="mt-3"
            disabled={busy}
            onClick={async () => {
              setBusy(true);
              try {
                await post('simulate', { reference });
                sessionStorage.removeItem('group-buy-checkout:' + campaign.id);
                router.push('/dashboard/group-buy?tab=purchases');
              } catch (e) {
                setError((e as Error).message);
              } finally {
                setBusy(false);
              }
            }}
          >
            Simulate successful payment
          </Button>
        </div>
      )}
    </div>
  );
}
export function PurchaseActions({
  purchase,
  simulation = false,
}: {
  purchase: any;
  simulation?: boolean;
}) {
  const [busy, setBusy] = useState(false),
    [message, setMessage] = useState(''),
    [cancelOpen, setCancelOpen] = useState(false),
    router = useRouter();
  async function run(action: string) {
    setBusy(true);
    setMessage('');
    try {
      const result = await post(action, {
        reference: purchase.reference,
        id: purchase.id,
      });
      if (result?.url) window.location.assign(result.url);
      else {
        setMessage(
          action === 'cancel'
            ? 'Your cancellation is saved. Any refund is available in Refunds.'
            : result?.paidAt
              ? 'Payment confirmed.'
              : 'Payment is still awaiting confirmation. Do not pay again if you were charged.',
        );
        router.refresh();
      }
    } catch (e) {
      setMessage((e as Error).message);
    } finally {
      setBusy(false);
      setCancelOpen(false);
    }
  }
  return (
    <div>
      <div className={styles.actions}>
        {!purchase.paidAt && (
          <>
            <Button
              variant="outline"
              disabled={busy}
              onClick={() => run('verify')}
            >
              Check payment
            </Button>
            {new Date(purchase.expiresAt) > new Date() &&
              purchase.status === 'RESERVED' && (
                <Button
                  disabled={busy}
                  onClick={() => run(simulation ? 'simulate' : 'resume')}
                >
                  {simulation ? 'Simulate payment' : 'Continue payment'}
                </Button>
              )}
          </>
        )}
        {purchase.paidAt && (
          <Button variant="outline" asChild>
            <a href={'/dashboard/group-buy/receipt/' + purchase.id}>
              View receipt
            </a>
          </Button>
        )}
        {purchase.refundId && (
          <Button asChild>
            <a href="/dashboard/refunds">View refund</a>
          </Button>
        )}
        {['PAID', 'RESERVED'].includes(purchase.status) &&
          purchase.campaignStatus === 'OPEN' &&
          new Date(purchase.closesAt) > new Date() && (
            <Button
              variant="ghost"
              disabled={busy}
              onClick={() => setCancelOpen(true)}
            >
              Cancel my purchase
            </Button>
          )}
      </div>
      {message && (
        <p role="status" className={styles.notice}>
          {message}
        </p>
      )}
      <Dialog open={cancelOpen} onOpenChange={setCancelOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Cancel this group purchase?</DialogTitle>
            <DialogDescription>
              Your quantity will leave the group. If you paid, the full amount
              will become available through the existing refund options.
            </DialogDescription>
          </DialogHeader>
          <div className={styles.actions}>
            <Button variant="outline" onClick={() => setCancelOpen(false)}>
              Keep my purchase
            </Button>
            <Button disabled={busy} onClick={() => run('cancel')}>
              Confirm cancellation
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
export function ShareGroup({ title, path }: { title: string; path?: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <Button
      type="button"
      variant="outline"
      onClick={async () => {
        try {
          const url = path
            ? new URL(path, window.location.origin).href
            : window.location.href;
          if (navigator.share) await navigator.share({ title, url });
          else {
            await navigator.clipboard.writeText(url);
            setCopied(true);
          }
        } catch {}
      }}
    >
      {copied ? 'Link copied' : 'Invite someone'}
    </Button>
  );
}
export function PaymentReturn({ reference }: { reference?: string }) {
  const [message, setMessage] = useState(
      reference ? 'Checking your payment…' : '',
    ),
    router = useRouter();
  useEffect(() => {
    if (!reference || !/^GB_[a-f0-9-]{36}$/.test(reference)) return;
    let active = true;
    post('verify', { reference })
      .then((result) => {
        if (active) {
          setMessage(
            result.paidAt
              ? 'Payment received. Your purchase is saved below.'
              : 'Your payment is awaiting confirmation. Do not pay again if you were charged.',
          );
          router.refresh();
        }
      })
      .catch((e) => {
        if (active) setMessage(e.message);
      });
    return () => {
      active = false;
    };
  }, [reference, router]);
  return message ? (
    <div role="status" className={styles.notice}>
      {message}
    </div>
  ) : null;
}
export function PrintReceipt() {
  return (
    <Button className="print:hidden" onClick={() => window.print()}>
      Print / save as PDF
    </Button>
  );
}
