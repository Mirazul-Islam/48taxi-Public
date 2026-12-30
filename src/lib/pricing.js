// 48 Taxi & Limo pricing: the ONE place fares are worked out.
// Used by the booking form, the fare estimator, the price pages and the Netlify fare-estimate
// function. The office sets the numbers in the admin app (Prices tab): per km, minimum, long
// trips, extra stops, each car's surcharge, extras (seats, pets, meet & greet…), waiting time,
// hourly rates, each tour's price and Park & Travel. The site loads them
// (src/lib/rates.js) and passes them in as `rates`; the numbers below are the defaults until then.
// The admin works website prices out again with the same rules (its src/shared/rates.ts).
// Source: "48 Taxi & Limo: Pricing Guide" (proposed November 2026).
//
//   Fare = the higher of $48 or ($2 × km), plus the vehicle surcharge.
//   Over 100 km, the Chevy Suburban and Cadillac Escalade are $2.50/km instead of $2/km.

export const PRICING = {
  perKm: 2,
  minimumFare: 48,
  longDistanceKm: 100,
  perStop: 5,
  longStopExtra: 10, // added when a stop runs over 5 minutes (charged after the ride)
  waiting: { perMinute: 0.75, perHour: 45, freeAirportMin: 30, freeOtherMin: 10 },
};

// Typical seating; vehicle selection depends on availability.
export const VEHICLES = [
  // year: as listed on the current 48taxi.co booking form (blank where it shows none). img: picture in public/images.
  { model: 'Toyota Corolla', cls: 'Sedan', pax: 4, surcharge: 0, year: '', img: 'car-corolla' },
  { model: 'Toyota Camry', cls: 'Sedan', pax: 4, surcharge: 0, year: '2024', img: 'car-camry' },
  { model: 'Lincoln MKS', cls: 'Sedan', pax: 4, surcharge: 15, year: '2009', img: 'car-mks' },
  { model: 'Toyota Highlander', cls: 'Mid Size SUV', pax: 6, surcharge: 10, year: '2024', img: 'car-highlander' },
  { model: 'Lincoln MKX', cls: 'Mid Size SUV', pax: 4, surcharge: 15, year: '', img: 'car-mkx' },
  { model: 'Dodge Caravan', cls: 'Mini Van', pax: 6, surcharge: 10, year: '2020', img: 'car-caravan' },
  { model: 'Honda Odyssey', cls: 'Mini Van', pax: 7, surcharge: 10, year: '2018', img: 'car-odyssey' },
  { model: 'Chevy Suburban', cls: 'Full Size SUV', pax: 7, surcharge: 25, longDistancePerKm: 2.5, year: '2018', img: 'car-suburban' },
  { model: 'Cadillac Escalade', cls: 'Full Size SUV', pax: 6, surcharge: 40, longDistancePerKm: 2.5, year: '2019', img: 'car-escalade' },
];
export const DEFAULT_VEHICLE = 'Toyota Camry';

