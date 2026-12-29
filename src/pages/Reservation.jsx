import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { PageHero, Icon } from '../components/ui.jsx';
import { CREDIT_RULES } from '../data/credit.js';
import { business, telHref } from '../data/site.js';

const STEPS = ['Booking confirmed', 'Driver assigned', 'Driver on the way', 'Driver arrived', 'On board', 'Ride completed'];
// How many steps are done, and what to say, for each stage the booking system reports.
const STAGES = {
  waiting: { n: 0, title: 'Waiting for confirmation', text: 'We have your booking and will confirm it soon.' },
  quote: { n: 0, title: 'Quote requested', text: 'We’ll send you a price soon.' },
  confirmed: { n: 1, title: 'Booking confirmed', text: 'You’re booked. We’ll assign your driver before pickup.' },
  driver: { n: 2, title: 'Driver assigned', text: 'You’re booked and your driver has the details.' },
  on_the_way: { n: 3, title: 'Your driver is on the way', text: 'Please be ready at the pickup point.' },
  arrived: { n: 4, title: 'Your driver has arrived', text: 'Please meet your driver at the pickup point.' },
  on_board: { n: 5, title: 'You’re on your way', text: 'Enjoy the ride.' },
  completed: { n: 6, title: 'Ride completed', text: 'Thank you for riding with us.' },
  cancelled: { n: -1, title: 'Cancelled', text: 'This ride won’t go ahead.' },
};
const cash = (cents) => `$${(cents / 100).toFixed(2)}`;
const when = (iso) => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Halifax', weekday: 'long', month: 'long', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' }).format(new Date(iso));
const day = (d) => new Intl.DateTimeFormat('en-CA', { timeZone: 'UTC', dateStyle: 'long' }).format(new Date(`${d}T00:00:00Z`));
const plusYear = (d) => `${Number(d.slice(0, 4)) + 1}${d.slice(4)}`;

