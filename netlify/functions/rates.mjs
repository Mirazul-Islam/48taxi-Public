import { adminBase } from '../lib/admin.mjs';
// GET /api/rates: hourly rates and tour prices, which the office sets in the admin app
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
    return json(200, { rates: { distance, surcharges, hourly, tour_default: num(r.tour_default), tours } }, 60);
  } catch (e) {
    console.error('Could not reach the admin app for rates:', e.message);
    return json(200, { rates: null });
  }
};

export const config = { path: '/api/rates' };
