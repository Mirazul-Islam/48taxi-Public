// POST /api/book: the booking form sends each request here, and this passes it straight to
// the admin app (see netlify/lib/admin.mjs). The browser also posts the same request to Netlify
// Forms as a backup copy, so nothing is lost if the admin app can't be reached.
import { FORMS } from '../../src/lib/forms.js';
import { adminBase, adminConfigured, sendToAdmin } from '../lib/admin.mjs';
import { parkTravelToBooking } from '../lib/park.mjs';

/** The admin's payment link for this booking, on the admin address this site is set up with. */
export function payLinkOn(admin, payUrl) {
  if (!admin || typeof payUrl !== 'string') return null;
  try {
    // The admin app gives /pay/?t=<token> on this site, or /pay/<token> on its own address.
    const { pathname, searchParams } = new URL(payUrl);
    const m = /^\/pay(?:\/([\w-]{20,64}))?\/?$/.exec(pathname);
    const token = m && (m[1] || searchParams.get('t') || '');
    return token && /^[\w-]{20,64}$/.test(token) ? `${admin}/pay/${token}` : null;
  } catch {
    return null;
  }
}

const json = (status, body) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });

export default async (req) => {
  if (req.method !== 'POST') return json(405, { error: 'POST only' });
  if (!(req.headers.get('content-type') || '').includes('application/json')) return json(415, { error: 'Send JSON' });

  // Only accept requests from this site's own pages.
  const origin = req.headers.get('origin');
  if (origin && new URL(origin).host !== new URL(req.url).host) return json(403, { error: 'Forbidden' });

  const raw = await req.text();
  if (raw.length > 20_000) return json(413, { error: 'Too large' });
  let input;
  try {
    input = JSON.parse(raw);
  } catch {
    return json(400, { error: 'Invalid JSON' });
  }
  // Filled-in honeypot: a bot. Pretend all is well and drop it.
  if (input['bot-field']) return json(200, { ok: true });

  const isPark = input.form === 'park-travel';
  let fields = {};
  for (const k of isPark ? FORMS['park-travel'] : FORMS.booking) {
    const v = input[k];
    if (v === undefined || v === null || v === '' || v === false) continue;
    fields[k] = Array.isArray(v) ? v.slice(0, 6).map((x) => String(x).slice(0, 300)) : String(v).slice(0, 2000);
  }
  if (!fields.name || !(fields.phone || fields.email) || !fields.pickupDate) return json(400, { error: 'Name, phone and date are required' });
  if (!/^[\w-]{8,64}$/.test(fields.submissionId || '')) return json(400, { error: 'Missing submission id' });

  if (isPark) {
    if (!/^(both|to|from)\b/i.test(fields.rides || '')) return json(400, { error: 'Pick a ride' });
    const days = (Date.parse(fields.pickupDate) - Date.parse(fields.dropoffDate)) / 86400000 + 1;
    if (!(days >= 1 && days <= 366)) return json(400, { error: 'Check the parking dates' });
    fields = parkTravelToBooking(fields, { prepaid: true });
  }

  if (!adminConfigured()) return json(503, { error: 'Admin link not configured' });
  try {
    // Where the payment page sends the customer back to when they've paid.
    const returnUrl = `${new URL(req.url).origin}/book-now/`;
    const { ref, payUrl, amountCents } = await sendToAdmin({ ...fields, returnUrl });
    const admin = adminBase();
    // Only ever send the customer on to the admin app's own payment page: take the link's token and
    // put it on the admin address we know (the admin may build links on another address of its own,
    // such as its Netlify URL or a custom domain).
    const safePay = payLinkOn(admin, payUrl);
    // There is something to pay but we can't open it. Never say "received": the office doesn't see it until the card is held.
    if (payUrl && !safePay) throw new Error('unknown payment link format');
    return json(200, { ok: true, ref, payUrl: safePay, amountCents: Number.isInteger(amountCents) ? amountCents : null });
  } catch (e) {
    console.error('Could not reach the admin app:', e.message);
    return json(502, { error: 'Could not reach the booking system' });
  }
};

export const config = { path: '/api/book' };
