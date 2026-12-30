import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm, Input, Select, Textarea, Check, Honeypot, FormStatus, SubmitButton } from './form-kit.jsx';
import { Pills, YesNo, Counter, Progress, PromoCode, Tip } from './BookingForm.jsx';
import CardStep, { InlineCard } from './CardStep.jsx';
import { Cutout } from './Visuals.jsx';
import { Icon } from './ui.jsx';
import { business, telHref } from '../data/site.js';
import { money } from '../data/fares.js';
import { parkRates, parkQuote, vehiclesWith, waitingRates, PARK_ADDONS, DEFAULT_VEHICLE } from '../lib/pricing.js';
import { useRates } from '../lib/rates.js';
import { scrollToY } from '../lib/motion.js';

/* Park & Travel: park at our Sackville yard, ride to Halifax Stanfield with 48 Taxi, ride back.
   Works like the airport booking form: three short steps, then the card is held for the price. The
   admin app shows it as one Park & Travel booking; accepting it charges the card and makes it two
   rides, one going and one coming back (see netlify/lib/park.mjs). */

// Prices are set by the office in the admin app (Prices tab → Park & Travel).
const ADDON_TEXT = {
  wash: 'Wash, rinse and dry. Road salt and winter grime removed before you get back.',
  interior: 'Vacuum, wipe down of dash, console and door panels, glass cleaned inside.',
  detail: 'Wash and interior clean, plus mats shampooed, trim dressed and a wax finish.',
  winter: 'Snow and ice cleared and the car started to warm up before you arrive.',
  battery: 'We make sure it starts before you land, not after.',
  fuel: 'Service fee only. Fuel is billed at the pump price on your receipt.',
};
/** Park & Travel prices from the office's rates: { rate, ride, addons: [[key, label, price, text]] }. */
export function useParkPrices() {
  const p = parkRates(useRates());
  return { rate: p.per_day, ride: p.ride, addons: PARK_ADDONS.map(([k, l]) => [k, l, p[k], ADDON_TEXT[k]]) };
}

const STEPS = ['Trip', 'Cars', 'Details & pay'];
const RIDES = [['both', 'Both ways'], ['to', 'To the airport only'], ['from', 'From the airport only']];
const RIDE_TEXT = { both: 'Both ways, to and from YHZ', to: 'To the airport only', from: 'From the airport only' };
const VTYPES = ['Car or sedan', 'SUV or crossover', 'Pickup truck', 'Van or minivan', 'Oversized, trailer or RV'];
const TOP_CARS = ['Toyota Camry', 'Toyota Highlander', 'Honda Odyssey', 'Cadillac Escalade'];
const FLIGHT = { required: true, placeholder: 'e.g. Air Canada 602', pattern: '(?=.*[A-Za-z]).*[0-9].*', title: 'Enter the airline and flight number, for example Air Canada 602', maxLength: 60, autoComplete: 'off' };
const dayText = (d) => new Date(`${d}T12:00`).toLocaleDateString('en-CA', { weekday: 'short', month: 'short', day: 'numeric' });
const timeText = (t) => new Date(`2000-01-01T${t}`).toLocaleTimeString('en-CA', { hour: 'numeric', minute: '2-digit' });

/** One leg of the trip: where from, where to, and when. */
function Leg({ title, from, to, children }) {
  return (
    <fieldset className="min-w-0 rounded-xl border border-line bg-black/20 p-4 sm:p-5">
      <legend className="sr-only">{title}</legend>
      <p className="font-semibold text-white" aria-hidden="true">{title}</p>
      <p className="mt-0.5 text-sm text-ink-3">{from} <Icon name={'arrow'} className="mx-0.5 inline h-3.5 w-3.5 align-[-2px]" /> {to}</p>
      <div className="mt-4 grid gap-4 min-[420px]:grid-cols-2">{children}</div>
    </fieldset>
  );
}

