// /api/pay/<token>[/intent|confirm|failed|return]: the card box's calls, passed on to the admin app.
// They go through this site because some office networks and ad blockers block *.netlify.app, where
// the admin app lives: the booking was saved, then the card step failed with "Failed to fetch".
// The token in the pay link is the only key, as on the admin app's own payment page.
import { adminBase } from '../lib/admin.mjs';

const json = (status, body) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
const DOWN = 'We couldn’t reach our payment system. Please try again, or call us.';
const STEPS = { '': 'GET', return: 'GET', intent: 'POST', confirm: 'POST', failed: 'POST' };

export default async (req) => {
  const url = new URL(req.url);
  const [token = '', step = '', ...rest] = url.pathname.replace(/^\/api\/pay\//, '').replace(/\/$/, '').split('/');
  if (!/^[\w-]{8,200}$/.test(token) || rest.length || !Object.hasOwn(STEPS, step)) return json(404, { error: 'Not found.' });
  if (req.method !== STEPS[step]) return json(405, { error: 'Method not allowed.' });
  const origin = req.headers.get('origin');
  if (origin && origin !== url.origin) return json(403, { error: 'Forbidden' });
  const admin = adminBase();
  if (!admin) return json(503, { error: DOWN });
  try {
    const res = await fetch(`${admin}/api/pay/${token}${step ? `/${step}` : ''}`, {
      method: req.method,
      ...(req.method === 'POST' ? { headers: { 'content-type': 'application/json' }, body: (await req.text()).slice(0, 5000) || '{}' } : {}),
      redirect: 'manual',
      signal: AbortSignal.timeout(20_000),
    });
    // Back from the bank's approval page: on to the booking page.
    const to = res.headers.get('location');
    if (step === 'return' && to) return new Response(null, { status: 303, headers: { location: new URL(to, admin).href, 'cache-control': 'no-store' } });
    const body = await res.json().catch(() => null);
    if (!body) throw new Error(`status ${res.status}`);
    // The admin app's own page, for payments the card box can't take (demo mode).
    return json(res.status, res.ok && !step ? { ...body, page: `${admin}/pay/${token}` } : body);
  } catch (e) {
    console.error('Could not reach the admin app for a payment:', step || 'details', e.message);
    return json(502, { error: DOWN });
  }
};

export const config = { path: ['/api/pay/:token', '/api/pay/:token/:step'] };
