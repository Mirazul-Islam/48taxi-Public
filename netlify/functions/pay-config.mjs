import { adminBase } from '../lib/admin.mjs';
// GET /api/pay-config: what the booking form's card box needs before a booking exists
// (payment mode and Stripe's publishable key, both public), from the admin app. Without the
// admin link, or in demo mode, the form uses the admin's payment page after booking instead.
const json = (status, body, maxAge = 0) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json', 'cache-control': maxAge ? `public, max-age=${maxAge}` : 'no-store' },
  });

export default async () => {
  const admin = adminBase();
  if (!admin) return json(200, { mode: null, publishableKey: null });
  try {
    const res = await fetch(`${admin}/api/pay/config`, { signal: AbortSignal.timeout(6000) });
    const body = await res.json();
    if (!res.ok) throw new Error(body.error || `status ${res.status}`);
    const pk = typeof body.publishableKey === 'string' && /^pk_(test|live)_\w+$/.test(body.publishableKey) ? body.publishableKey : null;
    return json(200, { mode: ['demo', 'test', 'live'].includes(body.mode) ? body.mode : null, publishableKey: pk }, 300);
  } catch (e) {
    console.error('Could not reach the admin app for payment settings:', e.message);
    return json(200, { mode: null, publishableKey: null });
  }
};

export const config = { path: '/api/pay-config' };
