// Price notes and the few prices that are NOT distance-based (hourly charters).
// Distance fares, vehicle surcharges, extras and waiting time live in src/lib/pricing.js.

export const fareNotes = {
  general:
    'Your fare is based on the driving distance and the vehicle you choose, and you see it before you book. Extra stops, additional services and waiting time beyond the free period are added to the fare. Prices are plus 14% HST, shown as its own line before you book. Gratuity is not included. A minimum gratuity surcharge of 15% applies to all prepaid & billed reservations.',
  longDistance:
    'Long distance trips are priced the same way, from the driving distance and your vehicle, and shown before you book. HST and tolls are extra. 48Taxi & Limo can go up to 20% off the regular price for groups.',
  payment: 'Cash, Visa, Mastercard, American Express and debit accepted.',
};

// Hourly charter rates are set by the office in the admin app (Prices tab); pages show them with
// useHourlyList() in src/lib/rates.js. The defaults live in src/lib/pricing.js (DEFAULT_RATES).

export const groupDiscount = {
  text: 'Up to 20% off the regular price to anywhere outside HRM for groups.',
  groups: ['Seniors', 'Military groups', 'Student groups', 'Wedding groups', 'Prom groups', 'Conference groups', 'University teams'],
};

export const money = (n) => (typeof n === 'number' ? `$${n.toLocaleString('en-CA', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 })}` : n);
