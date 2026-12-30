import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { telHref, business } from '../data/site.js';
import { Icon } from './ui.jsx';

/* ==========================================================================
   Paying by card on the booking form (Stripe's Payment Element), styled like the site.
   Card details go straight to Stripe in its own secure frame.

   InlineCard: the card box inside the form, before the booking exists. One button books and
     pays: the card is checked, the admin app keeps the details, then the card is held. Only then
     does the office get the booking.
   CardStep: the card isn't held yet, so it isn't booked (the charge failed, or the card box wasn't
     available in the form). Pays for that booking.

   This site's /api/pay/<token> (netlify/functions/pay.mjs) passes these calls to the admin app, so
   the browser never needs the admin app's own address, which some networks block. The token in
   the pay link is the only key. Demo mode, or no publishable key in the admin app: the customer goes to the
   admin app's payment page instead.
   ========================================================================== */

export const fmt = (cents, currency = 'cad') =>
  new Intl.NumberFormat('en-CA', { style: 'currency', currency: currency.toUpperCase() }).format(cents / 100);

export async function call(url, method = 'GET', body = {}) {
  const send = () => fetch(url, method === 'POST' ? { method, headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) } : undefined);
  // A dropped connection: one more try (these calls are safe to repeat), then a message people can act on.
  const res = await send()
    .catch(() => new Promise((done) => { setTimeout(done, 1500); }).then(send))
    .catch(() => { throw new Error('We couldn’t connect to our payment system. Check your internet connection and try again.'); });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(data.error || 'Something went wrong.'), { status: res.status });
  return data;
}

/** The pay routes for a pay link, on this site. */
function payApi(payUrl) {
  try {
    const u = new URL(payUrl);
    // https://48taxi.co/pay/?t=<token>, or the admin app's own /pay/<token>.
    return `${window.location.origin}/api/pay/${encodeURIComponent(u.searchParams.get('t') || u.pathname.split('/pay/')[1] || '')}`;
  } catch {
    return '';
  }
}

const APPEARANCE = {
  theme: 'night',
  variables: {
    colorPrimary: '#FD9800',
    colorBackground: '#1B0F08',
    colorText: '#F3EEE9',
    colorTextSecondary: '#BCAEA2',
    colorTextPlaceholder: '#9C8E83',
    colorDanger: '#FCA5A5',
    colorIcon: '#BCAEA2',
    fontFamily: '"Inter Variable", Inter, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
    fontSizeBase: '16px',
    borderRadius: '12px',
    spacingUnit: '4px',
  },
  rules: {
    '.Input': { border: '1px solid rgba(255, 255, 255, 0.15)', boxShadow: 'none', padding: '13px 16px' },
    '.Input:focus': { borderColor: '#FD9800', boxShadow: '0 0 0 4px rgba(253, 152, 0, 0.15)' },
    '.Input--invalid': { borderColor: '#FCA5A5', boxShadow: 'none' },
    '.Label': { fontWeight: '600', color: '#DCCFC3' },
    '.Tab': { border: '1px solid rgba(255, 255, 255, 0.15)', backgroundColor: '#1B0F08', boxShadow: 'none' },
    '.Tab:hover': { borderColor: 'rgba(255, 255, 255, 0.3)' },
    '.Tab--selected, .Tab--selected:hover': { borderColor: '#FD9800', boxShadow: '0 0 0 1px #FD9800' },
  },
};
// Must match the admin app's payment intents (allowed_payment_method_types). Cards include Apple Pay and Google Pay.
const METHODS = ['card'];

async function mountBox(publishableKey, node, options, onReady, onBroken) {
  const { loadStripe } = await import('@stripe/stripe-js/pure');
  const stripe = await loadStripe(publishableKey);
  if (!stripe || !node) throw new Error('The secure card box couldn’t load.');
  const elements = stripe.elements({ loader: 'never', appearance: APPEARANCE, ...options });
  const el = elements.create('payment', {
    layout: { type: 'tabs', defaultCollapsed: false },
    // Link's sign-up asks for the name, email and phone again, right under our own fields.
    wallets: { link: 'never' },
  });
  el.on('ready', onReady);
  el.on('loaderror', (e) => onBroken(e.error?.message || 'The secure card box couldn’t load.'));
  el.mount(node);
  return { stripe, elements, destroy: () => el.destroy() };
}

