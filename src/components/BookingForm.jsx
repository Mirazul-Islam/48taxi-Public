import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm, Input, Select, Textarea, Check, Honeypot, FormStatus, SubmitButton, Field } from './form-kit.jsx';
import AddressInput, { addrText } from './AddressInput.jsx';
import { YHZ, isYhzText } from '../lib/maps.js';
import { airlines, luggageTypes } from '../data/content.js';
import { tours, tourFor, sunsetPickup } from '../data/tours.js';
import { business } from '../data/site.js';
import { VEHICLES, DEFAULT_VEHICLE, HOURS, hourlyRate, hourlyClassFor, tourPrice, tourTotal, tourPriceText, quote, vehiclesWith, extrasRates, waitingRates, waitingTerms } from '../lib/pricing.js';
import { useRates } from '../lib/rates.js';
import { QuoteBreakdown, useRoute, displayLines } from './Pricing.jsx';
import { money } from '../data/fares.js';
import { Cutout, ItemCounter } from './Visuals.jsx';
import { Icon } from './ui.jsx';
import CardStep, { InlineCard } from './CardStep.jsx';
import { scrollToY } from '../lib/motion.js';

// The booking form, in three short steps: the trip, the ride, then contact details and payment.
// Optional things (luggage, car seats, pets, extras) start as a yes/no question and only open
// up when the answer is yes. Everything is still sent to the office exactly as before.

const SERVICE = [
  ['airport', 'Airport', 'To or from Halifax Stanfield', 'plane'],
  ['p2p', 'Ride', 'From one address to another', 'pin'],
  ['hourly', 'By the hour', 'Driver stays with you', 'clock'],
  ['tours', 'Tour', 'Private Nova Scotia tours', 'star'],
];
// One car of each kind to choose from first; "See all" shows the rest.
const TOP_CARS = ['Toyota Camry', 'Toyota Highlander', 'Honda Odyssey', 'Cadillac Escalade'];
const STEPS = ['Trip', 'Ride', 'Details & pay'];
// Prices come from the office's rates (admin Prices tab): see extrasRates in pricing.js.
const SEATS = [['highback', 'Highback booster', 'seat'], ['backless', 'Backless booster', 'seat'], ['infant', 'Infant rear-facing seat', 'infant_seat']];
const PET_KEYS = ['petDog', 'petCat', 'petOther'];
const PET_CARRIERS = ['Soft carrier', 'Hard carrier or crate', 'No carrier (on a leash)'].map((c) => [c, c]);
const OVERSIZE_KEYS = ['oversize', 'golf'];
const BAG_TYPES = luggageTypes.filter(([k]) => !PET_KEYS.includes(k));
const PET_TYPES = luggageTypes.filter(([k]) => PET_KEYS.includes(k));
// A flight number has at least one digit; the airline code ("AC") is optional.
const FLIGHT_NO = { pattern: '[A-Za-z0-9 \\-]*[0-9][A-Za-z0-9 \\-]*', title: 'Enter the flight number from your ticket, for example 602', maxLength: 12, autoCapitalize: 'characters', autoComplete: 'off' };
// Not just spaces.
const SOME_TEXT = { pattern: '.*\\S.*', title: 'Enter the airline’s name', maxLength: 60 };
const sum = (o, keys) => keys.reduce((t, k) => t + (o[k] || 0), 0);
const paxNumber = (p) => (p === '8+' ? 8 : Number(p) || 1);

/* ---------- small building blocks ---------- */

function AirportLock({ label }) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-brand-700/35 bg-brand-700/[0.07] p-3 sm:col-span-2">
      <span aria-hidden="true" className="flex h-9 w-9 flex-none items-center justify-center rounded-lg border border-brand-700/40 bg-brand-700/15 text-brand-700"><Icon name={'plane'} className="h-4 w-4" /></span>
      <span className="min-w-0 text-sm"><b className="text-white">{label}: Halifax Stanfield Airport (YHZ)</b><span className="block truncate text-ink-3">{business.airport.address}</span></span>
    </div>
  );
}

/** A row of pill buttons that behaves like radio buttons. options: [[value, label], …] */
export function Pills({ name, value, options, onChange, label, required, className = '' }) {
  return (
    <div className={className} role="radiogroup" aria-label={label}>
      {label && <p className="label">{label}{required && <span className="text-brand-700" aria-hidden="true"> *</span>}</p>}
      <div className="flex flex-wrap gap-2">
        {options.map(([v, l]) => {
          const on = value === v;
          return (
            <label key={v} className={`cursor-pointer rounded-full border px-4 py-2.5 text-[15px] transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-brand-700 ${on ? 'border-brand-700 bg-brand-700/15 font-semibold text-white' : 'border-white/15 text-ink-2 hover:border-white/35'}`}>
              <input type="radio" name={name} value={v} checked={on} onChange={() => onChange(v)} required={required} className="sr-only" />
              {l}
            </label>
          );
        })}
      </div>
    </div>
  );
}

/** "Do you have X?" No / Yes. The details only appear after a yes. */
export function YesNo({ id, question, sub, value, onChange, children }) {
  return (
    <div className={`rounded-xl border p-4 transition-colors ${value ? 'border-brand-700/50 bg-brand-700/[0.05]' : 'border-line bg-black/20'}`}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="font-semibold text-white" id={`${id}-q`}>{question}</p>
          {sub && <p className="mt-0.5 text-sm text-ink-3">{sub}</p>}
        </div>
        <div className="flex gap-2" role="radiogroup" aria-labelledby={`${id}-q`}>
          {[[false, 'No'], [true, 'Yes']].map(([v, l]) => {
            const on = !!value === v;
            return (
              <label key={l} className={`min-w-[64px] cursor-pointer rounded-full border px-4 py-2 text-center text-[15px] transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-brand-700 ${on ? 'border-brand-700 bg-brand-700/15 font-semibold text-white' : 'border-white/15 text-ink-2 hover:border-white/35'}`}>
                <input type="radio" name={id} checked={on} onChange={() => onChange(v)} className="sr-only" />
                {l}
              </label>
            );
          })}
        </div>
      </div>
      {value && <div className="mt-4">{children}</div>}
    </div>
  );
}