export function ParkTravelForm() {
  const topRef = useRef(null);
  const headRef = useRef(null);
  const payRef = useRef(null);
  const cardRef = useRef(null);
  const [step, setStep] = useState(1);
  const [payError, setPayError] = useState('');
  const f = useForm('park-travel', { rides: 'both', vehicleType: 'Car or sedan', vehicle: DEFAULT_VEHICLE, passengers: '1', bags: '1', contactPreference: 'Either' });
  const v = f.values;
  const rates = useRates();
  const prices = useParkPrices();
  const [wantExtras, setWantExtras] = useState(false);
  const [picked, setPicked] = useState([]);
  const [promo, setPromo] = useState(null);
  const [tipChoice, setTipChoice] = useState('0');
  const [tipOther, setTipOther] = useState('');
  const [today, setToday] = useState('');
  useEffect(() => { const d = new Date(); setToday(new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10)); }, []);

  // Back from the card payment page: ?paid=<booking ref>. Read after hydration (pages are pre-rendered).
  const [paidRef, setPaidRef] = useState('');
  useEffect(() => { setPaidRef((new URLSearchParams(window.location.search).get('paid') || '').replace(/[^\w-]/g, '').slice(0, 20)); }, []);
  useEffect(() => {
    if (f.status !== 'pay' && f.status !== 'done' && !paidRef) return;
    const el = payRef.current;
    if (el) scrollToY(Math.max(0, el.getBoundingClientRect().top + window.scrollY - 110));
  }, [f.status, paidRef]);

  const going = v.rides !== 'from';
  const back = v.rides !== 'to';
  // The day you arrive and the day you collect your car both count.
  const days = v.dropoffDate && v.pickupDate && v.pickupDate >= v.dropoffDate
    ? Math.round((new Date(v.pickupDate) - new Date(v.dropoffDate)) / 86400000) + 1 : 0;
  const pax = Number(v.passengers) || 1;
  const bags = Number(v.bags) || 0;
  const large = !/^(car|suv)\b/i.test(v.vehicleType);
  const addons = wantExtras ? picked : [];
  // A full detail already includes the wash and the interior clean.
  const toggle = (k) => setPicked((a) => (a.includes(k) ? a.filter((x) => x !== k) : [...a.filter((x) => k !== 'detail' || (x !== 'wash' && x !== 'interior')), k]));

  const cars = vehiclesWith(rates).filter((x) => x.pax >= pax && (TOP_CARS.includes(x.model) || x.model === v.vehicle));
  useEffect(() => {
    if (cars.length && !cars.some((x) => x.model === v.vehicle)) f.put('vehicle', cars[0].model);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pax]);

  const q = parkQuote(rates, { days, rides: v.rides === 'both' ? 2 : 1, vehicle: v.vehicle, addons });
  const discount = promo ? Math.min(q.totalCents, promo.percentOff ? Math.round((q.totalCents * promo.percentOff) / 100) : promo.amountOffCents || 0) : 0;
  const fareCents = q.totalCents - discount;
  // An optional tip for the driver, on the price before any promo code; held and charged with the booking.
  const tipCents = tipChoice === 'other'
    ? Math.min(Math.round((Number(tipOther) || 0) * 100), 50000, q.totalCents)
    : Math.round((q.totalCents * Number(tipChoice)) / 100);
  const payCents = fareCents + tipCents;
  const payNow = days > 0 && fareCents >= 50;

  const paid = (ref) => {
    setPaidRef(ref || 'received');
    if (ref) window.history.replaceState(null, '', `${window.location.pathname}?paid=${encodeURIComponent(ref)}`);
  };
  const card = {
    check: async () => (cardRef.current ? cardRef.current.check() : true),
    charge: async (url, amountCents) => {
      // Never hold more or less than the price on screen: show the new one first.
      if (Number.isInteger(amountCents) && amountCents !== payCents) {
        setPayError(`The price changed while you were booking. It’s now ${money(amountCents / 100)}; please check it before you continue.`);
        return false;
      }
      const r = await cardRef.current?.charge(url, amountCents);
      if (r?.ok) { paid(r.ref); return true; }
      setPayError(r && !r.skipped && !r.validation ? r.message : '');
      return false;
    },
  };

  const go = (n) => {
    setStep(n);
    requestAnimationFrame(() => {
      const el = topRef.current;
      if (el) scrollToY(Math.max(0, el.getBoundingClientRect().top + window.scrollY - 100));
      headRef.current?.focus({ preventScroll: true });
    });
  };
  const clearDateError = (e) => { for (const n of ['pickupDate', 'pickupTime']) e.currentTarget.form?.elements[n]?.setCustomValidity(''); };

  const submit = (e) => {
    if (step < 3) {
      e.preventDefault();
      const form = e.currentTarget;
      if (step === 1) {
        const late = v.pickupDate && v.dropoffDate && v.pickupDate < v.dropoffDate;
        const sameDay = v.rides === 'both' && v.pickupDate === v.dropoffDate && v.pickupTime && v.pickupTime <= v.dropoffTime;
        form.elements.pickupDate?.setCustomValidity(late ? 'Choose a day on or after the day you park.' : '');
        form.elements.pickupTime?.setCustomValidity(sameDay ? 'You need to land after you leave.' : '');
      }
      if (!form.reportValidity()) return;
      go(step + 1);
      return;
    }
    f.onSubmit(e, {
      rides: RIDE_TEXT[v.rides],
      dropoffTime: going ? v.dropoffTime : '',
      pickupTime: back ? v.pickupTime : '',
      departingFlight: going ? v.departingFlight : '',
      returningFlight: back ? v.returningFlight : '',
      addons: PARK_ADDONS.filter(([k]) => addons.includes(k)).map(([, l]) => l).join(', '),
      addonKeys: addons.join(','),
      estimate: `Estimated total ${money(q.totalCents / 100)} CAD: ${q.lines.map((l) => `${l.label} ${money(l.amount)}`).join('; ')}; HST ${money(q.taxCents / 100)}`,
      coupon: promo?.code || '',
      tip: payNow && tipCents > 0 ? (tipCents / 100).toFixed(2) : '',
    }, payNow ? card : null);
  };

  if (paidRef) {
    return (
      <div ref={payRef} role="status" className="max-w-3xl rounded-xl border border-green-700/50 bg-green-950/60 p-5 text-green-100">
        <p className="font-semibold">Your Park & Travel booking is in. Thank you!</p>
        <p className="mt-1">{paidRef !== 'received' && <>Your booking number is <b>{paidRef}</b>. </>}Your card is held, not charged. We’ll confirm shortly and only charge it then. If we can’t take your booking, the hold is released.</p>
        {paidRef !== 'received' && <p className="mt-2"><Link to={`/my-reservation/?ref=${encodeURIComponent(paidRef)}`} className="font-semibold text-green-100">Check, reschedule or cancel this booking</Link></p>}
      </div>
    );
  }
  if (f.status === 'pay') return <div ref={payRef} className="max-w-3xl"><CardStep payUrl={f.payUrl} onPaid={paid} initialError={payError} /></div>;
  if (f.status === 'done') {
    return <div ref={payRef} className="max-w-3xl"><FormStatus f={f} title="Park & Travel booking received" done={promo && !payNow ? 'Your code covers the whole price, so there’s nothing to pay. We’ll confirm your booking shortly.' : 'We’ll confirm shortly and send you a secure link to pay by card. Nothing has been charged.'} /></div>;
  }

  const summary = [
    going ? ['Going', `${v.dropoffDate ? dayText(v.dropoffDate) : ''}${v.dropoffTime ? `, ${timeText(v.dropoffTime)}` : ''}`, v.departingFlight] : ['Parking from', v.dropoffDate && dayText(v.dropoffDate)],
    back ? ['Coming back', `${v.pickupDate ? dayText(v.pickupDate) : ''}${v.pickupTime ? `, ${timeText(v.pickupTime)}` : ''}`, v.returningFlight] : ['Parking until', v.pickupDate && dayText(v.pickupDate)],
  ];
  const dropoffDate = <Input f={f} name="dropoffDate" type="date" label={going ? 'Date' : 'Day you park'} required min={today || undefined} onInput={clearDateError} />;
  const pickupDate = <Input f={f} name="pickupDate" type="date" label={back ? 'Date' : 'Day you collect your car'} required min={v.dropoffDate || today || undefined} onInput={clearDateError} />;

  return (
    <form name="park-travel" onSubmit={submit} ref={topRef} className="card max-w-3xl scroll-mt-28 p-5 sm:p-8">
      <Honeypot f={f} />
      <Progress step={step} go={go} steps={STEPS} />
      <h3 ref={headRef} tabIndex={-1} className="display text-3xl outline-none sm:text-4xl">{['When are you flying?', 'Your car and your ride', 'Almost done'][step - 1]}</h3>

      {step === 1 && (
        <div className="mt-6 space-y-5">
          <Pills name="rides" label="Airport rides" value={v.rides} onChange={(x) => f.put('rides', x)} options={RIDES} />
          <div className="grid gap-4 lg:grid-cols-2">
            {going ? (
              <Leg title="Going" from="Our Sackville lot" to="Airport">
                {dropoffDate}
                <Input f={f} name="dropoffTime" type="time" label="Leave our lot at" required onInput={clearDateError} />
                <Input f={f} name="departingFlight" label="Airline and flight" className="min-[420px]:col-span-2" {...FLIGHT} />
              </Leg>
            ) : <Leg title="Parking" from="You drive in" to="our Sackville lot">{dropoffDate}</Leg>}
            {back ? (
              <Leg title="Coming back" from="Airport" to="our Sackville lot">
                {pickupDate}
                <Input f={f} name="pickupTime" type="time" label="Flight lands at" required onInput={clearDateError} />
                <Input f={f} name="returningFlight" label="Airline and flight" className="min-[420px]:col-span-2" {...FLIGHT} />
              </Leg>
            ) : <Leg title="Collecting your car" from="You make your own way" to="our Sackville lot">{pickupDate}</Leg>}
          </div>
          <p className="hint">The terminal is about 20 minutes from our lot at 344 Sackville Drive, open 24 hours. We track your flight home, so your driver adjusts if it’s late.</p>
        </div>
      )}

      {step === 2 && (
        <div className="mt-6 space-y-8">
          <fieldset className="grid gap-4 sm:grid-cols-2">
            <legend className="mb-3 text-lg font-semibold">The car you’re parking</legend>
            <Input f={f} name="plate" label="Licence plate" required maxLength={20} autoCapitalize="characters" autoComplete="off" />
            <Select f={f} name="vehicleType" label="Type" required options={VTYPES} />
            <Input f={f} name="car" label="Colour, make and model" required maxLength={80} placeholder="e.g. Grey Honda Civic" className="sm:col-span-2" />
            {large && <p className="rounded-xl bg-brand-50 p-3 text-sm sm:col-span-2">This takes more than one standard spot, so the daily rate is a little higher than {money(prices.rate)}. We’ll agree the exact rate with you before we charge your card.</p>}
          </fieldset>

          <fieldset>
            <legend className="mb-3 text-lg font-semibold">Your airport ride</legend>
            <div className="flex flex-wrap gap-x-10 gap-y-4">
              <Counter label="Passengers" value={pax} onChange={(n) => f.put('passengers', String(n))} max={7} />
              <Counter label="Bags" value={bags} min={0} max={10} onChange={(n) => f.put('bags', String(n))} />
            </div>
            <p className="hint">More than 7 people? Call <a href={telHref}>{business.phone.display}</a>.</p>
            <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4" role="radiogroup" aria-label="Car for your airport ride">
              {cars.map((x) => {
                const on = v.vehicle === x.model;
                return (
                  <label key={x.model} className={`cursor-pointer rounded-xl border p-3 text-[15px] transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-brand-700 ${on ? 'border-brand-700 bg-brand-700/[0.08]' : 'border-line bg-black/20 hover:border-white/30'}`}>
                    <input type="radio" name="vehicle" value={x.model} checked={on} onChange={f.set('vehicle')} className="sr-only" />
                    <span className="block h-16"><Cutout name={x.img} alt="" sizes="180px" className="relative h-full w-full" /></span>
                    <span className={`mt-2 block leading-tight ${on ? 'font-semibold text-white' : ''}`}>{x.model}</span>
                    <span className="mt-0.5 block text-xs text-ink-3">{x.pax} seats · {x.surcharge ? `+${money(x.surcharge)} a ride` : 'no extra cost'}</span>
                  </label>
                );
              })}
            </div>
          </fieldset>

          <YesNo id="ask-extras" question="Want your car looked after while you’re away?" sub="Wash, interior clean, winter start and more." value={wantExtras} onChange={setWantExtras}>
            <div className="grid gap-2.5 sm:grid-cols-2">
              {prices.addons.map(([k, label, price, text]) => {
                const on = picked.includes(k);
                const included = picked.includes('detail') && (k === 'wash' || k === 'interior');
                return (
                  <label key={k} className={`flex gap-3 rounded-xl border p-3 transition-colors ${included ? 'border-line opacity-60' : 'cursor-pointer'} ${on ? 'border-brand-700 bg-brand-50' : 'border-line hover:border-white/20'}`}>
                    <input type="checkbox" checked={on || included} disabled={included} onChange={() => toggle(k)} className="mt-1 h-4 w-4 flex-none accent-brand-700" />
                    <span><span className="font-semibold">{label}</span> <span className="text-brand-700">{included ? 'Included' : money(price)}</span><span className="mt-0.5 block text-sm text-ink-3">{text}</span></span>
                  </label>
                );
              })}
            </div>
          </YesNo>
        </div>
      )}

      {step === 3 && (
        <div className="mt-6 space-y-8">
          <div className="rounded-xl border border-line bg-black/20 p-4 text-[15px]">
            <div className="flex items-start justify-between gap-3">
              <dl className="min-w-0 space-y-1">{summary.map(([k, when, flight]) => <div key={k}><dt className="inline font-semibold text-white">{k}: </dt><dd className="inline break-words text-ink-2">{when}{flight ? ` · ${flight}` : ''}</dd></div>)}</dl>
              <button type="button" onClick={() => go(1)} className="flex-none text-sm font-semibold text-brand-700">Edit</button>
            </div>
            <div className="mt-3 flex items-start justify-between gap-3 border-t border-line pt-3">
              <p className="min-w-0 break-words text-ink-2">Parking {v.car}, {v.plate?.toUpperCase()}<br />Riding in a {v.vehicle} · {pax} passenger{pax === 1 ? '' : 's'} · {bags} bag{bags === 1 ? '' : 's'}</p>
              <button type="button" onClick={() => go(2)} className="flex-none text-sm font-semibold text-brand-700">Edit</button>
            </div>
          </div>

          <fieldset className="grid gap-4 sm:grid-cols-2">
            <legend className="mb-3 text-lg font-semibold">Your details</legend>
            <Input f={f} name="name" label="Full name" required autoComplete="name" className="sm:col-span-2" />
            <Input f={f} name="email" type="email" label="Email" required autoComplete="email" hint="Your receipt and confirmation go here." />
            <Input f={f} name="phone" type="tel" label="Mobile phone" required autoComplete="tel" hint="Your driver can reach you on the day." />
            <Pills name="contactPreference" label="Confirm my booking by" value={v.contactPreference} onChange={(x) => f.put('contactPreference', x)} options={[['Email', 'Email'], ['Text', 'Text'], ['Phone', 'Call'], ['Either', 'Any']]} className="sm:col-span-2" />
          </fieldset>

          <details className="group [&_summary::-webkit-details-marker]:hidden" open={!!v.notes || undefined}>
            <summary className="cursor-pointer text-sm font-semibold text-brand-700">+ Add a note</summary>
            <div className="mt-4"><Textarea f={f} name="notes" label="Anything we should know?" rows={3} /></div>
          </details>

          <div className="rounded-xl border border-line bg-band p-5 sm:p-6">
            <p className="text-lg font-semibold">Your price</p>
            <dl className="mt-3 divide-y divide-white/[0.07] text-[15px]">
              {[...q.lines, ...(q.taxCents ? [{ label: `HST (${q.taxRate}%)`, amount: q.taxCents / 100 }] : [])].map((l) => (
                <div key={l.label} className="flex justify-between gap-4 py-2"><dt className="text-ink-2">{l.label}</dt><dd className="tabular-nums text-white">{money(l.amount)}</dd></div>
              ))}
            </dl>
            <div className="mt-3 flex items-baseline justify-between gap-4 border-t border-white/15 pt-3">
              <p className="font-semibold text-white">Total</p>
              <p className="display text-4xl text-white">{money(q.totalCents / 100)} <span className="font-sans text-sm text-ink-3">CAD</span></p>
            </div>
            <PromoCode promo={promo} setPromo={setPromo} amountCents={q.totalCents} discountCents={discount} payCents={fareCents} hideTotal={payNow && tipCents > 0} />
            {payNow && <Tip choice={tipChoice} setChoice={setTipChoice} other={tipOther} setOther={setTipOther} baseCents={q.totalCents} tipCents={tipCents} payCents={payCents} />}
            {payNow && (
              <InlineCard ref={cardRef} amount={payCents} fallback={
                <p className="mt-4 flex gap-2 border-t border-line pt-4 text-sm">
                  <Icon name={'lock'} className="mt-0.5 h-4 w-4 flex-none text-brand-700" />
                  <span>You’ll add your card on the next step. We hold {money(payCents / 100)} and only charge it once we confirm your booking.</span>
                </p>
              } />
            )}
          </div>

          <Check f={f} name="agreeTerms" required>
            I agree to the <Link to="/refund-policy/">Terms of Service and Refund Policy</Link>, including that cancelled rides get credit and not refunds, and that extra parking days, and waiting time past the free period at ${waitingRates(rates).per_minute.toFixed(2)} a minute, are charged to the card I pay with.
          </Check>
          <FormStatus f={f} />
        </div>
      )}

      <div className="mt-8 border-t border-line pt-5">
        {step < 3 && (
          <p className="mb-4 flex items-center justify-between gap-3 text-sm">
            <span className="text-ink-3">{days ? `${days} day${days === 1 ? '' : 's'} and ${v.rides === 'both' ? 'both rides' : 'one ride'}, tax included` : 'Price'}</span>
            <span className={days ? 'text-lg font-semibold tabular-nums text-white' : 'text-right text-ink-2'} aria-live="polite">{days ? money(q.totalCents / 100) : 'Pick your dates to see your total'}</span>
          </p>
        )}
        <div className="flex flex-wrap-reverse items-center gap-3">
          {step > 1 && <button type="button" onClick={() => go(step - 1)} className="btn-ghost">Back</button>}
          {step < 3
            ? <button type="submit" className="btn-primary flex-1 sm:flex-none">Continue</button>
            : <SubmitButton f={f}>{payNow ? `Book now · ${money(payCents / 100)}` : 'Book now'}</SubmitButton>}
        </div>
      </div>
    </form>
  );
}