/** Tells the office why a card didn't go through (shown on the booking in the admin app). Best effort. */
function reportFailure(api, error) {
  if (!api) return;
  const body = JSON.stringify({ message: String(error?.message || error || '').slice(0, 300), code: error?.decline_code || error?.code || '', type: error?.type || '' });
  fetch(`${api}/failed`, { method: 'POST', headers: { 'content-type': 'application/json' }, body, keepalive: true }).catch(() => {});
}

/** Puts the hold on the card (or pays) for the booking behind a pay link, with the card in the box. */
async function chargeBooking({ stripe, elements }, api) {
  const { clientSecret } = await call(`${api}/intent`, 'POST');
  let r;
  try {
    r = await stripe.confirmPayment({
      elements,
      clientSecret,
      redirect: 'if_required',
      confirmParams: { return_url: `${api}/return` },
    });
  } catch (e) {
    reportFailure(api, e);
    throw e;
  }
  if (r.error) {
    if (r.error.type !== 'validation_error') reportFailure(api, r.error);
    return { ok: false, validation: r.error.type === 'validation_error', message: r.error.message || 'The payment didn’t go through.' };
  }
  const p = await call(`${api}/confirm`, 'POST').catch(() => null);
  return { ok: true, ref: p?.ref || '' };
}

function TestNote() {
  return (
    <p className="rounded-lg border border-amber-500/40 bg-amber-950/40 px-3 py-2 text-sm text-amber-100">
      <b>Test mode:</b> no real money moves. Use card 4242 4242 4242 4242, any future date and any CVC.
    </p>
  );
}

function BoxSlot({ ready, slot }) {
  return (
    <div className={`relative ${ready ? '' : 'min-h-[13rem]'}`}>
      {!ready && <div className="absolute inset-0 animate-pulse rounded-xl bg-white/5" aria-hidden="true" />}
      <div ref={slot} className={ready ? '' : 'opacity-0'} />
    </div>
  );
}

/* ---------- the card box inside the booking form ---------- */

let configPromise = null;
const payConfig = () =>
  (configPromise ??= fetch('/api/pay-config').then((r) => (r.ok ? r.json() : {})).catch(() => ({})));

/**
 * Card box for the form. `amount` is in cents. Through the ref the form calls:
 *  - active(): the box is shown and ready;
 *  - check(): checks the card fields (and opens Apple Pay / Google Pay); false if something's missing;
 *  - charge(payUrl): pays the saved booking → { ok, ref } or { ok: false, message }.
 * When the box can't be used (demo mode, no key, admin unreachable) it shows `fallback` instead.
 */