export function Counter({ label, value, onChange, min = 1, max = 8, format = String }) {
  return (
    <div>
      <p className="label">{label}</p>
      <div className="inline-flex items-center gap-1 rounded-full border border-white/15 p-1">
        <button type="button" onClick={() => onChange(Math.max(min, value - 1))} disabled={value <= min} aria-label={`Fewer ${label.toLowerCase()}`} className="h-10 w-10 rounded-full text-xl leading-none transition-colors hover:bg-white/10 disabled:opacity-30">−</button>
        <span className="min-w-[3rem] text-center text-lg font-semibold tabular-nums" aria-live="polite">{format(value)}</span>
        <button type="button" onClick={() => onChange(Math.min(max, value + 1))} disabled={value >= max} aria-label={`More ${label.toLowerCase()}`} className="h-10 w-10 rounded-full text-xl leading-none transition-colors hover:bg-white/10 disabled:opacity-30">+</button>
      </div>
    </div>
  );
}

export function Progress({ step, go, steps = STEPS }) {
  return (
    <ol className="mb-8 grid grid-cols-3 gap-2" aria-label="Booking steps">
      {steps.map((s, i) => {
        const n = i + 1;
        const state = n === step ? 'now' : n < step ? 'done' : 'next';
        const can = n < step; // go back freely; forward only with Continue, so each step is checked
        const inner = (
          <>
            <span className={`block h-1 rounded-full transition-colors ${state === 'next' ? 'bg-white/10' : 'bg-brand-700'}`} />
            <span className={`mt-2 flex items-center gap-1.5 text-[13px] sm:text-sm ${state === 'now' ? 'font-semibold text-white' : 'text-ink-3'}`}>
              <span className={`flex h-5 w-5 flex-none items-center justify-center rounded-full text-[11px] font-bold ${state === 'next' ? 'border border-white/20' : 'bg-brand-700 text-onaccent'}`}>{state === 'done' ? <Icon name={'check'} className="h-3 w-3" /> : n}</span>
              <span className="truncate">{s === 'Details & pay' ? <><span className="sm:hidden">Pay</span><span className="hidden sm:inline">{s}</span></> : s}</span>
            </span>
          </>
        );
        return (
          <li key={s} aria-current={state === 'now' ? 'step' : undefined}>
            {can ? <button type="button" onClick={() => go(n)} className="block w-full text-left">{inner}</button> : <div>{inner}</div>}
          </li>
        );
      })}
    </ol>
  );
}

/* ---------- the form ---------- */

