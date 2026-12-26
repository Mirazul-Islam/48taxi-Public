// POST /api/reservation: the "My reservation" page. Passes a lookup, or a request to cancel or
// reschedule, to the admin app, which checks the confirmation number and last name (and, for a request, the phone or email).
import { adminBase, adminConfigured } from '../lib/admin.mjs';

const json = (status, body) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
const DOWN = 'We can’t look up reservations right now. Please call us and we’ll help.';
const text = (v, n) => String(v ?? '').trim().slice(0, n);

export default async (req, context) => {
  if (req.method !== 'POST') return json(405, { error: 'POST only' });
  if (!(req.headers.get('content-type') || '').includes('application/json')) return json(415, { error: 'Send JSON' });
  const origin = req.headers.get('origin');
  if (origin && new URL(origin).host !== new URL(req.url).host) return json(403, { error: 'Forbidden' });
  let b;
  try {
    b = JSON.parse((await req.text()).slice(0, 5000));
  } catch {
    return json(400, { error: 'Invalid JSON' });
  }
  if (!text(b?.ref, 40)) return json(400, { error: 'Enter your confirmation number.' });
  if (!text(b?.name, 120)) return json(400, { error: 'Enter the last name on the booking.' });
  if (!adminConfigured()) return json(503, { error: DOWN });
  const time = (t) => (t ? { date: text(t.date, 10), time: text(t.time, 8) } : undefined);
  try {
    const res = await fetch(`${adminBase()}/api/reservation`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-webhook-secret': process.env.WEB_BOOKING_SECRET, 'x-visitor-ip': context?.ip || '' },
      body: JSON.stringify({
        action: b.action === 'request' ? 'request' : 'look', ref: text(b.ref, 40), name: text(b.name, 120), contact: text(b.contact, 200),
        kind: text(b.kind, 12), note: text(b.note, 500), times: { out: time(b.times?.out), back: time(b.times?.back) },
      }),
      signal: AbortSignal.timeout(9000),
    });
    const body = await res.json().catch(() => ({}));
    // 401 means the two sites' secrets don't match: our problem, not the customer's.
    if (res.status >= 500 || res.status === 401 || (!res.ok && !body.error)) {
      console.error('Reservation lookup: the admin app answered', res.status);
      return json(502, { error: DOWN });
    }
    return json(res.status === 200 ? 200 : res.status, body);
  } catch (e) {
    console.error('Could not reach the admin app for a reservation:', e.message);
    return json(502, { error: DOWN });
  }
};

export const config = { path: '/api/reservation' };