// Hourly charters and tours. The office changes these in the admin app (Prices tab); the website
// loads them from there (src/lib/rates.js) and uses these defaults until then.
// Keep the classes in step with the admin's src/shared/rates.ts.
export const HOURLY_CLASSES = [
  { key: 'sedan', label: 'Sedan', cars: ['Toyota Corolla', 'Toyota Camry', 'Lincoln MKS'] },
  { key: 'compact_suv', label: 'Compact SUV or minivan', cars: ['Toyota Highlander', 'Lincoln MKX', 'Dodge Caravan', 'Honda Odyssey'] },
  { key: 'suv', label: 'SUV', cars: ['Chevy Suburban'] },
  { key: 'luxury_suv', label: 'Luxury SUV', cars: ['Cadillac Escalade'] },
];
export const DEFAULT_RATES = {
  distance: { per_km: PRICING.perKm, minimum: PRICING.minimumFare, long_km: PRICING.longDistanceKm, long_per_km: 2.5, per_stop: PRICING.perStop },
  // Distance from our base: km past free_km to the pickup (and back from the drop-off), at per_km.
  base: { address: '169 Regency Park Drive, Halifax, NS', free_km: 20, per_km: 2, back: true, airport: false },
  surcharges: Object.fromEntries(VEHICLES.map((v) => [v.model, v.surcharge])),
  // Extras, waiting time and Park & Travel: keys as in the admin's src/shared/rates.ts.
  extras: { meet_greet: 20, seat: 10, infant_seat: 15, wake_up: 2, assist_door: 10, assist_heavy: 20, pet: 10, oversize: 10, delivery: 15 },
  waiting: { per_minute: 0.75, free_airport_min: 30, free_other_min: 10 },
  hourly: { sedan: 60, compact_suv: 70, suv: 90, luxury_suv: 150 },
  tour_default: 200,
  tours: {},
  park: { per_day: 1, ride: 48, tax: 14, wash: 39, interior: 69, detail: 149, winter: 20, battery: 25, fuel: 15 },
};
/** Extras (meet & greet, seats, pets…), waiting time and Park & Travel prices, from the office's rates. */
export const extrasRates = (rates) => ({ ...DEFAULT_RATES.extras, ...(rates?.extras || {}) });
export const waitingRates = (rates) => ({ ...DEFAULT_RATES.waiting, ...(rates?.waiting || {}) });
export const parkRates = (rates) => ({ ...DEFAULT_RATES.park, ...(rates?.park || {}) });
export const PARK_ADDONS = [
  ['wash', 'Exterior hand wash'], ['interior', 'Interior cleaning'], ['detail', 'Full detail, inside and out'],
  ['winter', 'Winter ready pickup'], ['battery', 'Battery check and boost'], ['fuel', 'Fuel top up on return'],
];
/**
 * Park & Travel price: days × the daily rate, each ride at the flat rate plus the car's surcharge,
 * the car extras, then tax (HST). addons: keys of PARK_ADDONS. Whole amounts are in cents.
 * The admin works it out again the same way (parkCents in its src/shared/rates.ts) and has the final say.
 */
export function parkQuote(rates, { days, rides, vehicle = DEFAULT_VEHICLE, addons = [] }) {
  const p = parkRates(rates);
  const v = vehicleFor(vehicle, rates);
  const lines = [
    { label: `Parking · ${days} day${days === 1 ? '' : 's'} × ${usd(p.per_day)}`, amount: days * p.per_day },
    { label: `${rides === 2 ? '2 airport rides' : '1 airport ride'} × ${usd(p.ride)}`, amount: rides * p.ride },
    ...(v.surcharge ? [{ label: `${v.model}${rides === 2 ? ' × 2 rides' : ''}`, amount: rides * v.surcharge }] : []),
    ...PARK_ADDONS.filter(([k]) => addons.includes(k)).map(([k, label]) => ({ label, amount: p[k] })),
  ];
  const before = Math.round(lines.reduce((t, l) => t + l.amount, 0) * 100);
  const tax = Math.round((before * p.tax) / 100);
  return { lines, taxRate: p.tax, taxCents: tax, totalCents: before + tax };
}
/** Per km, minimum, long trips and stops, from the office's rates. */
export const baseRates = (rates) => ({ ...DEFAULT_RATES.base, ...(rates?.base || {}) });

/**
 * The distance-from-base line for a quote, or null when there's nothing to add. toKm: base to the
 * pickup; fromKm: drop-off back to base (only counted when the office charges the drive back).
 * Worked out the same way as travelCents() in the admin's src/shared/rates.ts.
 */
export function travelLine(rates, toKm, fromKm, legs = 1) {
  const b = baseRates(rates);
  const over = (km) => (km && km > b.free_km ? km - b.free_km : 0);
  const km = over(toKm) + (b.back ? over(fromKm) : 0);
  if (!km || !b.per_km) return null;
  return { label: `Distance from our base: ${(Math.round(km * 10) / 10).toFixed(1)} km past the free ${b.free_km} km × $${b.per_km}${legs > 1 ? ' × 2 rides' : ''}`, amount: km * b.per_km * legs };
}

