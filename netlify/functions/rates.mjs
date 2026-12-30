import { adminBase } from '../lib/admin.mjs';
// GET /api/rates: every price the office sets in the admin app
// (Prices tab). Without the admin link, the website's built-in defaults are used.
const json = (status, body, maxAge = 0) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json', 'cache-control': maxAge ? `public, max-age=${maxAge}` : 'no-store' },
  });

const num = (v) => (typeof v === 'number' && Number.isFinite(v) && v > 0 && v <= 10000 ? v : undefined);
const num0 = (v) => (typeof v === 'number' && Number.isFinite(v) && v >= 0 && v <= 10000 ? v : undefined);

export default async () => {
  const admin = adminBase();
  if (!admin) return json(200, { rates: null });
  try {
    const res = await fetch(`${admin}/api/pay/rates`, { signal: AbortSignal.timeout(6000) });
    const body = await res.json();
    if (!res.ok || !body.rates) throw new Error(body.error || `status ${res.status}`);
    const r = body.rates;
    const hourly = {};
    for (const k of ['sedan', 'compact_suv', 'suv', 'luxury_suv']) hourly[k] = num(r.hourly?.[k]);
    const tours = {};
    for (const [k, v] of Object.entries(r.tours || {})) if (/^[a-z0-9-]{1,80}$/.test(k) && num(v)) tours[k] = v;
    const distance = {};
    for (const k of ['per_km', 'minimum', 'long_km', 'long_per_km', 'per_stop']) distance[k] = num0(r.distance?.[k]);
    const surcharges = {};
    for (const [k, v] of Object.entries(r.surcharges || {})) if (/^[\w .-]{1,60}$/.test(k) && num0(v) !== undefined) surcharges[k] = v;
    const pick0 = (o, keys) => Object.fromEntries(keys.map((k) => [k, num0(o?.[k])]));
    const extras = pick0(r.extras, ['meet_greet', 'seat', 'infant_seat', 'wake_up', 'assist_door', 'assist_heavy', 'pet', 'oversize', 'delivery']);
    const waiting = pick0(r.waiting, ['per_minute', 'free_airport_min', 'free_other_min']);
    const park = pick0(r.park, ['per_day', 'ride', 'tax', 'wash', 'interior', 'detail', 'winter', 'battery', 'fuel']);
    return json(200, { rates: { distance, surcharges, extras, waiting, hourly, tour_default: num(r.tour_default), tours, park } }, 60);
  } catch (e) {
    console.error('Could not reach the admin app for rates:', e.message);
    return json(200, { rates: null });
  }
};

export const config = { path: '/api/rates' };
