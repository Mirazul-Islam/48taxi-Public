import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm, Input, Select, Textarea, Check, Honeypot, FormStatus, SubmitButton } from './form-kit.jsx';
import { business, telHref } from '../data/site.js';
import { parkRates, parkTotal, DEFAULT_RATES } from '../lib/pricing.js';
import CardStep, { InlineCard, PaidNotice, fmt } from './CardStep.jsx';
import Tip from './Tip.jsx';
import { scrollToY } from '../lib/motion.js';
import { useRates } from '../lib/rates.js';

/* Park & Travel: park at our Sackville yard, ride to Halifax Stanfield with 48 Taxi.
   With a ride it's a prepaid booking like any other: the full price is held on the customer's card,
   then it lands in the admin app as an airport ride (see netlify/lib/park.mjs). Parking without a
   ride has no set price, so that's a request to Netlify Forms and the office calls. */

// Prices are set by the office in the admin app (Prices tab → Park & Travel); these are the defaults.
const ADDON_TEXT = [
  ['wash', 'Exterior hand wash', 'Wash, rinse and dry. Road salt and winter grime removed before you get back.'],
  ['interior', 'Interior cleaning', 'Vacuum, wipe down of dash, console and door panels, glass cleaned inside.'],
  ['detail', 'Full detail, inside and out', 'Everything above plus mats shampooed, trim dressed and a wax finish.'],
  ['winter', 'Winter ready pickup', 'Snow and ice cleared and the car started to warm up before you arrive.'],
  ['battery', 'Battery check and boost', 'We make sure it starts before you land, not after.'],
  ['fuel', 'Fuel top up on return', 'Service fee only. Fuel is billed at the pump price on your receipt.'],
];
/** Park & Travel prices from the office's rates: { rate, ride, addons: [[key, label, price, text]] }. */
export function parkPrices(rates) {
  const p = parkRates(rates);
  return { rate: p.per_day, ride: p.ride, addons: ADDON_TEXT.map(([k, l, t]) => [k, l, p[k], t]) };
}
export function useParkPrices() {
  return parkPrices(useRates());
}
export const PARK_RATE = DEFAULT_RATES.park.per_day;
export const PARK_RIDE = DEFAULT_RATES.park.ride;
const RIDES = [['both', 'Both ways, to and from YHZ', 2], ['to', 'To the airport only', 1], ['from', 'From the airport only', 1], ['none', 'No ride, I have my own way', 0]];
const VTYPES = ['Car or sedan', 'SUV or crossover', 'Pickup truck', 'Van or minivan', 'Oversized, trailer or RV'];
// One box for both: needs the airline (letters) and the flight number (digits).
const FLIGHT = { required: true, placeholder: 'e.g. Air Canada 602', pattern: '(?=.*[A-Za-z]).*[0-9].*', title: 'Enter the airline and flight number, for example Air Canada 602', maxLength: 60, autoComplete: 'off' };
const money = (n) => `$${Number(n).toLocaleString('en-CA', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;

function Step({ n, title, children, className = 'grid gap-4 sm:grid-cols-2' }) {
  return (
    <fieldset className="card">
      <legend className="sr-only">{title}</legend>
      <p className="mb-4 flex items-center gap-3 font-semibold text-white" aria-hidden="true">
        <span className="grid h-7 w-7 place-items-center rounded-full bg-brand-700 text-sm text-onaccent">{n}</span>{title}
      </p>
      <div className={className}>{children}</div>
    </fieldset>
  );
}

export function ParkTravelForm() {
  const f = useForm('park-travel', { rides: 'both', vehicleType: 'Car or sedan', passengers: '1', bags: '1' });
  const [addons, setAddons] = useState([]);
  const rates = useRates();
  const { rate: PARK_RATE, ride: PARK_RIDE, addons: PARK_ADDONS } = parkPrices(rates);
  const cardRef = useRef(null);
  const payRef = useRef(null);
  const [payError, setPayError] = useState('');
  const [paidRef, setPaidRef] = useState('');
  const v = f.values;
  const today = new Date().toISOString().slice(0, 10);
  const days = useMemo(() => {
    if (!v.dropoffDate || !v.pickupDate) return 0;
    const d = Math.round((new Date(v.pickupDate) - new Date(v.dropoffDate)) / 86400000) + 1;
    return d > 0 ? d : 0;
  }, [v.dropoffDate, v.pickupDate]);
  const rides = RIDES.find((r) => r[0] === v.rides)?.[2] ?? 2;
  const large = !['Car or sedan', 'SUV or crossover'].includes(v.vehicleType);
  const addonTotal = PARK_ADDONS.filter(([k]) => addons.includes(k)).reduce((s, a) => s + a[2], 0);
  const parking = rides ? days * PARK_RATE : null;
  const price = parkTotal(rates, { days: rides ? days : 0, rides, addons });
  const payNow = rides > 0;
  const [tipChoice, setTipChoice] = useState('0'); // '0' | '10' | '15' | '20' | 'other'
  const [tipOther, setTipOther] = useState('');
  const tipCents = !payNow ? 0 : tipChoice === 'other'
    ? Math.min(Math.round((Number(tipOther) || 0) * 100), 50000, price.total)
    : Math.round((price.total * Number(tipChoice)) / 100);
  const payCents = price.total + tipCents;
  const card = {
    check: async () => (cardRef.current ? cardRef.current.check() : true),
    charge: async (url, amountCents) => {
      // The booking system's price differs from the one on screen: show it before holding anything.
      if (Number.isInteger(amountCents) && amountCents !== payCents) {
        setPayError(`The price is now ${fmt(amountCents)}. Please check it before you add your card.`);
        return false;
      }
      const r = await cardRef.current?.charge(url, amountCents);
      if (r?.ok) { setPaidRef(r.ref || 'received'); return true; }
      setPayError(r && !r.skipped && !r.validation ? r.message : '');
      return false;
    },
  };
  // The card step (and then the thank-you) replaces the form: bring it into view.
  useEffect(() => {
    const el = payRef.current;
    if (el && (f.status === 'pay' || paidRef)) scrollToY(Math.max(0, el.getBoundingClientRect().top + window.scrollY - 110));
  }, [f.status, paidRef]);
  const toggle = (k) => setAddons((a) => (a.includes(k) ? a.filter((x) => x !== k) : [...a, k]));

  if (paidRef) return <div ref={payRef}><PaidNotice bookingRef={paidRef} /></div>;
  if (f.status === 'pay') return <div ref={payRef}><CardStep payUrl={f.payUrl} onPaid={(ref) => setPaidRef(ref || 'received')} initialError={payError} /></div>;
  if (f.status === 'done') return <FormStatus f={f} title="Park & Travel request sent" done="Your spot request is in. We’ll call you shortly to confirm your driver and go over the details. Nothing has been charged." />;

  const estimateText = `${days} day(s) parking ${rides ? money(parking) : 'quoted'} + ${rides} ride(s) ${money(rides * PARK_RIDE)} + add-ons ${money(addonTotal)} + HST ${fmt(price.hst)} = ${fmt(price.total)}`;
  const submit = (e) => {
    if (v.dropoffDate && v.pickupDate && v.pickupDate < v.dropoffDate) {
      e.preventDefault();
      e.currentTarget.elements.pickupDate?.setCustomValidity('Pick up on or after your drop-off date.');
      e.currentTarget.reportValidity();
      return;
    }
    f.onSubmit(e, {
      addons: PARK_ADDONS.filter(([k]) => addons.includes(k)).map((a) => `${a[1]} ($${a[2]})`).join(', '),
      addonKeys: addons.join(','),
      estimate: estimateText,
      tip: tipCents > 0 ? (tipCents / 100).toFixed(2) : '',
      fare: payNow ? `${fmt(price.total)} (HST included)` : '',
      rides: RIDES.find((r) => r[0] === v.rides)?.[1],
    }, payNow ? card : null);
  };

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
      <form name="park-travel" onSubmit={submit} className="space-y-5">
        <Honeypot f={f} />
        <Step n="1" title="Your details">
          <Input f={f} name="name" label="Full name" required autoComplete="name" className="sm:col-span-2" />
          <Input f={f} name="phone" type="tel" label="Mobile number" required autoComplete="tel" />
          <Input f={f} name="email" type="email" label="Email" required={payNow} autoComplete="email" hint={payNow ? 'Your receipt and confirmation go here.' : undefined} />
        </Step>
        <Step n="2" title="Drop-off and pickup">
          <Input f={f} name="dropoffDate" type="date" label="Drop-off date" required min={today} />
          <Input f={f} name="dropoffTime" type="time" label="Drop-off time" required={v.rides === 'both' || v.rides === 'to'} />
          <Input f={f} name="pickupDate" type="date" label="Pickup date" required min={v.dropoffDate || today} onInput={(e) => e.currentTarget.setCustomValidity('')} />
          <Input f={f} name="pickupTime" type="time" label="Pickup time" required={v.rides === 'both' || v.rides === 'from'} />
          <p className="hint sm:col-span-2">Flight delayed or trip extended? No problem. The lot is open 24 hours and we settle the final days when you collect your car.</p>
        </Step>
        <Step n="3" title="Airport ride">
          <Select f={f} name="rides" label="Rides needed" options={RIDES.map((r) => [r[0], r[1]])} className="sm:col-span-2" />
          {v.rides !== 'none' && <>
            <Select f={f} name="passengers" label="Passengers" options={['1', '2', '3', '4', '5', '6', '7 or more']} />
            <Select f={f} name="bags" label="Bags" options={['0', '1', '2', '3', '4', '5 or more']} />
            {v.rides !== 'from' && <Input f={f} name="departingFlight" label="Departing airline and flight number" {...FLIGHT} />}
            {v.rides !== 'to' && <Input f={f} name="returningFlight" label="Returning airline and flight number" {...FLIGHT} hint="We track it. Land early or late and your driver adjusts." />}
          </>}
          {v.rides === 'none' && <p className="rounded-xl bg-brand-50 p-3 text-sm sm:col-span-2">The $1 a day rate comes with a 48 Taxi ride. Without one, standard parking rates apply: send the form and we’ll call with a price.</p>}
        </Step>
        <Step n="4" title="Your vehicle">
          <Input f={f} name="plate" label="Licence plate" required />
          <Select f={f} name="vehicleType" label="Vehicle type" options={VTYPES} />
          <Input f={f} name="make" label="Make (optional)" />
          <Input f={f} name="model" label="Model (optional)" />
          <Input f={f} name="colour" label="Colour (optional)" />
          {large && <p className="rounded-xl bg-brand-50 p-3 text-sm sm:col-span-2">A vehicle this size takes more than one standard spot, so the daily rate is a little higher than {money(PARK_RATE)}. {payNow ? 'Book at the standard rate now; we’ll tell you any difference before we confirm and charge your card. Questions? Call' : 'Send the form and we’ll call with the exact price, or call'} <a href={telHref}>{business.phone.display}</a>.</p>}
        </Step>
        <details className="card group">
          <summary className="flex cursor-pointer list-none items-center justify-between font-semibold text-white">
            While you’re away <span className="text-sm font-normal text-ink-3">(optional extras) <span className="ml-1 inline-block transition-transform group-open:rotate-180">▾</span></span>
          </summary>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {PARK_ADDONS.map(([k, label, price, text]) => (
              <label key={k} className={`flex cursor-pointer gap-3 rounded-xl border p-3 transition-colors ${addons.includes(k) ? 'border-brand-700 bg-brand-50' : 'border-line hover:border-white/20'}`}>
                <input type="checkbox" checked={addons.includes(k)} onChange={() => toggle(k)} className="mt-1 h-4 w-4 flex-none accent-brand-700" />
                <span><span className="font-semibold">{label}</span> <span className="text-brand-700">${price}</span><span className="mt-0.5 block text-sm text-ink-3">{text}</span></span>
              </label>
            ))}
          </div>
          <p className="hint mt-2">Prices are for standard-sized vehicles. A full detail already includes the wash and interior clean.</p>
        </details>
        <Textarea f={f} name="notes" label="Anything else? (optional)" rows={3} />
        <FormStatus f={f} />
        {payNow && days > 0 && <Tip choice={tipChoice} setChoice={setTipChoice} other={tipOther} setOther={setTipOther} baseCents={price.total} tipCents={tipCents} payCents={payCents} />}
        {payNow && days > 0 && <InlineCard ref={cardRef} amount={payCents} fallback={<p className="text-sm text-ink-3"><b>Prepaid booking.</b> You’ll add your card on the next step: we hold {fmt(payCents)} and only charge it once we confirm your ride.</p>} />}
        {payNow && (
          <Check f={f} name="agreeTerms" required>
            I agree to the <Link to="/refund-policy/">Terms of Service and Refund Policy</Link>, including that cancelled rides get credit and not refunds, and that extra parking days, waiting time and any added services are charged to the card I pay with.
          </Check>
        )}
        <SubmitButton f={f}>{!payNow ? 'Send my parking request' : days ? `Book now · ${fmt(payCents)}` : 'Pick your dates to book'}</SubmitButton>
        <p className="text-sm text-ink-3">{payNow ? 'Your card is only charged once we confirm.' : 'Nothing is charged here; we call you with a price.'} Flying within a few hours? Call <a href={telHref}>{business.phone.display}</a>.</p>
      </form>
      <aside className="lg:sticky lg:top-24 lg:self-start">
        <div className="card" aria-live="polite">
          <p className="font-semibold text-white">{payNow ? 'Your price' : 'Your estimate'}</p>
          <dl className="mt-3 space-y-2 text-[15px]">
            <div className="flex justify-between gap-3"><dt>Parking {days ? `(${days} day${days > 1 ? 's' : ''})` : '(pick your dates)'}</dt><dd>{rides ? money(parking) : 'Quoted'}</dd></div>
            <div className="flex justify-between gap-3"><dt>Rides to/from YHZ ({rides})</dt><dd>{money(rides * PARK_RIDE)}</dd></div>
            {addonTotal > 0 && <div className="flex justify-between gap-3"><dt>Extras</dt><dd>{money(addonTotal)}</dd></div>}
            <div className="flex justify-between gap-3"><dt>HST (14%){payNow ? ' on rides and extras' : ''}</dt><dd>{fmt(price.hst)}</dd></div>
            {tipCents > 0 && <div className="flex justify-between gap-3"><dt>Tip</dt><dd>{fmt(tipCents)}</dd></div>}
            <div className="flex justify-between gap-3 border-t border-line pt-2 text-lg font-bold text-white"><dt>{payNow ? 'Total' : 'Estimated total'}</dt><dd>{fmt(payCents)}</dd></div>
          </dl>
          <p className="mt-1 text-xs text-ink-3">{large ? 'Larger vehicle: parking shown at the standard rate; we’ll confirm yours. ' : ''}{payNow ? 'Held on your card, and charged once we confirm.' : 'An estimate, not a charge.'}</p>
        </div>
      </aside>
    </div>
  );
}