export const InlineCard = forwardRef(function InlineCard({ amount, fallback }, ref) {
  const slot = useRef(null);
  const box = useRef(null);
  const [mode, setMode] = useState(null);
  const [state, setState] = useState('loading'); // loading | ready | off
  const cents = Math.round(amount);

  useEffect(() => {
    let gone = false;
    (async () => {
      const cfg = await payConfig();
      if (gone) return;
      if (!cfg.publishableKey || cfg.mode === 'demo' || !cfg.mode) return setState('off');
      setMode(cfg.mode);
      try {
        const b = await mountBox(
          cfg.publishableKey,
          slot.current,
          // Website bookings are holds: the card is checked and the money set aside, then charged
          // when the office accepts. Must match the admin app's payment intents (capture_method).
          { mode: 'payment', amount: cents, currency: 'cad', setupFutureUsage: 'off_session', captureMethod: 'manual', allowedPaymentMethodTypes: METHODS },
          () => { if (!gone) setState('ready'); },
          () => { if (!gone) setState('off'); },
        );
        if (gone) return b.destroy();
        box.current = b;
      } catch {
        if (!gone) setState('off');
      }
    })();
    return () => { gone = true; box.current?.destroy(); box.current = null; };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (box.current && cents > 0) box.current.elements.update({ amount: cents });
  }, [cents]);

  useImperativeHandle(ref, () => ({
    active: () => state === 'ready' && !!box.current,
    async check() {
      if (state !== 'ready' || !box.current) return true;
      const { error } = await box.current.elements.submit();
      return !error;
    },
    async charge(payUrl, amountCents) {
      if (state !== 'ready' || !box.current) return { ok: false, skipped: true };
      try {
        // The booking system has the final say on the amount (say, a promo code changed it).
        if (Number.isInteger(amountCents) && amountCents > 0 && amountCents !== cents) {
          box.current.elements.update({ amount: amountCents });
          // Stripe wants the card box checked again after a change, or the payment is refused.
          const { error } = await box.current.elements.submit();
          if (error) return { ok: false, validation: error.type === 'validation_error', message: error.message };
        }
        return await chargeBooking(box.current, payApi(payUrl));
      } catch (e) {
        return { ok: false, message: e.message || 'The payment didn’t go through.' };
      }
    },
  }), [state, cents]);

  if (state === 'off') return fallback;
  return (
    <div className="mt-4 border-t border-line pt-4">
      <p className="flex items-center gap-2 font-semibold text-ink">
        <Icon name="lock" className="h-4 w-4 text-brand-700" /> Secure your booking with a card
      </p>
      <p className="mt-1 text-sm text-ink-3">
        We place a hold of {fmt(cents)} on your card when you book. <b className="text-ink-2">You’re only charged once we confirm your ride</b>,
        usually within minutes; if we can’t take it, the hold is released. Your card stays on file for extras like waiting time (we email you each time).
      </p>
      {mode === 'test' && <div className="mt-3"><TestNote /></div>}
      <div className="mt-4">
        <BoxSlot ready={state === 'ready'} slot={slot} />
      </div>
      <p className="mt-3 text-xs text-ink-3">Secure payment by Stripe. We never see your full card number.</p>
    </div>
  );
});

/** Shown once the card is held. `bookingRef` is 'received' when the booking number isn't known. */
export function PaidNotice({ bookingRef }) {
  return (
    <div role="status" className="rounded-xl border border-green-700/50 bg-green-950/60 p-5">
      <p className="font-semibold text-green-100">Booking request sent. Thank you!</p>
      <p className="mt-1 text-green-100">{bookingRef !== 'received' && <>Your booking number is <b>{bookingRef}</b>. </>}Your card is held, not charged: we’ll confirm your ride shortly by your preferred contact method, and only charge your card once it’s confirmed. If we can’t take it, the hold is released.</p>
      {bookingRef !== 'received' && <p className="mt-2 text-green-100"><Link to={`/my-reservation/?ref=${encodeURIComponent(bookingRef)}`} className="font-semibold text-green-100">Check, reschedule or cancel this ride</Link></p>}
      <button type="button" className="mt-3 text-sm font-semibold text-green-100 underline" onClick={() => window.location.assign(window.location.pathname)}>Book another ride</button>
    </div>
  );
}

/* ---------- paying for a booking that's already saved ---------- */