export const distanceRates = (rates) => ({ ...DEFAULT_RATES.distance, ...(rates?.distance || {}) });
export const hourlyClassFor = (model) => HOURLY_CLASSES.find((c) => c.cars.includes(model)) || HOURLY_CLASSES[0];
export const hourlyRate = (rates, model) => (rates || DEFAULT_RATES).hourly[hourlyClassFor(model).key] ?? DEFAULT_RATES.hourly[hourlyClassFor(model).key];
export const tourPrice = (rates, slug) => {
  const r = rates || DEFAULT_RATES;
  return r.tours?.[slug] ?? r.tour_default ?? DEFAULT_RATES.tour_default;
};
export const HOURS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
const baseVehicle = (model) => VEHICLES.find((v) => v.model === model) || VEHICLES.find((v) => v.model === DEFAULT_VEHICLE);
/** A car with the office's surcharge for it. */
export const vehicleFor = (model, rates) => {
  const v = baseVehicle(model);
  const s = rates?.surcharges?.[v.model];
  return typeof s === 'number' ? { ...v, surcharge: s } : v;
};
/** The cars with the office's surcharges. */
export const vehiclesWith = (rates) => VEHICLES.map((v) => vehicleFor(v.model, rates));

const usd = (n) => `$${Number.isInteger(n) ? n : n.toFixed(2)}`;

/** Price list as shown on the website, from the office's rates. */
export function addonList(rates) {
  const e = extrasRates(rates);
  const d = distanceRates(rates);
  return [
    ['Extra stop', `${usd(d.per_stop)} per stop`, `Add $${PRICING.longStopExtra} if the stop runs over 5 minutes`],
    ['Meet & greet', usd(e.meet_greet), 'Driver parks and waits inside arrivals with a name sign'],
    ['Child / booster seat', `${usd(e.seat)} per seat`, `Infant rear-facing seat ${usd(e.infant_seat)}`],
    ['Wake-up call', usd(e.wake_up), ''],
    ['Deliveries', `${usd(e.delivery)} per drop`, 'During a ride. A standalone delivery uses the normal fare formula'],
    ['Assist with bags', usd(e.assist_door), `To the door. ${usd(e.assist_heavy)} for stairs or 4 or more heavy bags`],
    ['Pet (dog, cat or other)', `${usd(e.pet)} per pet`, 'Covers cleaning'],
    ['Sports / oversize item, golf bag', `${usd(e.oversize)} per item`, ''],
    ['Personal item, carry-on, check-in bags', 'Free', 'Standard luggage is included'],
    ['Stroller, garment case', 'Free', ''],
  ];
}

/** Waiting time rows for the price pages. */
export function waitingList(rates) {
  const w = waitingRates(rates);
  const after = `$${w.per_minute.toFixed(2)}/min (${usd(Math.round(w.per_minute * 60 * 100) / 100)}/hour)`;
  return [
    ['Airport pickup', `${w.free_airport_min} minutes after the flight lands`, after],
    ['All other pickups', `${w.free_other_min} minutes after the scheduled time`, after],
  ];
}

/** The waiting-time sentence under the booking form's price. */
export function waitingTerms(rates) {
  const w = waitingRates(rates);
  return `Waiting time beyond the free waiting period (${w.free_airport_min} minutes after landing for airport pickups, ${w.free_other_min} minutes for other pickups) is billed at $${w.per_minute.toFixed(2)} per minute, and is added to the fare along with any additional services used during the ride.`;
}

const cents = (n) => Math.round(n * 100) / 100;

/** Per-km rate for a vehicle and distance. */
export function ratePerKm(model, km, rates) {
  const d = distanceRates(rates);
  return km > d.long_km && baseVehicle(model).longDistancePerKm ? d.long_per_km : d.per_km;
}

/** One-way fare for a trip of `km`: higher of the minimum or rate × km, plus the vehicle surcharge. */
export function tripFare(km, model, rates) {
  const v = vehicleFor(model, rates);
  return cents(Math.max(distanceRates(rates).minimum, ratePerKm(v.model, km, rates) * km) + v.surcharge);
}

