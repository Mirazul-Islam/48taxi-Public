// /api/tip/<token>: the tip page's calls, passed on to the admin app (see pay.mjs for why).
// GET: the ride. POST { amount_cents }: a payment for that tip → { url } of the page to pay on.
import { adminBase } from '../lib/admin.mjs';

const json = (status, body) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
const DOWN = 'We couldn’t reach our payment system. Please try again, or call us.';

export default async (req) => {
  const url = new URL(req.url);
  const token = url.pathname.replace(/^\/api\/tip\//, '').replace(/\/$/, '');
  if (!/^[\w-]{16}$/.test(token)) return json(404, { error: 'This tip link isn’t valid.' });
  if (req.method !== 'GET' && req.method !== 'POST') return json(405, { error: 'Method not allowed.' });
  const origin = req.headers.get('origin');
  if (origin && origin !== url.origin) return json(403, { error: 'Forbidden' });
  const admin = adminBase();
  if (!admin) return json(503, { error: DOWN });
  try {
    const res = await fetch(`${admin}/api/tip/${token}`, {
      method: req.method,
      ...(req.method === 'POST' ? { headers: { 'content-type': 'application/json' }, body: (await req.text()).slice(0, 1000) } : {}),
      signal: AbortSignal.timeout(20_000),
    });
    const body = await res.json().catch(() => null);
    if (!body) throw new Error(`status ${res.status}`);
    return json(res.status, body);
  } catch (e) {
    console.error('Could not reach the admin app for a tip:', e.message);
    return json(502, { error: DOWN });
  }
};

export const config = { path: '/api/tip/:token' };
