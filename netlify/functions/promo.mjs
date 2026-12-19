import { adminBase } from '../lib/admin.mjs';
// POST /api/promo: the booking form's "Apply" button for a promo code. Asks the admin app
// (where the office makes the codes) whether the code works and what it takes off. The admin
// app works the discount out again when the booking is saved, so this answer is only for show.
const json = (status, body) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });

export default async (req) => {
  if (req.method !== 'POST') return json(405, { error: 'POST only' });
  const origin = req.headers.get('origin');
  if (origin && new URL(origin).host !== new URL(req.url).host) return json(403, { error: 'Forbidden' });
  let input;
  try {
    input = JSON.parse((await req.text()).slice(0, 2000));
  } catch {
    return json(400, { error: 'Invalid JSON' });
  }
  const code = String(input.code || '').trim().slice(0, 30);
  if (!code) return json(400, { error: 'Enter a promo code.' });
  const admin = adminBase();
  if (!admin || !process.env.WEB_BOOKING_SECRET) return json(503, { error: 'Promo codes can’t be checked right now. Call us and we’ll apply it.' });
  try {
    const res = await fetch(`${admin}/api/promo-check`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-webhook-secret': process.env.WEB_BOOKING_SECRET },
      body: JSON.stringify({ code, amount_cents: Math.round(Number(input.amountCents)) || undefined }),
      signal: AbortSignal.timeout(6000),
    });
    const body = await res.json().catch(() => ({}));
    // A code that doesn't work is an answer, not an error.
    if (!res.ok) return res.status >= 500 ? json(502, { error: 'Promo codes can’t be checked right now. Call us and we’ll apply it.' }) : json(200, { ok: false, error: body.error || 'That promo code isn’t valid.' });
    const { code: c, label, percent_off, amount_off_cents } = body;
    return json(200, { ok: true, code: c, label, percentOff: percent_off ?? null, amountOffCents: amount_off_cents ?? null });
  } catch (e) {
    console.error('Could not reach the admin app for a promo code:', e.message);
    return json(502, { error: 'Promo codes can’t be checked right now. Call us and we’ll apply it.' });
  }
};

export const config = { path: '/api/promo' };