/**
 * Full quote with a line-by-line breakdown.
 * km: one-way route distance (null when it isn't known yet; the quote is then a "from" price).
 * extras: { meetGreet, seats: {highback, backless, infant}, wakeUpCall, assistBags: '' | 'door' | 'heavy', pets, oversize }
 * base: { label, amount } for hourly charters and tours, which are priced from the office's rates
 *   instead of by distance (the quote is then exact, with only the extras added).
 * Each line has a kind: 'distance' | 'vehicle' | 'stops' | 'base' | 'extra'.
 */
export function quote({ km = null, vehicle = DEFAULT_VEHICLE, stops = 0, roundTrip = false, extras = {}, extrasOnly = false, base = null, travel = null, rates = null }) {
  const v = vehicleFor(vehicle, rates);
  const d = distanceRates(rates);
  const legs = roundTrip ? 2 : 1;
  const known = typeof km === 'number' && km > 0;
  const lines = [];
  const add = (label, amount, kind = 'extra') => amount && lines.push({ label, amount: cents(amount), kind });

  if (known) {
    const rate = ratePerKm(v.model, km, rates);
    const distance = Math.max(d.minimum, rate * km);
    add(rate * km < d.minimum
      ? `Minimum fare (${km.toFixed(1)} km)${legs > 1 ? ' × 2 legs' : ''}`
      : `${km.toFixed(1)} km × $${rate.toFixed(2)}${legs > 1 ? ' × 2 legs' : ''}`, distance * legs, 'distance');
  } else {
    add(`Distance fare: $${d.per_km}/km, $${d.minimum} minimum${legs > 1 ? ' × 2 legs' : ''}`, d.minimum * legs, 'distance');
  }
  add(`${v.model} surcharge${legs > 1 ? ' × 2 legs' : ''}`, v.surcharge * legs, 'vehicle');
  add(`Extra stops × ${stops}`, stops * d.per_stop, 'stops');
  const e = extrasRates(rates);
  if (extras.meetGreet) add('Meet & greet', e.meet_greet);
  const s = extras.seats || {};
  const std = (s.highback || 0) + (s.backless || 0);
  add(`Booster seats × ${std}`, std * e.seat);
  add(`Infant seats × ${s.infant || 0}`, (s.infant || 0) * e.infant_seat);
  if (extras.wakeUpCall) add('Wake-up call', e.wake_up);
  if (extras.assistBags === 'door') add('Assist with bags', e.assist_door);
  if (extras.assistBags === 'heavy') add('Assist with bags (stairs / 4+ heavy bags)', e.assist_heavy);
  add(`Pets × ${extras.pets || 0}`, (extras.pets || 0) * e.pet);
  add(`Sports / oversize items × ${extras.oversize || 0}`, (extras.oversize || 0) * e.oversize);

  // Hourly and tours: the set price plus extras. Without a price (a custom tour) only the extras.
  const shown = base || extrasOnly ? lines.filter((l) => l.kind === 'extra') : lines;
  if (base) shown.unshift({ label: base.label, amount: cents(base.amount), kind: 'base' });
  // Distance from our base, for every kind of ride (unless it's only the extras of an unpriced tour).
  if (travel && (base || !extrasOnly)) shown.push({ label: travel.label, amount: cents(travel.amount), kind: 'travel' });
  const total = cents(shown.reduce((t, l) => t + l.amount, 0));
  return { lines: shown, total, exact: base ? true : known, km: known && !base ? km : null, extrasOnly: extrasOnly && !base };
}

/** Example fares for the price pages (10 km city ride, YHZ ↔ downtown 38 km, 80 km trip). */
export const EXAMPLE_TRIPS = [
  { label: 'Short city ride', km: 10 },
  { label: 'Halifax Stanfield (YHZ) to downtown Halifax', km: 38 },
  { label: 'Longer trip', km: 80 },
];