async function ask(body) {
  let res;
  try {
    res = await fetch('/api/reservation', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  } catch {
    throw new Error('No connection. Check your internet and try again.');
  }
  const r = await res.json().catch(() => ({}));
  if (!res.ok || !r.ref) throw new Error(r.error || 'Something went wrong. Please try again, or call us.');
  return r;
}

const Alert = ({ children }) => (children ? <p role="alert" className="mt-3 text-sm text-red-300">{children}</p> : null);

export default function Reservation() {
  const [ref, setRef] = useState('');
  const [name, setName] = useState('');
  const [who, setWho] = useState(''); // the last name that opened the booking on screen
  const [contact, setContact] = useState('');
  const [data, setData] = useState(null);
  const [busy, setBusy] = useState('');
  const [error, setError] = useState({});
  const [mode, setMode] = useState(''); // '' | cancel | reschedule
  const [sent, setSent] = useState(false);
  const resultRef = useRef(null);
  const showResult = () => requestAnimationFrame(() => { resultRef.current?.focus({ preventScroll: true }); resultRef.current?.scrollIntoView({ block: 'start' }); });

  const run = async (what, body) => {
    setBusy(what); setError({});
    try {
      const r = await ask(body);
      setData(r);
      return r;
    } catch (e) { setError({ [what]: e.message }); return null; } finally { setBusy(''); }
  };
  const look = async () => {
    setMode(''); setSent(false); setContact(''); setData(null);
    if (await run('look', { ref, name })) { setWho(name); showResult(); }
  };
  // Links in our emails fill in the number (?ref=W-8K2Q4P); the customer adds their last name.
  useEffect(() => {
    const r = (new URLSearchParams(window.location.search).get('ref') || '').replace(/[^\w-]/g, '').slice(0, 24);
    if (r) setRef(r);
  }, []);

  const send = async (kind, extra) => {
    const r = await run('send', { action: 'request', ref: data.ref, name: who, contact, kind, ...extra });
    if (r) { setMode(''); setSent(true); showResult(); }
  };

  return (
    <>
      <PageHero path="/my-reservation/" eyebrow="Your ride" title="My reservation" actions={false} compact>
        Enter your confirmation number and last name to see how your ride is going, or to ask us to cancel or reschedule it.
      </PageHero>
      <section className="py-5 sm:py-10">
        <div className="wrap grid gap-8 lg:grid-cols-[1fr_320px]">
          <div className="min-w-0 space-y-6">
            <form className="card p-5 sm:p-8" onSubmit={(e) => { e.preventDefault(); look(); }}>
              <div className="grid gap-4 sm:grid-cols-2">
                <div><label htmlFor="res-ref" className="label">Confirmation number</label><input id="res-ref" value={ref} onChange={(e) => setRef(e.target.value)} required maxLength={24} autoComplete="off" autoCapitalize="characters" spellCheck={false} placeholder="e.g. W-8K2Q4P" className="field uppercase placeholder:normal-case" /></div>
                <div><label htmlFor="res-name" className="label">Last name</label><input id="res-name" value={name} onChange={(e) => setName(e.target.value)} required maxLength={120} autoComplete="family-name" className="field" /></div>
              </div>
              <div className="mt-4">
                <button type="submit" className="btn-primary" disabled={!!busy}>{busy === 'look' ? 'Looking…' : 'Check my ride'}</button>
              </div>
              <p className="hint">The number is in your confirmation email. Use the last name the ride was booked under. No number? Call <a href={telHref}>{business.phone.display}</a>.</p>
              <Alert>{error.look}</Alert>
            </form>

            {data && (
              <div ref={resultRef} tabIndex={-1} className="scroll-mt-24 space-y-6 outline-none" aria-label={`Reservation ${data.ref}`}>
                {sent && <Good title="Request sent">Our team will look at it and get back to you{data.has_email ? ' by email' : ' by phone'}. Until then, your ride stays as booked.</Good>}
                {data.rides.map((r) => <Ride key={r.leg} r={r} many={data.rides.length > 1} />)}
                {!data.verified ? (
                  <form className="card p-5 sm:p-8" onSubmit={(e) => { e.preventDefault(); run('verify', { ref: data.ref, name: who, contact }); }}>
                    <h2 className="text-xl font-semibold">Cancel or reschedule</h2>
                    <p className="mt-1 text-ink-2">To keep your booking safe, enter the phone number or email you booked with.</p>
                    <label htmlFor="res-contact" className="label mt-4">Phone number or email</label>
                    <div className="flex flex-col gap-3 sm:flex-row">
                      <input id="res-contact" value={contact} onChange={(e) => setContact(e.target.value)} required maxLength={200} autoComplete="email" className="field sm:flex-1" />
                      <button type="submit" className="btn-primary" disabled={!!busy}>{busy === 'verify' ? 'Checking…' : 'Continue'}</button>
                    </div>
                    <Alert>{error.verify}</Alert>
                  </form>
                ) : (
                  <Manage data={data} mode={mode} setMode={(m) => { setError({}); setMode(m); }} send={send} busy={busy === 'send'} error={error.send} />
                )}
              </div>
            )}
          </div>
          <aside className="card self-start lg:sticky lg:top-24">
            <p className="font-semibold">If you cancel</p>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-ink-2 marker:text-brand-700">{CREDIT_RULES.map((x) => <li key={x}>{x}</li>)}</ul>
            <p className="mt-3 text-sm"><Link to="/refund-policy/">Read the full terms</Link></p>
          </aside>
        </div>
      </section>
    </>
  );
}

const Good = ({ title, children }) => (
  <div role="status" className="rounded-xl border border-green-700/50 bg-green-950/60 p-5 text-green-100"><p className="font-semibold">{title}</p><div className="mt-1">{children}</div></div>
);

function Ride({ r, many }) {
  const s = STAGES[r.stage] || STAGES.waiting;
  const rows = [['Pickup', r.pickup], ['Drop-off', r.dropoff], ['Flight', r.flight], ['Vehicle', r.vehicle], ['Driver', r.driver]].filter(([, v]) => v);
  return (
    <article className="card p-5 sm:p-8">
      <p className="text-sm text-ink-3">{many ? `${r.leg === 'back' ? 'Return ride' : 'First ride'} · ` : ''}{r.service}</p>
      <h2 className="mt-1 text-2xl font-bold">{s.title}</h2>
      <p className="mt-1 text-ink-2">{s.text}</p>
      <p className={`mt-3 font-semibold ${s.n < 0 ? 'line-through opacity-70' : ''}`}>{when(r.pickup_at)}</p>
      {s.n >= 0 && r.stage !== 'quote' && (
        <ol className="mt-5 grid gap-3 sm:grid-cols-6 sm:gap-2">
          {STEPS.map((label, i) => (
            <li key={label} aria-current={i === s.n - 1 ? 'step' : undefined} className={`flex items-center gap-3 text-sm sm:flex-col sm:items-start sm:gap-2 ${i < s.n ? 'font-semibold text-ink' : 'text-ink-3'}`}>
              <span className={`flex h-6 w-6 flex-none items-center justify-center rounded-full ${i < s.n ? 'bg-brand-700 text-onaccent' : 'border border-white/20'}`}>{i < s.n && <Icon name="check" className="h-3.5 w-3.5" />}</span>
              {label}<span className="sr-only">{i < s.n ? ' (done)' : ' (not yet)'}</span>
            </li>
          ))}
        </ol>
      )}
      {rows.length > 0 && <dl className="mt-6 space-y-3 border-t border-white/10 pt-5">{rows.map(([k, v]) => <div key={k}><dt className="text-sm text-ink-3">{k}</dt><dd className="break-words">{v}</dd></div>)}</dl>}
    </article>
  );
}

function Manage({ data, mode, setMode, send, busy, error }) {
  const [note, setNote] = useState('');
  const [agree, setAgree] = useState(false);
  const c = data.change;
  const legs = data.rides.filter((r) => c.legs?.includes(r.leg));
  const [times, setTimes] = useState(() => Object.fromEntries(legs.map((r) => [r.leg, { date: r.date, time: r.time }])));
  const q = data.request;
  const waiting = q?.status === 'pending';
  const what = q?.kind === 'cancel' ? 'cancel' : 'reschedule';
  const offer = c.offer;
  const setT = (leg, k) => (e) => setTimes((t) => ({ ...t, [leg]: { ...t[leg], [k]: e.target.value } }));

  return (
    <>
      {data.credits.map((x) => (
        <Good key={x.code} title={x.used ? 'Your credit has been used' : `Your credit: ${cash(x.amount_off_cents)}`}>
          <p className="select-all font-mono text-xl font-bold">{x.code}</p>
          {!x.used && <p className="mt-1 text-sm">Enter it under “Have a promo code?” when you <Link to="/book-now/" className="font-semibold text-green-100">book your next ride</Link>. Use it by {day(x.expires_on)}. It works once.</p>}
        </Good>
      ))}
      <div className="card p-5 sm:p-8">
        <h2 className="text-xl font-semibold">Change your ride</h2>
        {q && !waiting && q.status === 'declined' && <p className="mt-2 text-ink-2">We couldn’t approve your last {what} request.{q.reply ? ` ${q.reply}` : ''}</p>}
        {q && q.status === 'approved' && <p className="mt-2 text-ink-2">{q.kind === 'cancel' ? 'Your cancel request was approved.' : 'Your new time was approved.'}{q.reply ? ` ${q.reply}` : ''}</p>}
        {waiting ? (
          <p className="mt-2 text-ink-2">We have your {what} request{q.to.length ? ` for ${q.to.map(when).join(' and ')}` : ''}. Your ride stays as booked until we approve it.</p>
        ) : !c.ok ? (
          <p className="mt-2 text-ink-2">{c.why} <a href={telHref}>{business.phone.display}</a></p>
        ) : !mode ? (
          <>
            <p className="mt-2 text-ink-2">Send us a request. We approve every change ourselves, so your ride stays as booked until you hear from us.</p>
            <div className="mt-5 flex flex-col gap-3 sm:flex-row">
              <button type="button" className="btn-primary" onClick={() => setMode('reschedule')}>Reschedule</button>
              <button type="button" className="btn-ghost" onClick={() => setMode('cancel')}>Cancel my ride</button>
            </div>
          </>
        ) : (
          <form className="mt-4 space-y-5" onSubmit={(e) => { e.preventDefault(); send(mode, { note, ...(mode === 'reschedule' ? { times } : {}) }); }}>
            {mode === 'reschedule' ? legs.map((r) => (
              <fieldset key={r.leg}>
                <legend className="font-semibold">{legs.length > 1 ? (r.leg === 'back' ? 'New time for the return ride' : 'New time for the first ride') : 'New pickup time'}</legend>
                <div className="mt-3 grid gap-4 sm:grid-cols-2">
                  <div><label htmlFor={`d-${r.leg}`} className="label">Date</label><input id={`d-${r.leg}`} type="date" required min={data.today} max={plusYear(data.today)} value={times[r.leg].date} onChange={setT(r.leg, 'date')} className="field" /></div>
                  <div><label htmlFor={`t-${r.leg}`} className="label">Time (Halifax)</label><input id={`t-${r.leg}`} type="time" required value={times[r.leg].time} onChange={setT(r.leg, 'time')} className="field" /></div>
                </div>
              </fieldset>
            )) : (
              <div className="rounded-xl border border-white/15 p-4">
                {offer.release ? <p>{offer.held_cents ? `Your card hasn’t been charged. If we approve, we release the ${cash(offer.held_cents)} hold and you pay nothing.` : 'You haven’t been charged for this ride, so there’s no credit to give.'}</p>
                  : offer.paid_cents > 0 ? <><p className="text-2xl font-bold">{cash(offer.credit_cents)} credit</p><p className="mt-1 text-ink-2">{c.percent}% of the {cash(offer.paid_cents)} you paid, because your pickup is {c.percent === 100 ? '24 hours or more' : 'less than 24 hours'} away. Valid for one year, as long as we stay in business.</p></>
                    : <p>You haven’t paid for this ride, so there’s no credit to give.</p>}
                {legs.length > 1 && <p className="mt-2 text-sm text-ink-3">This cancels both rides of your round trip.</p>}
              </div>
            )}
            <div><label htmlFor="res-note" className="label">Anything we should know? (optional)</label><textarea id="res-note" rows={3} maxLength={500} value={note} onChange={(e) => setNote(e.target.value)} className="field" /></div>
            {mode === 'cancel' && (
              <label className="flex items-start gap-3 text-[15px]"><input type="checkbox" required checked={agree} onChange={(e) => setAgree(e.target.checked)} className="mt-1 h-5 w-5 flex-none accent-[#FD9800]" /><span>I understand there are no refunds, only credit, under the <Link to="/refund-policy/">terms</Link>.</span></label>
            )}
            <div className="flex flex-col gap-3 sm:flex-row">
              <button type="submit" className="btn-primary" disabled={busy}>{busy ? 'Sending…' : mode === 'cancel' ? 'Send cancel request' : 'Send reschedule request'}</button>
              <button type="button" className="btn-ghost" onClick={() => setMode('')}>Go back</button>
            </div>
            <Alert>{error}</Alert>
          </form>
        )}
      </div>
    </>
  );
}
