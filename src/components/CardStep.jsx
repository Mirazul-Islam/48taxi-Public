import { useEffect, useRef, useState } from 'react';
import { telHref, business } from '../data/site.js';

/* ==========================================================================
   The card box on the booking form (Stripe's Payment Element), styled like the site.
   The booking is already saved in the admin app; this pays for it. Card details go straight to
   Stripe in its own secure frame. The admin app's pay routes answer this page (CORS), the token
   in the pay link is the only key.
   Demo mode, or no card box set up in the admin app: the customer goes to the pay page instead.
   ========================================================================== */

const fmt = (cents, currency = 'cad') =>
  new Intl.NumberFormat('en-CA', { style: 'currency', currency: currency.toUpperCase() }).format(cents / 100);

async function call(url, method = 'GET') {
  const res = await fetch(url, method === 'POST' ? { method, headers: { 'content-type': 'application/json' }, body: '{}' } : undefined);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(data.error || 'Something went wrong.'), { status: res.status });
  return data;
}

export default function CardStep({ payUrl, onPaid }) {
  const box = useRef(null);
  const [pay, setPay] = useState(null); // payment details from the admin app
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [broken, setBroken] = useState('');
  const stripeRef = useRef(null);

  const { origin, token } = (() => {
    try {
      const u = new URL(payUrl);
      return { origin: u.origin, token: u.pathname.split('/pay/')[1] || '' };
    } catch {
      return { origin: '', token: '' };
    }
  })();
  const api = `${origin}/api/pay/${encodeURIComponent(token)}`;

  useEffect(() => {
    let gone = false;
    let unmount = () => {};
    (async () => {
      try {
        const p = await call(api);
        if (gone) return;
        if (p.status === 'paid') return onPaid(p.ref);
        // Demo checkout, or Stripe without the card box: the pay page handles it.
        if (p.mode === 'demo' || !p.card_box) return window.location.assign(payUrl);
        setPay(p);
        const { clientSecret, publishableKey } = await call(`${api}/intent`, 'POST');
        const { loadStripe } = await import('@stripe/stripe-js/pure');
        const stripe = await loadStripe(publishableKey);
        if (gone) return;
        if (!stripe || !box.current) throw new Error('The secure card box couldn’t load.');
        const elements = stripe.elements({
          clientSecret,
          loader: 'never',
          appearance: {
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
          },
        });
        const el = elements.create('payment', { layout: { type: 'tabs', defaultCollapsed: false } });
        el.on('ready', () => { if (!gone) setReady(true); });
        el.on('loaderror', (e) => { if (!gone) setBroken(e.error?.message || 'The secure card box couldn’t load.'); });
        el.mount(box.current);
        unmount = () => el.destroy();
        stripeRef.current = { stripe, elements };
      } catch (e) {
        if (gone) return;
        if (e.status === 409) {
          // Already paid (say, in another tab).
          const p = await call(api).catch(() => null);
          if (p?.status === 'paid') return onPaid(p.ref);
        }
        setBroken(e.message || 'The secure card box couldn’t load.');
      }
    })();
    return () => { gone = true; unmount(); };
  }, [payUrl]); // eslint-disable-line react-hooks/exhaustive-deps

  const submit = async (e) => {
    e.preventDefault();
    const s = stripeRef.current;
    if (!s || busy) return;
    setBusy(true);
    setError('');
    const r = await s.stripe.confirmPayment({
      elements: s.elements,
      redirect: 'if_required',
      confirmParams: { return_url: `${api}/return` },
    });
    if (r.error) {
      // Mistakes in the card fields are shown in the box itself.
      if (r.error.type !== 'validation_error') setError(r.error.message || 'The payment didn’t go through. Please try again.');
      setBusy(false);
      return;
    }
    const p = await call(`${api}/confirm`, 'POST').catch(() => null);
    onPaid(p?.ref || pay?.ref || '');
  };

  if (broken) {
    return (
      <div role="alert" className="rounded-xl border border-red-700/50 bg-red-950/60 p-5 text-red-100">
        <p className="font-semibold">{broken}</p>
        <p className="mt-1">Your booking is saved. <a href={payUrl} className="font-semibold text-red-100 underline">Pay on our secure payment page</a>, or call <a href={telHref} className="font-semibold text-red-100">{business.phone.display}</a>.</p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="card-step rounded-2xl border border-white/10 bg-black/20 p-5 sm:p-6" aria-labelledby="card-step-title">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h3 id="card-step-title" className="text-lg font-semibold text-ink">Pay for your ride</h3>
        {pay && <p className="text-2xl font-semibold tabular-nums text-ink">{fmt(pay.amount_cents, pay.currency)}</p>}
      </div>
      <p className="mt-1 text-sm text-ink-3">
        {pay ? <>Booking <b className="text-ink-2">{pay.ref}</b> is saved. It’s confirmed as soon as it’s paid.</> : 'Getting the secure card box ready…'}
      </p>
      {pay && pay.mode === 'test' && (
        <p className="mt-3 rounded-lg border border-amber-500/40 bg-amber-950/40 px-3 py-2 text-sm text-amber-100">
          <b>Test mode:</b> no real money moves. Use card 4242 4242 4242 4242, any future date and any CVC.
        </p>
      )}

      <div className={`relative mt-5 ${ready ? '' : 'min-h-[13rem]'}`}>
        {!ready && <div className="absolute inset-0 animate-pulse rounded-xl bg-white/5" aria-hidden="true" />}
        <div ref={box} className={ready ? '' : 'opacity-0'} />
      </div>

      {error && <p role="alert" className="mt-4 rounded-xl border border-red-700/50 bg-red-950/60 px-4 py-3 text-sm text-red-100">{error}</p>}

      <button type="submit" disabled={!ready || busy} className="btn-primary mt-5 w-full disabled:opacity-60">
        {busy ? 'Paying…' : pay ? `Pay ${fmt(pay.amount_cents, pay.currency)}` : 'Pay'}
      </button>
      <p className="mt-3 flex items-start justify-center gap-1.5 text-center text-xs text-ink-3">
        <span aria-hidden="true">🔒</span>
        <span>Secure payment by Stripe. Your card is kept on file for extras on this ride, like waiting time.</span>
      </p>
    </form>
  );
}