export default function CardStep({ payUrl, onPaid, initialError = '' }) {
  const slot = useRef(null);
  const box = useRef(null);
  const [pay, setPay] = useState(null); // payment details from the admin app
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(initialError);
  const [broken, setBroken] = useState('');
  const [attempt, setAttempt] = useState(0);
  const api = payApi(payUrl);

  useEffect(() => {
    let gone = false;
    (async () => {
      try {
        const p = await call(api);
        if (gone) return;
        if (p.status === 'paid' || p.status === 'authorized') return onPaid(p.ref);
        // Demo checkout, or Stripe without the card box: the pay page handles it.
        if (p.mode === 'demo' || !p.card_box) return window.location.assign(p.page || payUrl);
        setPay(p);
        const { clientSecret, publishableKey } = await call(`${api}/intent`, 'POST');
        if (gone) return;
        const b = await mountBox(publishableKey, slot.current, { clientSecret }, () => { if (!gone) setReady(true); }, (m) => { if (!gone) setBroken(m); });
        if (gone) return b.destroy();
        box.current = b;
      } catch (e) {
        if (gone) return;
        if (e.status === 409) {
          // Already paid (say, in another tab).
          const p = await call(api).catch(() => null);
          if (p?.status === 'paid' || p?.status === 'authorized') return onPaid(p.ref);
        }
        setBroken(e.message || 'The secure card box couldn’t load.');
      }
    })();
    return () => { gone = true; box.current?.destroy(); box.current = null; };
  }, [payUrl, attempt]); // eslint-disable-line react-hooks/exhaustive-deps

  const submit = async (e) => {
    e.preventDefault();
    if (!box.current || busy) return;
    setBusy(true);
    setError('');
    const r = await chargeBooking(box.current, api).catch((err) => ({ ok: false, message: err.message }));
    if (r.ok) return onPaid(r.ref || pay?.ref || '');
    // Mistakes in the card fields are shown in the box itself.
    if (!r.validation) setError(r.message);
    setBusy(false);
  };

  if (broken) {
    return (
      <div role="alert" className="rounded-xl border border-red-700/50 bg-red-950/60 p-5 text-red-100">
        <p className="font-semibold">{broken}</p>
        <button type="button" onClick={() => { setBroken(''); setError(''); setReady(false); setAttempt((n) => n + 1); }} className="btn-primary mt-3">Try again</button>
        <p className="mt-3">{pay?.hold ? 'Your ride isn’t booked yet, and you haven’t been charged.' : 'You haven’t been charged.'} You can also <a href={pay?.page || payUrl} className="font-semibold text-red-100 underline">pay on our secure payment page</a>, or call <a href={telHref} className="font-semibold text-red-100">{business.phone.display}</a>.</p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="card-step rounded-2xl border border-white/10 bg-black/20 p-5 sm:p-6" aria-labelledby="card-step-title">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h3 id="card-step-title" className="text-lg font-semibold text-ink">{pay?.hold ? 'Secure your booking' : pay?.kind === 'tip' ? 'Tip your driver' : 'Pay by card'}</h3>
        {pay && <p className="text-2xl font-semibold tabular-nums text-ink">{fmt(pay.amount_cents, pay.currency)}</p>}
      </div>
      <p className="mt-1 text-sm text-ink-3">
        {!pay ? 'Getting the secure card box ready…' : pay.hold
          ? <><b className="text-ink-2">Your ride isn’t booked until your card goes through.</b> We hold {fmt(pay.amount_cents, pay.currency)} on your card and only charge it once we confirm your ride.</>
          : pay.kind === 'tip' ? <>For your ride <b className="text-ink-2">{pay.ref}</b>. Thank you!</> : <>For booking <b className="text-ink-2">{pay.ref}</b>.</>}
      </p>
      {pay && pay.mode === 'test' && <div className="mt-3"><TestNote /></div>}

      {error && <p role="alert" className="mt-4 rounded-xl border border-red-700/50 bg-red-950/60 px-4 py-3 text-sm text-red-100">{error}</p>}

      <div className="mt-5">
        <BoxSlot ready={ready} slot={slot} />
      </div>

      <button type="submit" disabled={!ready || busy} className="btn-primary mt-5 w-full disabled:opacity-60">
        {busy ? 'One moment…' : !pay ? 'Pay' : pay.hold ? `Hold ${fmt(pay.amount_cents, pay.currency)} on my card` : `Pay ${fmt(pay.amount_cents, pay.currency)}`}
      </button>
      <p className="mt-3 flex items-start justify-center gap-1.5 text-center text-xs text-ink-3">
        <Icon name="lock" className="h-3.5 w-3.5 flex-none" />
        <span>Secure payment by Stripe.{pay?.kind === 'tip' ? '' : ' Your card is kept on file for extras on this ride, like waiting time.'}</span>
      </p>
    </form>
  );
}
