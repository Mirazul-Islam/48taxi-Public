// The office's hourly rates and tour prices, loaded once from the admin app (via /api/rates).
// Until they arrive, and in the prerendered pages, the defaults in pricing.js are shown.
import { useEffect, useState } from 'react';
import { DEFAULT_RATES, HOURLY_CLASSES } from './pricing.js';

let cached = null;
let pending = null;

const nums = (o) => Object.fromEntries(Object.entries(o || {}).filter(([, v]) => typeof v === 'number'));
const merge = (r) => ({
  distance: { ...DEFAULT_RATES.distance, ...nums(r?.distance) },
  surcharges: { ...DEFAULT_RATES.surcharges, ...nums(r?.surcharges) },
  hourly: { ...DEFAULT_RATES.hourly, ...Object.fromEntries(Object.entries(r?.hourly || {}).filter(([, v]) => typeof v === 'number')) },
  tour_default: typeof r?.tour_default === 'number' ? r.tour_default : DEFAULT_RATES.tour_default,
  tours: r?.tours || {},
});

export function loadRates() {
  pending ??= fetch('/api/rates')
    .then((res) => (res.ok ? res.json() : {}))
    .then((b) => (cached = merge(b.rates)))
    .catch(() => (cached = merge(null)));
  return pending;
}

export function useRates() {
  const [rates, setRates] = useState(cached || DEFAULT_RATES);
  useEffect(() => {
    let live = true;
    loadRates().then((r) => live && setRates(r));
    return () => { live = false; };
  }, []);
  return rates;
}

/** Hourly rates for the price pages: [label, '$60 / hour', 'Toyota Corolla, Toyota Camry, Lincoln MKS']. */
export function useHourlyList() {
  const rates = useRates();
  return HOURLY_CLASSES.map((c) => [c.label, `$${rates.hourly[c.key]} / hour`, c.cars.join(', ')]);
}
