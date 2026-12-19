// 48 Taxi & Limo pricing: the ONE place fares are worked out.
// Used by the booking form, the fare estimator, the price pages and the Netlify fare-estimate
// function. The office sets the numbers in the admin app (Prices tab): per km, minimum, long
// trips, extra stops, each car's surcharge, hourly rates and tour prices. The site loads them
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
  surcharges: Object.fromEntries(VEHICLES.map((v) => [v.model, v.surcharge])),
  hourly: { sedan: 60, compact_suv: 70, suv: 90, luxury_suv: 150 },
  tour_default: 200,
  tours: {},
};
/** Per km, minimum, long trips and stops, from the office's rates. */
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

export const ADDONS = {
  meetGreet: 20,
  seat: 10, // child / booster seat, per seat
  infantSeat: 15, // infant rear-facing seat
  wakeUpCall: 2,
  delivery: 15, // per drop during a ride
  assistBags: 10, // to the door
  assistBagsHeavy: 20, // stairs, or 4+ heavy bags
  pet: 10, // per pet carrier, covers cleaning
  oversize: 10, // sports / oversize item or golf bag
};

// Price list as shown on the website.
export const ADDON_LIST = [
  ['Extra stop', '$5 per stop', 'Add $10 if the stop runs over 5 minutes'],
  ['Meet & greet', '$20', 'Driver parks and waits inside arrivals with a name sign'],
  ['Child / booster seat', '$10 per seat', 'Infant rear-facing seat $15'],
  ['Wake-up call', '$2', ''],
  ['Deliveries', '$15 per drop', 'During a ride. A standalone delivery uses the normal fare formula'],
  ['Assist with bags', '$10', 'To the door. $20 for stairs or 4 or more heavy bags'],
  ['Pet carrier (dog or cat)', '$10 per pet', 'Covers cleaning'],
  ['Sports / oversize item, golf bag', '$10 per item', ''],
  ['Personal item, carry-on, check-in bags', 'Free', 'Standard luggage is included'],
  ['Stroller, garment case', 'Free', ''],
];

export const WAITING_LIST = [
  ['Airport pickup', '30 minutes after the flight lands', '$0.75/min ($45/hour)'],
  ['All other pickups', '10 minutes after the scheduled time', '$0.75/min ($45/hour)'],
];

export const WAITING_TERMS = 'Waiting time beyond the free waiting period (30 minutes after landing for airport pickups, 10 minutes for other pickups) is billed at $0.75 per minute, and is added to the fare along with any additional services used during the ride.';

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
export function quote({ km = null, vehicle = DEFAULT_VEHICLE, stops = 0, roundTrip = false, extras = {}, extrasOnly = false, base = null, rates = null }) {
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
  if (extras.meetGreet) add('Meet & greet', ADDONS.meetGreet);
  const s = extras.seats || {};
  const std = (s.highback || 0) + (s.backless || 0);
  add(`Booster seats × ${std}`, std * ADDONS.seat);
  add(`Infant seats × ${s.infant || 0}`, (s.infant || 0) * ADDONS.infantSeat);
  if (extras.wakeUpCall) add('Wake-up call', ADDONS.wakeUpCall);
  if (extras.assistBags === 'door') add('Assist with bags', ADDONS.assistBags);
  if (extras.assistBags === 'heavy') add('Assist with bags (stairs / 4+ heavy bags)', ADDONS.assistBagsHeavy);
  add(`Pet carriers × ${extras.pets || 0}`, (extras.pets || 0) * ADDONS.pet);
  add(`Sports / oversize items × ${extras.oversize || 0}`, (extras.oversize || 0) * ADDONS.oversize);

  // Hourly and tours: the set price plus extras. Without a price (a custom tour) only the extras.
  const shown = base || extrasOnly ? lines.filter((l) => l.kind === 'extra') : lines;
  if (base) shown.unshift({ label: base.label, amount: cents(base.amount), kind: 'base' });
  const total = cents(shown.reduce((t, l) => t + l.amount, 0));
  return { lines: shown, total, exact: base ? true : known, km: known && !base ? km : null, extrasOnly: extrasOnly && !base };
}

/** Example fares for the price pages (10 km city ride, YHZ ↔ downtown 38 km, 80 km trip). */
export const EXAMPLE_TRIPS = [
  { label: 'Short city ride', km: 10 },
  { label: 'Halifax Stanfield (YHZ) to downtown Halifax', km: 38 },
  { label: 'Longer trip', km: 80 },
];