export default function BookingForm() {
  const topRef = useRef(null);
  const headRef = useRef(null);
  const payRef = useRef(null);
  const cardRef = useRef(null);
  const [payError, setPayError] = useState('');
  const [step, setStep] = useState(1);
  const f = useForm('booking', { serviceType: '', tripType: 'One-way', vehicle: DEFAULT_VEHICLE, passengers: '1', requestType: 'Book now', contactPreference: 'Either', assistBags: '' });
  // Back from the card payment page: ?paid=<booking ref>. Read after hydration (pages are pre-rendered).
  const [paidRef, setPaidRef] = useState('');
  useEffect(() => { setPaidRef((new URLSearchParams(window.location.search).get('paid') || '').replace(/[^\w-]/g, '').slice(0, 20)); }, []);
  // The card box (and then the paid message) replaces the form: bring it into view.
  useEffect(() => {
    if (f.status !== 'pay' && !paidRef) return;
    const el = payRef.current;
    if (el) scrollToY(Math.max(0, el.getBoundingClientRect().top + window.scrollY - 110));
  }, [f.status, paidRef]);
  const [today, setToday] = useState('');
  useEffect(() => { const d = new Date(); setToday(new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10)); }, []);

  const v = f.values;
  const [stops, setStops] = useState([]); // address objects
  const [addr, setAddr] = useState({ pickup: null, dropoff: null, retPickup: null, retDropoff: null });
  const setA = (k) => (val) => setAddr((a) => ({ ...a, [k]: val }));
  const [luggage, setLuggage] = useState({});
  const [seats, setSeats] = useState({});
  const [ask, setAsk] = useState({ bags: false, kids: false, pets: false, help: false });
  const setAskKey = (k) => (val) => setAsk((a) => ({ ...a, [k]: val }));
  const [diffReturn, setDiffReturn] = useState(false);
  const [returnOther, setReturnOther] = useState(''); // return airline typed in when it's not on the list

  // Pre-fill from links like /book-now/?service=tours&package=peggys-cove-lighthouse-run (kept from the old site).
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const s = q.get('service');
    const map = { tours: 'tours', airport: 'airport', hourly: 'hourly', p2p: 'p2p' };
    if (map[s]) f.put('serviceType', map[s]);
    const pkg = q.get('package');
    if (pkg && tourFor(pkg)) f.put('tourPackage', tourFor(pkg).slug);
    const dir = q.get('direction');
    if (dir === 'from' || dir === 'to') f.put('airportDirection', dir);
    // Values handed over from the homepage booking bar, the fare calculator or a guide.
    const read = (k) => {
      const text = q.get(k);
      if (!text) return null;
      const lat = parseFloat(q.get(`${k}_lat`));
      const lng = parseFloat(q.get(`${k}_lng`));
      return Number.isFinite(lat) && Number.isFinite(lng) ? { text, lat, lng, placeId: q.get(`${k}_pid`) || '' } : { text };
    };
    const pickup = read('pickup');
    const dropoff = read('dropoff');
    if (s === 'airport' && !dir) f.put('airportDirection', isYhzText(pickup?.text) ? 'from' : 'to');
    if (pickup && !(s === 'airport' && isYhzText(pickup.text))) setA('pickup')(pickup);
    if (dropoff && !(s === 'airport' && isYhzText(dropoff.text))) {
      if (s === 'hourly') f.put('notes', dropoff.text);
      else setA('dropoff')(dropoff);
    }
    if (q.get('date')) f.put('pickupDate', q.get('date'));
    if (q.get('time')) f.put('pickupTime', q.get('time'));
    if (VEHICLES.some((x) => x.model === q.get('vehicle'))) f.put('vehicle', q.get('vehicle'));
    if (q.get('trip') === 'round') f.put('tripType', 'Round trip');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const isAirport = v.serviceType === 'airport';
  const isTour = v.serviceType === 'tours';
  const isHourly = v.serviceType === 'hourly';
  // Hourly charters and tours have no return leg: the driver stays with you.
  const roundTrip = !isHourly && !isTour && v.tripType === 'Round trip';
  const pickup = isAirport && v.airportDirection === 'from' ? YHZ : addr.pickup;
  const dropoff = isAirport && v.airportDirection === 'to' ? YHZ : addr.dropoff;
  const pax = paxNumber(v.passengers);
  const setPax = (n) => f.put('passengers', n >= 8 ? '8+' : String(n));
  // Flight details go with airport rides only (they may be left over from a service picked earlier).
  const otherAirline = isAirport && v.airline === 'Other' ? (v.otherAirline || '').trim() : '';
  const flightNumber = isAirport ? (v.flightNumber || '').trim() : '';
  const returnAirline = !isAirport || !roundTrip ? '' : v.returnAirline === 'Other' ? returnOther.trim() : v.returnAirline || '';
  const returnFlightNumber = isAirport && roundTrip ? (v.returnFlightNumber || '').trim() : '';

  // Only what the customer said yes to is counted and sent.
  const bags = ask.bags ? luggage : {};
  const pets = ask.pets ? luggage : {};
  const seatsUsed = ask.kids ? seats : {};
  const assistBags = ask.help ? v.assistBags : '';
  const petCount = sum(pets, PET_KEYS);
  const [petKind, setPetKind] = useState('');
  const [petCarrier, setPetCarrier] = useState('');
  const luggageText = useMemo(() => {
    const bagText = (ask.bags ? BAG_TYPES : []).filter(([k]) => luggage[k]).map(([k, l]) => `${l} × ${luggage[k]}`);
    const petText = (ask.pets ? PET_TYPES : []).filter(([k]) => luggage[k])
      .map(([k, l]) => `${k === 'petOther' && petKind.trim() ? `Other pet (${petKind.trim().slice(0, 60)})` : l} × ${luggage[k]}`);
    const carrier = PET_CARRIERS.find(([c]) => c === petCarrier)?.[1];
    if (petText.length && carrier) petText[petText.length - 1] += ` (${carrier.toLowerCase()})`;
    return [...bagText, ...(petText.length ? [`Pets: ${petText.join(', ')}`] : [])].join(', ');
  }, [luggage, ask.bags, ask.pets, petKind, petCarrier]);
  const seatText = useMemo(() => (ask.kids ? SEATS.filter(([k]) => seats[k]).map(([k, l]) => `${l} × ${seats[k]}`).join(', ') : ''), [seats, ask.kids]);

  // Live price: the driving distance comes from the route lookup, everything else from the pricing guide.
  // Hourly charters and tours use the office's rates (set in the admin app).
  const rates = useRates();
  const ex = extrasRates(rates);
  const wait = waitingRates(rates);
  const luggagePrice = (k) => (PET_KEYS.includes(k) ? ex.pet : OVERSIZE_KEYS.includes(k) ? ex.oversize : 0);
  const byDistance = !isHourly && !isTour;
  const hours = Math.round(Number(v.hours)) || 0;
  const tour = isTour ? tours.find((t) => t.slug === v.tourPackage) : null;
  const tourName = tour?.name || '';
  // Null when the group is too big for the listed price: the office quotes it.
  const tourAmount = tour ? tourTotal(rates, tour, pax) : null;
  const tourPax = tour?.perPerson ? Math.max(pax, tour.min || 1) : 0;
  const base = isHourly && hours
    ? { label: `${hours} hour${hours > 1 ? 's' : ''} × ${money(hourlyRate(rates, v.vehicle))} · ${hourlyClassFor(v.vehicle).label}`, amount: hours * hourlyRate(rates, v.vehicle) }
    : tourAmount !== null ? { label: `Tour · ${tourName}${tourPax ? ` · ${tourPax} × ${money(tourPrice(rates, tour.slug))}` : ''}`, amount: tourAmount } : null;
  const priced = byDistance || Boolean(base);
  const stopList = stops.filter((x) => addrText(x).trim());
  const route = useRoute({ pickup, dropoff, stops: stopList, vehicle: v.vehicle, roundTrip, enabled: byDistance });
  const q = quote({
    km: route.status === 'ok' ? route.km : null,
    vehicle: v.vehicle,
    stops: stopList.length,
    roundTrip,
    extrasOnly: !byDistance,
    base,
    rates,
    extras: { meetGreet: isAirport && v.meetGreet, seats: seatsUsed, wakeUpCall: v.wakeUpCall, assistBags, pets: petCount, oversize: sum(bags, OVERSIZE_KEYS) },
  });
  const estimateText = `${q.exact ? 'Estimated total' : 'From'} ${money(q.total)} CAD${q.km ? ` (${q.km} km)` : ''}: ${displayLines(q, v.vehicle, roundTrip).map((l) => `${l.label} ${money(l.amount)}`).join('; ')}`;

  // The sunset tour leaves 1.5 hours before sunset, so its pickup time follows the date (they can change it).
  useEffect(() => {
    if (tour?.sunset && v.pickupDate) f.put('pickupTime', sunsetPickup(v.pickupDate));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tour?.sunset, v.pickupDate]);

  // Vehicles that fit the group; if the chosen one no longer fits, pick the first that does.
  const fits = VEHICLES.filter((x) => x.pax >= pax);
  useEffect(() => {
    if (fits.length && !fits.some((x) => x.model === v.vehicle)) f.put('vehicle', fits[0].model);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pax]);

  // A promo code the customer applied (checked with the booking system; it works the discount out
  // again when the booking is saved).
  // Show every car, not just one of each kind (kept up here: hooks can't follow the early returns below).
  const [allCars, setAllCars] = useState(false);
  const [promo, setPromo] = useState(null); // { code, label, percentOff, amountOffCents }
  const totalCents = Math.round(q.total * 100);
  const discountCents = promo ? Math.min(totalCents, promo.percentOff ? Math.round((totalCents * promo.percentOff) / 100) : promo.amountOffCents || 0) : 0;
  const fareCents = totalCents - discountCents;
  // An optional tip for the driver, on the price before any promo code; held and charged with the ride.
  const [tipChoice, setTipChoice] = useState('0'); // '0' | '10' | '15' | '20' | 'other'
  const [tipOther, setTipOther] = useState('');
  const tipCents = tipChoice === 'other'
    ? Math.min(Math.round((Number(tipOther) || 0) * 100), 50000, totalCents)
    : Math.round((totalCents * Number(tipChoice)) / 100);
  const payCents = fareCents + tipCents;

  // Website bookings are prepaid. Rides priced by distance are secured when booked, card box right
  // in the form: the card is held for the price, and charged once the office confirms the ride.
  const payNow = priced && fareCents >= 50;
  const paid = (ref) => {
    setPaidRef(ref || 'received');
    if (ref) window.history.replaceState(null, '', `${window.location.pathname}?paid=${encodeURIComponent(ref)}`);
  };
  const card = {
    check: async () => (cardRef.current ? cardRef.current.check() : true),
    charge: async (url) => {
      const r = await cardRef.current?.charge(url);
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

  const submit = (e) => {
    if (step < 3) {
      // Steps 1 and 2: check what's on screen, then move on (Enter also moves on).
      e.preventDefault();
      if (!e.currentTarget.reportValidity()) return;
      go(step + 1);
      return;
    }
    f.onSubmit(e, {
      pickupAddress: addrText(pickup),
      dropoffAddress: addrText(dropoff),
      stops: stopList.map(addrText),
      luggage: luggageText,
      petCarrier: ask.pets && petCount ? petCarrier : '',
      childSeats: seatText,
      tourPackage: isTour ? (tourName || v.tourPackage) : '',
      hours: isHourly ? String(hours) : '',
      airportDirection: isAirport ? (v.airportDirection === 'from' ? 'From YHZ to destination' : 'From pickup to YHZ') : '',
      airline: isAirport ? v.airline : '',
      otherAirline,
      flightNumber,
      returnAirline,
      returnFlightNumber,
      estimate: estimateText,
      assistBags: { door: `Yes, to the door (${money(ex.assist_door)})`, heavy: `Yes, stairs or 4+ heavy bags (${money(ex.assist_heavy)})` }[assistBags] || '',
      meetGreet: isAirport && v.meetGreet ? true : '',
      returnPickupAddress: roundTrip ? addrText(diffReturn ? addr.retPickup : dropoff) : '',
      returnDropoffAddress: roundTrip ? addrText(diffReturn ? addr.retDropoff : pickup) : '',
      coupon: promo?.code || '',
      tip: payNow && tipCents > 0 ? (tipCents / 100).toFixed(2) : '',
      // What was picked, so the booking system can work the price out again on its side.
      priceInput: byDistance ? JSON.stringify({
        vehicle: v.vehicle, stops: stopList.length, roundTrip, meetGreet: Boolean(isAirport && v.meetGreet),
        seats: (seatsUsed.highback || 0) + (seatsUsed.backless || 0), infantSeats: seatsUsed.infant || 0,
        wakeUpCall: Boolean(v.wakeUpCall), assistBags, pets: petCount, oversize: sum(bags, OVERSIZE_KEYS),
      }) : '',
    }, payNow ? card : null);
  };

  if (paidRef) {
    return (
      <div ref={payRef} role="status" className="rounded-xl border border-green-700/50 bg-green-950/60 p-5">
        <p className="font-semibold text-green-100">Booking request sent. Thank you!</p>
        <p className="mt-1 text-green-100">Your booking number is <b>{paidRef}</b>. Your card is held, not charged: we’ll confirm your ride shortly by your preferred contact method, and only charge your card once it’s confirmed. If we can’t take it, the hold is released.</p>
        {paidRef !== 'received' && <p className="mt-2 text-green-100"><Link to={`/my-reservation/?ref=${encodeURIComponent(paidRef)}`} className="font-semibold text-green-100">Check, reschedule or cancel this ride</Link></p>}
        <button type="button" className="mt-3 text-sm font-semibold text-green-100 underline" onClick={() => window.location.assign(window.location.pathname)}>Book another ride</button>
      </div>
    );
  }
  if (f.status === 'pay') {
    return (
      <div ref={payRef}>
        <CardStep payUrl={f.payUrl} onPaid={paid} initialError={payError} />
      </div>
    );
  }
  if (f.status === 'done') {
    return <FormStatus f={f} title="Booking request received" done={priced && promo && payCents < 50 ? 'Thanks! Your code covers the whole price, so there’s nothing to pay. We’ll confirm your ride shortly.' : 'Thanks! We’ll confirm your ride and price shortly, then email you a secure link to pay by card. Nothing has been charged yet.'} />;
  }

  const priceNote = isTour && !base
    ? `We’ll price your ${tour ? 'group’s' : 'custom'} tour and email you a secure link to pay; these extras are added.`
    : isHourly ? 'Time over what you booked is billed at the same hourly rate.'
      : isTour ? `Private tour for your group, with pickup and drop-off included.${tourPax > pax ? ` This tour is priced for at least ${tourPax} people.` : ''}`
    : route.status === 'unavailable' ? 'We couldn’t measure this route automatically. You pay the price shown now; if the exact fare is higher, we add the difference to your card after the ride.'
      : roundTrip && diffReturn ? 'The return leg is priced as the same distance; we’ll adjust if your return addresses differ.' : undefined;

  // A one-line price shown under steps 1 and 2.
  const pricePeek = !v.serviceType ? null
    : isHourly ? `${money(hourlyRate(rates, v.vehicle))}/hour${hours ? ` · ${money(q.total)} for ${hours} h` : ''}`
      : isTour ? (base ? `${money(q.total)}${tourPax ? ` for ${tourPax} people`.replace('1 people', '1 person') : ''}` : tour ? 'We’ll price this for your group' : v.tourPackage === 'custom' ? 'Custom tour priced by our team' : 'Pick a tour to see your price')
      : route.status === 'ok' ? `${money(q.total)}${q.km ? ` · ${q.km} km` : ''}${route.minutes ? ` · about ${route.minutes} min` : ''}`
        : route.status === 'loading' ? 'Measuring your route…'
          : route.status === 'unavailable' ? `From ${money(q.total)}`
            : 'Pick both addresses from the list to see your price';

  const when = v.pickupDate && v.pickupTime
    ? new Date(`${v.pickupDate}T${v.pickupTime}`).toLocaleString('en-CA', { weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })
    : '';
  const carsThatFit = vehiclesWith(rates).filter((x) => !fits.length || fits.some((y) => y.model === x.model));
  const topCars = carsThatFit.filter((x) => TOP_CARS.includes(x.model) || x.model === v.vehicle);
  const cars = allCars || topCars.length < 2 ? carsThatFit : topCars;
  const service = SERVICE.find(([k]) => k === v.serviceType);

  return (
    <form name="booking" onSubmit={submit} ref={topRef} className="scroll-mt-28">
      <Honeypot f={f} />
      <Progress step={step} go={go} />
      <h2 ref={headRef} tabIndex={-1} className="display text-3xl outline-none sm:text-4xl">{['Where are you going?', 'Your ride', 'Almost done'][step - 1]}</h2>

      {/* ---------------- Step 1: the trip ---------------- */}
      {step === 1 && (
        <div className="mt-6 space-y-6">
          <div role="radiogroup" aria-label="Service">
            <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
              {SERVICE.map(([k, title, sub, icon]) => {
                const on = v.serviceType === k;
                return (
                  <label key={k} className={`relative cursor-pointer rounded-xl border p-3.5 transition-all has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-brand-700 sm:p-4 ${on ? 'border-brand-700 bg-brand-700/[0.08] shadow-[0_10px_40px_-18px_rgba(253,152,0,0.6)]' : 'border-line bg-black/20 hover:border-white/30'}`}>
                    <input type="radio" name="serviceType" value={k} checked={on} onChange={f.set('serviceType')} required className="sr-only" />
                    <Icon name={icon} className={`h-6 w-6 ${on ? 'text-brand-700' : 'text-ink-3'}`} />
                    <span className={`mt-2 block font-semibold ${on ? 'text-white' : 'text-ink'}`}>{title}</span>
                    <span className="mt-0.5 block text-xs leading-snug text-ink-3">{sub}</span>
                  </label>
                );
              })}
            </div>
          </div>

          {v.serviceType && (
            <div className="grid gap-4 sm:grid-cols-2">
              {isAirport && (
                <Pills name="airportDirection" label="Which way?" required value={v.airportDirection} onChange={(x) => f.put('airportDirection', x)} options={[['from', 'From the airport'], ['to', 'To the airport']]} className="sm:col-span-2" />
              )}
              {isTour && (
                <Select f={f} name="tourPackage" label="Which tour?" required options={[...tours.map((t) => [t.slug, `${t.name} · ${tourPriceText(rates, t)}`]), ['custom', 'Custom tour (tell us what you want)']]} className="sm:col-span-2" />
              )}
              {tour && (
                <div className="sm:col-span-2">
                  <Counter label="People on the tour" value={pax} onChange={setPax} format={(n) => (n >= 8 ? '8+' : n)} />
                  <p className="hint">{tourAmount === null ? `This price covers up to ${tour.max} people. Send your request and we’ll quote your group.` : tour.perPerson ? `${money(tourPrice(rates, tour.slug))} per person${tour.min > 1 ? `, for at least ${tour.min} people` : ''}.` : tour.big ? `${money(tourPrice(rates, tour.slug))} for up to ${tour.bigFrom - 1} people, ${money(tourPrice(rates, tour.big))} for ${tour.bigFrom} to ${tour.max}.` : 'One price for your whole group.'}{tour.when ? ` ${tour.when}.` : ''}</p>
                </div>
              )}
              {isTour && v.tourPackage === 'custom' && <Textarea f={f} name="customTour" label="What would you like to see?" required rows={3} className="sm:col-span-2" />}

              {(!isAirport || v.airportDirection) && (
                <>
                  {isAirport && v.airportDirection === 'from' ? (
                    <AirportLock label="Pickup" />
                  ) : (
                    <Field label={isHourly || isTour ? 'Pickup address' : 'From'} required className="sm:col-span-2">
                      {(id) => <AddressInput id={id} name="pickupAddress" required value={addr.pickup} onChange={setA('pickup')} placeholder="Address, hotel or business" />}
                    </Field>
                  )}
                  {stops.map((s, i) => (
                    <div key={i} className="flex items-start gap-2 sm:col-span-2">
                      <Field label={`Stop ${i + 1}`} className="flex-1">
                        {(id) => <AddressInput id={id} value={s} onChange={(val) => setStops(stops.map((x, j) => (j === i ? val : x)))} placeholder="Stop address" />}
                      </Field>
                      <button type="button" onClick={() => setStops(stops.filter((_, j) => j !== i))} className="btn-ghost mt-[26px] min-h-[46px] px-4" aria-label={`Remove stop ${i + 1}`}><Icon name={'x'} className="h-4 w-4" /></button>
                    </div>
                  ))}
                  {isAirport && v.airportDirection === 'to' ? (
                    <AirportLock label="Drop-off" />
                  ) : (
                    <Field label={byDistance ? 'To' : 'Drop-off address (optional)'} required={byDistance} className="sm:col-span-2">
                      {(id) => <AddressInput id={id} name="dropoffAddress" required={byDistance} value={addr.dropoff} onChange={setA('dropoff')} placeholder="Address, hotel or business" />}
                    </Field>
                  )}
                  {stops.length < 4 && (
                    <button type="button" onClick={() => setStops([...stops, null])} className="-mt-1 justify-self-start text-sm font-semibold text-brand-700 sm:col-span-2">+ Add a stop {byDistance && <span className="font-normal text-ink-3">({money(rates.distance.per_stop)} each)</span>}</button>
                  )}

                  <Input f={f} name="pickupDate" type="date" label="Date" required min={today || undefined} />
                  <Input f={f} name="pickupTime" type="time" label={isAirport && v.airportDirection === 'from' ? 'Flight lands at' : 'Pickup time'} required hint={tour?.sunset && v.pickupDate ? '1.5 hours before sunset that day' : undefined} />
                  {isHourly && (
                    <Select f={f} name="hours" label="How many hours?" required placeholder="Choose hours" options={HOURS.map((h) => [String(h), `${h} hour${h > 1 ? 's' : ''}`])} hint={`From ${money(rates.hourly.sedan)}/hour in a sedan. Pick your car in the next step.`} className="sm:col-span-2" />
                  )}

                  {isAirport && (
                    <>
                      <p className="-mb-1 text-sm text-ink-3 sm:col-span-2">{v.airportDirection === 'from' ? 'The flight you’re arriving on. We track it and adjust for delays.' : 'The flight you’re catching, so we get you there on time.'}</p>
                      <Select f={f} name="airline" label="Airline" required placeholder="Choose airline" options={airlines} />
                      <Input f={f} name="flightNumber" label="Flight number" required placeholder="e.g. 602" {...FLIGHT_NO} />
                      {v.airline === 'Other' && <Input f={f} name="otherAirline" label="Airline name" required className="sm:col-span-2" {...SOME_TEXT} />}
                    </>
                  )}

                  {byDistance && (
                  <label className="flex cursor-pointer items-center justify-between gap-4 rounded-xl border border-line bg-black/20 p-4 sm:col-span-2">
                    <span><span className="block font-semibold text-white">Add a return trip</span><span className="block text-sm text-ink-3">Book the way back now, priced the same</span></span>
                    <input type="checkbox" checked={roundTrip} onChange={(e) => f.put('tripType', e.target.checked ? 'Round trip' : 'One-way')} className="peer sr-only" />
                    <span aria-hidden="true" className="relative h-7 w-12 flex-none rounded-full bg-white/15 transition-colors after:absolute after:left-1 after:top-1 after:h-5 after:w-5 after:rounded-full after:bg-white after:transition-transform peer-checked:bg-brand-700 peer-checked:after:translate-x-5 peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-brand-700" />
                  </label>
                  )}
                  {roundTrip && (
                    <>
                      <Input f={f} name="returnDate" type="date" label="Return date" required min={v.pickupDate || today || undefined} />
                      <Input f={f} name="returnTime" type="time" label="Return pickup time" required />
                      {isAirport && (
                        <>
                          <p className="-mb-1 text-sm text-ink-3 sm:col-span-2">{v.airportDirection === 'to' ? 'Your flight back to Halifax. We track it so your driver is there when you land.' : 'Your flight out of Halifax, so we time your pickup.'}</p>
                          <Select f={f} name="returnAirline" label="Return airline" required placeholder="Choose airline" options={airlines} />
                          <Input f={f} name="returnFlightNumber" label="Return flight number" required placeholder="e.g. 603" {...FLIGHT_NO} />
                          {v.returnAirline === 'Other' && (
                            <Field label="Return airline name" required className="sm:col-span-2">
                              {(id) => <input id={id} className="field" value={returnOther} onChange={(e) => setReturnOther(e.target.value)} required {...SOME_TEXT} />}
                            </Field>
                          )}
                        </>
                      )}
                      <label className="flex items-center gap-3 text-[15px] text-ink-2 sm:col-span-2">
                        <input type="checkbox" checked={diffReturn} onChange={(e) => setDiffReturn(e.target.checked)} className="h-4 w-4 accent-brand-700" />
                        Coming back from a different address
                      </label>
                      {diffReturn && (
                        <>
                          <Field label="Return pickup" required>
                            {(id) => <AddressInput id={id} name="returnPickupAddress" required value={addr.retPickup} onChange={setA('retPickup')} airport />}
                          </Field>
                          <Field label="Return drop-off" required>
                            {(id) => <AddressInput id={id} name="returnDropoffAddress" required value={addr.retDropoff} onChange={setA('retDropoff')} airport />}
                          </Field>
                        </>
                      )}
                    </>
                  )}
                </>
              )}
            </div>
          )}
        </div>
      )}

      {/* ---------------- Step 2: the ride ---------------- */}
      {step === 2 && (
        <div className="mt-6 space-y-6">
          <Counter label="Passengers" value={pax} onChange={setPax} format={(n) => (n >= 8 ? '8+' : n)} />
          {pax >= 8 && <p className="-mt-3 text-sm text-ink-3">For 8 or more we send two vehicles. Book one here and tell us in the notes, or call <a href={`tel:${business.phone.tel}`}>{business.phone.display}</a>.</p>}

          <div>
            <p className="label" id="vehicle-label">Vehicle{fits.length < VEHICLES.length && pax < 8 ? <span className="font-normal text-ink-3"> · showing cars for {pax} passengers</span> : null}</p>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4" role="radiogroup" aria-labelledby="vehicle-label">
              {cars.map((x) => {
                const on = v.vehicle === x.model;
                return (
                  <label key={x.model} className={`group relative cursor-pointer overflow-hidden rounded-xl border text-[15px] transition-all duration-300 has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-brand-700 ${on ? 'border-brand-700 bg-brand-700/[0.08] shadow-[0_10px_40px_-18px_rgba(253,152,0,0.6)]' : 'border-line bg-black/20 hover:border-white/30'}`}>
                    <input type="radio" name="vehicle" value={x.model} checked={on} onChange={f.set('vehicle')} className="sr-only" />
                    <span className="relative block h-20 px-2 pt-3 sm:h-24">
                      <span aria-hidden="true" className={`absolute inset-x-4 bottom-2 h-4 rounded-[50%] blur-md transition-colors ${on ? 'bg-brand-700/40' : 'bg-black/60'}`} />
                      <Cutout name={x.img} alt={`${x.year ? `${x.year} ` : ''}${x.model}`} sizes="(min-width: 640px) 220px, 45vw" className="relative h-full w-full" imgClass={`drop-shadow-[0_10px_12px_rgba(0,0,0,0.5)] transition-transform duration-500 ${on ? 'scale-[1.04]' : 'group-hover:scale-[1.04]'}`} />
                    </span>
                    <span className="block px-3 pb-3 pt-1">
                      <span className={`block leading-tight ${on ? 'font-semibold text-white' : 'text-ink'}`}>{x.model}</span>
                      <span className="mt-1 flex flex-wrap items-center justify-between gap-x-2 text-xs text-ink-3"><span>{x.cls} · {x.pax} seats</span><span className={x.surcharge ? 'text-brand-700' : ''}>{x.surcharge ? `+${money(x.surcharge)}` : 'Base fare'}</span></span>
                    </span>
                    {on && <span aria-hidden="true" className="absolute right-2 top-2 flex h-5 w-5 items-center justify-center rounded-full bg-brand-700 text-onaccent"><Icon name={'check'} className="h-3 w-3" /></span>}
                  </label>
                );
              })}
            </div>
            {cars.length < carsThatFit.length && (
              <button type="button" onClick={() => setAllCars(true)} className="btn-ghost mt-3 w-full">See all {carsThatFit.length} cars</button>
            )}
            <p className="hint">Vehicle depends on availability; you’re never charged more than the price shown.</p>
          </div>

          <div className="space-y-3">
            <YesNo id="ask-bags" question="Bringing luggage?" sub="Suitcases, carry-ons, strollers and garment bags are free." value={ask.bags} onChange={setAskKey('bags')}>
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                {BAG_TYPES.map(([k, l]) => <ItemCounter key={k} id={k} label={l} note={luggagePrice(k) ? `+${money(luggagePrice(k))} each` : 'Free'} value={luggage[k] || 0} onChange={(n) => setLuggage({ ...luggage, [k]: n })} />)}
              </div>
            </YesNo>
            <YesNo id="ask-kids" question="Need a child or booster seat?" sub={`Boosters ${money(ex.seat)}, infant seats ${money(ex.infant_seat)}`} value={ask.kids} onChange={setAskKey('kids')}>
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                {SEATS.map(([k, l, key]) => <ItemCounter key={k} id={k} label={l} note={`${money(ex[key])} each`} value={seats[k] || 0} onChange={(n) => setSeats({ ...seats, [k]: n })} />)}
              </div>
            </YesNo>
            <YesNo id="ask-pets" question="Travelling with a pet?" sub={`${money(ex.pet)} per pet (covers cleaning)`} value={ask.pets} onChange={setAskKey('pets')}>
              <p className="label">What kind of pet?</p>
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                {PET_TYPES.map(([k, l]) => <ItemCounter key={k} id={k} label={l} note={`+${money(ex.pet)} each`} value={luggage[k] || 0} onChange={(n) => setLuggage({ ...luggage, [k]: n })} />)}
              </div>
              {petCount > 0 && (
                <div className="mt-4 space-y-4">
                  {(luggage.petOther || 0) > 0 && (
                    <Field label="Which animal?" required>
                      {(id) => <input id={id} className="input" value={petKind} onChange={(e) => setPetKind(e.target.value)} required maxLength={60} placeholder="For example: rabbit, bird" />}
                    </Field>
                  )}
                  <Pills name="petCarrier" label="How will your pet travel?" required value={petCarrier} onChange={setPetCarrier} options={PET_CARRIERS} />
                  <p className="hint">Pets ride in the back. Larger dogs on a leash are welcome; tell us their size in the notes if you think we should send a bigger car.</p>
                </div>
              )}
            </YesNo>
            {isAirport && (
              <label className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition-colors ${v.meetGreet ? 'border-brand-700/50 bg-brand-700/[0.05]' : 'border-line bg-black/20'}`}>
                <input type="checkbox" checked={!!v.meetGreet} onChange={f.set('meetGreet')} className="mt-1 h-4 w-4 flex-none accent-brand-700" />
                <span><span className="block font-semibold text-white">Meet & greet inside arrivals <span className="font-normal text-brand-700">+{money(ex.meet_greet)}</span></span><span className="block text-sm text-ink-3">Your driver waits inside with a name sign and helps with your bags.</span></span>
              </label>
            )}
            <details className="group rounded-xl border border-line bg-black/20 p-4 [&_summary::-webkit-details-marker]:hidden">
              <summary className="flex cursor-pointer items-center justify-between font-semibold text-white">More options<span className="text-sm font-normal text-ink-3 group-open:hidden">Help with bags, wake-up call</span></summary>
              <div className="mt-4 space-y-4">
                <YesNo id="ask-help" question="Need help with your bags?" sub="Your driver carries them for you." value={ask.help} onChange={setAskKey('help')}>
                  <Pills name="assistBags" value={v.assistBags} onChange={(x) => f.put('assistBags', x)} required options={[['door', `To the door (${money(ex.assist_door)})`], ['heavy', `Stairs or 4+ heavy bags (${money(ex.assist_heavy)})`]]} />
                </YesNo>
                <Check f={f} name="wakeUpCall">Wake-up call before an early pickup ({money(ex.wake_up)})</Check>
              </div>
            </details>
          </div>
        </div>
      )}

      {/* ---------------- Step 3: details & pay ---------------- */}
      {step === 3 && (
        <div className="mt-6 space-y-8">
          <div className="rounded-xl border border-line bg-black/20 p-4 text-[15px]">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 space-y-1">
                <p className="font-semibold text-white">{service?.[1]}{isTour && v.tourPackage ? `: ${tours.find((t) => t.slug === v.tourPackage)?.name || 'Custom tour'}` : ''}{roundTrip ? ' · return trip' : ''}</p>
                {when && <p className="text-ink-2">{when}</p>}
                <p className="text-ink-2"><span className="break-words">{addrText(pickup) || 'Pickup'}</span>{addrText(dropoff) ? <> <Icon name={'arrow'} className="mx-1 inline h-3.5 w-3.5 align-[-2px] text-ink-3" /> <span className="break-words">{addrText(dropoff)}</span></> : null}</p>
                {flightNumber && <p className="text-sm text-ink-3">Flight: {otherAirline || v.airline} {flightNumber}{returnFlightNumber ? ` · Return flight: ${returnAirline} ${returnFlightNumber}` : ''}</p>}
                {stopList.length > 0 && <p className="text-sm text-ink-3">{stopList.length} stop{stopList.length > 1 ? 's' : ''} on the way</p>}
              </div>
              <button type="button" onClick={() => go(1)} className="flex-none text-sm font-semibold text-brand-700">Edit</button>
            </div>
            <div className="mt-3 flex items-start justify-between gap-3 border-t border-line pt-3">
              <p className="text-ink-2">{v.vehicle} · {v.passengers} passenger{v.passengers === '1' ? '' : 's'}{luggageText ? ` · ${luggageText}` : ''}{seatText ? ` · ${seatText}` : ''}</p>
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
            <summary className="cursor-pointer text-sm font-semibold text-brand-700">+ Add a note for your driver</summary>
            <div className="mt-4">
              <Textarea f={f} name="notes" label="Notes for your driver" rows={3} placeholder="Building entrance, gate code, anything we should know" />
            </div>
          </details>

          <div className="rounded-xl border border-line bg-band p-5 sm:p-6">
            <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
              <p className="text-lg font-semibold">Your price</p>
              <p className="text-sm text-ink-3">{priced ? `Your ${isHourly ? 'charter' : isTour ? 'tour' : 'ride'} and any extras` : 'Extras you’ve picked'}</p>
            </div>
            {byDistance && route.status === 'loading' && <p className="mb-2 text-sm text-ink-3">Measuring your route…</p>}
            {q.lines.length ? (
              <QuoteBreakdown q={q} vehicle={byDistance ? v.vehicle : undefined} roundTrip={roundTrip} minutes={route.status === 'ok' ? route.minutes : null} note={priceNote} />
            ) : (
              <p className="text-[15px] text-ink-3">{isTour ? `We’ll price your ${tour ? 'group’s' : 'custom'} tour and email you a secure link to pay.` : 'Choose how many hours to see your price.'} Any extras you add will appear here.</p>
            )}
            <PromoCode promo={promo} setPromo={setPromo} amountCents={priced ? totalCents : 0} discountCents={discountCents} payCents={fareCents} hideTotal={payNow && tipCents > 0} />
            {payNow && <Tip choice={tipChoice} setChoice={setTipChoice} other={tipOther} setOther={setTipOther} baseCents={totalCents} tipCents={tipCents} payCents={payCents} />}
            {payNow && (
              <InlineCard
                ref={cardRef}
                amount={payCents}
                fallback={
                  <p className="mt-4 flex gap-2 border-t border-line pt-4 text-sm">
                    <Icon name={'lock'} className="mt-0.5 h-4 w-4 flex-none text-brand-700" />
                    <span><b>Prepaid booking.</b> You’ll add your card on the next step: we hold {money(payCents / 100)} and only charge it once we confirm your ride. Your card is kept on file for extras like waiting time, and we always email you.</span>
                  </p>
                }
              />
            )}
            {!payNow && (
              <p className="mt-4 flex gap-2 border-t border-line pt-4 text-sm">
                <Icon name={'lock'} className="mt-0.5 h-4 w-4 flex-none text-brand-700" />
                <span><b>Prepaid booking.</b> We’ll confirm the price, then email you a secure link to pay by card.</span>
              </p>
            )}
            <p className="mt-3 text-xs text-ink-3">{waitingTerms(rates)} HST is included; gratuity isn’t. See <Link to="/schedule/">all prices</Link>.</p>
          </div>

          <Check f={f} name="agreeTerms" required>
            I agree to the <Link to="/refund-policy/">Terms of Service and Refund Policy</Link>, including that cancelled rides get credit and not refunds, and that waiting time beyond the free waiting period ({wait.free_airport_min} minutes after landing for airport pickups, {wait.free_other_min} minutes for other pickups) is billed at ${wait.per_minute.toFixed(2)} per minute and {payNow ? 'charged to the card I pay with' : 'added to my fare'}, along with any additional services used during the ride.
          </Check>
          <FormStatus f={f} />
        </div>
      )}

      {/* ---------------- navigation ---------------- */}
      <div className="mt-8 border-t border-line pt-5">
        {step < 3 && pricePeek && (
          <p className="mb-4 flex items-center justify-between gap-3 text-sm">
            <span className="text-ink-3">{byDistance && route.status === 'ok' ? 'Your price' : 'Price'}</span>
            <span className={(byDistance && route.status === 'ok') || base ? 'text-lg font-semibold text-white tabular-nums' : 'text-right text-ink-2'} aria-live="polite">{pricePeek}</span>
          </p>
        )}
        <div className="flex flex-wrap-reverse items-center gap-3">
          {step > 1 && <button type="button" onClick={() => go(step - 1)} className="btn-ghost">Back</button>}
          {step < 3 ? (
            <button type="submit" className="btn-primary flex-1 sm:flex-none">Continue</button>
          ) : (
            <SubmitButton f={f}>{payNow ? `Book now · ${money(payCents / 100)}` : 'Send booking request'}</SubmitButton>
          )}
        </div>
      </div>
    </form>
  );
}

/* ---------- tip ---------- */

const TIP_CHOICES = [['0', 'No tip'], ['10', '10%'], ['15', '15%'], ['20', '20%'], ['other', 'Other']];

export function Tip({ choice, setChoice, other, setOther, baseCents, tipCents, payCents }) {
  return (
    <fieldset className="mt-4 border-t border-line pt-4">
      <legend className="sr-only">Tip for your driver</legend>
      <p className="flex items-baseline justify-between gap-3">
        <span className="font-semibold text-white">Tip for your driver</span>
        <span className="text-sm text-ink-3">Optional</span>
      </p>
      <div className="mt-2 grid grid-cols-5 gap-1.5" role="radiogroup" aria-label="Tip for your driver">
        {TIP_CHOICES.map(([k, label]) => (
          <button key={k} type="button" role="radio" aria-checked={choice === k} onClick={() => setChoice(k)}
            className={`flex min-h-12 flex-col items-center justify-center rounded-lg border px-1 py-1.5 text-sm font-semibold leading-tight transition-colors ${choice === k ? 'border-brand-700 bg-brand-700/15 text-white' : 'border-line text-ink-2 hover:border-ink-3'}`}>
            <span className={k === '0' ? 'text-[13px]' : ''}>{label}</span>
            {k !== '0' && k !== 'other' && <span className="text-[11px] font-normal tabular-nums text-ink-3">{money(Math.round((baseCents * Number(k)) / 100) / 100)}</span>}
          </button>
        ))}
      </div>
      {choice === 'other' && (
        <label className="mt-3 flex items-center gap-2">
          <span className="text-sm text-ink-2">Tip amount</span>
          <input inputMode="decimal" autoFocus value={other} onChange={(e) => setOther(e.target.value.replace(/[^\d.]/g, '').slice(0, 6))}
            className="field min-w-0 flex-1" placeholder="$ e.g. 10" aria-label="Tip amount in dollars" />
        </label>
      )}
      {tipCents > 0 && (
        <p className="mt-3 flex items-center justify-between gap-3 font-semibold text-white">
          <span>You pay, with tip</span><span className="text-lg tabular-nums">{money(payCents / 100)}</span>
        </p>
      )}
    </fieldset>
  );
}

/* ---------- promo code ---------- */

export function PromoCode({ promo, setPromo, amountCents, discountCents, payCents, hideTotal }) {
  const [open, setOpen] = useState(false);
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const apply = async () => {
    const c = code.trim();
    if (!c || busy) return;
    setBusy(true);
    setError('');
    try {
      const res = await fetch('/api/promo', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code: c, amountCents }) });
      const r = await res.json().catch(() => ({}));
      if (!res.ok || !r.ok) throw new Error(r.error || 'That promo code isn’t valid.');
      setPromo({ code: r.code, label: r.label, percentOff: r.percentOff, amountOffCents: r.amountOffCents });
      setCode('');
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };

  if (promo) {
    return (
      <div className="mt-4 border-t border-line pt-4 text-[15px]">
        <p className="flex items-center justify-between gap-3">
          <span className="flex min-w-0 items-center gap-2 text-green-300">
            <Icon name={'check'} className="h-4 w-4 flex-none" />
            <span>Promo <b>{promo.code}</b> ({promo.label})</span>
          </span>
          {amountCents > 0 && <span className="flex-none whitespace-nowrap tabular-nums text-green-300">−{money(discountCents / 100)}</span>}
        </p>
        {amountCents > 0 && !hideTotal && (
          <p className="mt-2 flex items-center justify-between gap-3 font-semibold text-white">
            <span>You pay</span><span className="text-lg tabular-nums">{money(payCents / 100)}</span>
          </p>
        )}
        {!amountCents && <p className="mt-1 text-sm text-ink-3">We take it off when we confirm your price.</p>}
        <button type="button" onClick={() => setPromo(null)} className="mt-1 text-sm font-semibold text-ink-3 underline">Remove</button>
      </div>
    );
  }
  if (!open) {
    return (
      <button type="button" onClick={() => setOpen(true)} className="mt-4 text-sm font-semibold text-brand-700">+ Have a promo code?</button>
    );
  }
  return (
    <div className="mt-4 border-t border-line pt-4">
      <label htmlFor="promo-code" className="label">Promo code</label>
      <div className="flex gap-2">
        <input id="promo-code" value={code} autoFocus autoCapitalize="characters" autoComplete="off" spellCheck={false} maxLength={30}
          onChange={(e) => { setCode(e.target.value.toUpperCase()); setError(''); }}
          onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); apply(); } }}
          className="field min-w-0 flex-1 uppercase" placeholder="e.g. WINTER10" aria-describedby={error ? 'promo-error' : undefined} />
        <button type="button" onClick={apply} disabled={busy || !code.trim()} className="btn-ghost flex-none disabled:opacity-50">{busy ? 'Checking…' : 'Apply'}</button>
      </div>
      {error && <p id="promo-error" role="alert" className="mt-2 text-sm text-red-300">{error}</p>}
    </div>
  );
}
