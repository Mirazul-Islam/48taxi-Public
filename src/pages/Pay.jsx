import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PageHero, Icon } from '../components/ui.jsx';
import CardStep, { call, fmt } from '../components/CardStep.jsx';
import { business, telHref } from '../data/site.js';

/* The pages behind links the admin app sends customers: /pay/?t=<token> (a payment) and
   /tip/?t=<token> (tip the driver after a ride). They live here, not on the admin app's own
   address, because some networks block *.netlify.app. The token is the only key. */

const when = (iso) => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Halifax', weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' }).format(new Date(iso));

/** Loads /api/<kind>/<token> for the token in the address. */
function useLink(kind) {
  const [token, setToken] = useState('');
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const load = useCallback(async (t) => {
    setError('');
    if (!/^[\w-]{16,64}$/.test(t)) return setError('This link isn’t complete. Please open it again from our message.');
    try { setData(await call(`/api/${kind}/${t}`)); } catch (e) { setError(e.message); }
  }, [kind]);
  useEffect(() => {
    const t = new URLSearchParams(window.location.search).get('t') || '';
    setToken(t);
    load(t);
  }, [load]);
  return { token, data, error, reload: () => load(token) };
}

function Shell({ path, eyebrow, title, children }) {
  return (
    <>
      <PageHero path={path} eyebrow={eyebrow} title={title} actions={false} compact />
      <section className="py-5 sm:py-10"><div className="wrap"><div className="max-w-xl space-y-5">
        {children}
        <p className="text-sm text-ink-3">Questions? Call <a href={telHref}>{business.phone.display}</a>.</p>
      </div></div></section>
    </>
  );
}

const Loading = () => <div className="h-64 animate-pulse rounded-2xl bg-white/5" role="status" aria-label="Loading" />;
const Problem = ({ text, retry }) => (
  <div role="alert" className="rounded-xl border border-red-700/50 bg-red-950/60 p-5 text-red-100">
    <p className="font-semibold">{text}</p>
    <button type="button" onClick={retry} className="btn-primary mt-3">Try again</button>
  </div>
);
const Done = ({ title, children }) => (
  <div role="status" className="card flex gap-3 p-5 sm:p-6">
    <Icon name="check" className="mt-1 h-5 w-5 flex-none text-green-300" />
    <div><h2 className="text-lg font-semibold">{title}</h2><p className="mt-1 text-ink-2">{children}</p></div>
  </div>
);

export function PayPage() {
  const { token, data: p, error, reload } = useLink('pay');
  const amount = p && fmt(p.amount_cents, p.currency);
  const open = p && (p.status === 'pending' || p.status === 'failed');
  return (
    <Shell path="/pay/" eyebrow="Secure payment" title="Pay for your ride">
      {error ? <Problem text={error} retry={reload} /> : !p ? <Loading /> : (
        <>
          <div className="card p-5 sm:p-6">
            <p className="flex items-baseline justify-between gap-4 font-semibold"><span>{p.kind === 'booking' ? 'Booking' : `${p.reason || 'Extra charge'} · booking`} {p.ref}</span><span className="text-2xl tabular-nums">{amount}</span></p>
            <p className="mt-2 text-ink-2">{when(p.pickup_at)}</p>
            <p className="mt-1 text-sm text-ink-3">{p.pickup}{p.dropoff ? ` to ${p.dropoff}` : ''}</p>
          </div>
          {p.status === 'paid' && <Done title="Payment received">{amount}{p.card_label ? ` paid with ${p.card_label}` : ''}. Thank you!</Done>}
          {p.status === 'authorized' && <Done title="Card held. Nothing charged yet">{amount} is held{p.card_label ? ` on ${p.card_label}` : ''}. We charge it once we confirm your ride, and we’ll email you. If we can’t take it, the hold is released. <Link to={`/my-reservation/?ref=${encodeURIComponent(p.ref)}`}>See my reservation</Link></Done>}
          {p.status === 'refunded' && <Done title="Refunded">This payment was refunded.</Done>}
          {p.status === 'partially_refunded' && <Done title="Partly refunded">Part of this payment was refunded.</Done>}
          {p.status === 'cancelled' && <Done title="Nothing to pay">This payment link was cancelled.</Done>}
          {open && <CardStep payUrl={`${window.location.origin}/pay/?t=${token}`} onPaid={reload} initialError={p.status === 'failed' ? p.error || '' : ''} />}
        </>
      )}
    </Shell>
  );
}

const AMOUNTS = [500, 1000, 1500, 2000];

export function TipPage() {
  const { token, data: t, error, reload } = useLink('tip');
  const [picked, setPicked] = useState(1000);
  const [other, setOther] = useState('');
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState('');
  const cents = picked === 'other' ? (/^\d+(\.\d{1,2})?$/.test(other.trim()) ? Math.round(Number(other) * 100) : 0) : picked;
  const driver = t?.driver || 'your driver';
  const go = async (e) => {
    e.preventDefault();
    setBusy(true);
    setProblem('');
    try {
      // The booking system checks the amount and answers with the payment link.
      window.location.assign((await call(`/api/tip/${token}`, 'POST', { amount_cents: cents })).url);
    } catch (err) {
      setProblem(err.message);
      setBusy(false);
    }
  };
  const choice = (on) => `min-h-14 rounded-xl border text-lg font-semibold transition-colors ${on ? 'border-brand-700 bg-brand-700/15 text-white' : 'border-line text-ink-2 hover:border-ink-3'}`;
  return (
    <Shell path="/tip/" eyebrow="Thank you for riding with us" title="Tip your driver">
      {error ? <Problem text={error} retry={reload} /> : !t ? <Loading /> : t.tipped_cents ? (
        <Done title="Thank you!">You tipped {driver} {fmt(t.tipped_cents)} for this ride.</Done>
      ) : (
        <form onSubmit={go} className="card space-y-4 p-5 sm:p-6">
          <p className="text-sm text-ink-3">{when(t.pickup_at)} · booking {t.ref}</p>
          <p>Hi {t.first_name}, choose a tip for {driver}:</p>
          <div className="grid grid-cols-2 gap-2.5">
            {AMOUNTS.map((a) => <button key={a} type="button" aria-pressed={picked === a} onClick={() => setPicked(a)} className={choice(picked === a)}>${a / 100}</button>)}
            <button type="button" aria-pressed={picked === 'other'} onClick={() => setPicked('other')} className={`${choice(picked === 'other')} col-span-2`}>Other amount</button>
          </div>
          {picked === 'other' && <label className="block"><span className="label">Tip in dollars</span><input className="field" inputMode="decimal" autoFocus value={other} onChange={(e) => setOther(e.target.value.replace(/[^\d.]/g, ''))} /></label>}
          {problem && <p role="alert" className="text-sm text-red-300">{problem}</p>}
          <button type="submit" disabled={busy || !cents} className="btn-primary w-full disabled:opacity-60">{busy ? 'One moment…' : `Continue${cents ? ` with ${fmt(cents)}` : ''}`}</button>
        </form>
      )}
    </Shell>
  );
}
