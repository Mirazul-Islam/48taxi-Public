// Sends a website booking straight into the 48 Taxi admin app, where it shows up in the
// bookings list (and as an alert on the office's phones) within seconds.
// Env vars (Netlify → Site configuration → Environment variables):
//   ADMIN_URL          – the admin app's address, e.g. https://admin.48taxi.co
//   WEB_BOOKING_SECRET – the same long random value set on the admin site
// The admin ignores a submission it has already saved (same submissionId), so sending the
// same booking twice is harmless.

/**
 * The admin app's address from ADMIN_URL, forgiving how it was typed: "48taxi.netlify.app",
 * "https://48taxi.netlify.app/" and "https://48taxi.netlify.app/admin" all give
 * "https://48taxi.netlify.app". Empty when it isn't set or can't be read.
 */
export function adminBase() {
  let raw = (process.env.ADMIN_URL || '').trim().replace(/^['"]|['"]$/g, '');
  if (!raw) return '';
  if (!/^https?:\/\//i.test(raw)) raw = `https://${raw}`;
  try {
    return new URL(raw).origin;
  } catch {
    console.error('ADMIN_URL is not a web address:', raw);
    return '';
  }
}

export const adminConfigured = () => Boolean(adminBase() && process.env.WEB_BOOKING_SECRET);

export async function sendToAdmin(fields) {
  const url = `${adminBase()}/api/web-booking`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-webhook-secret': process.env.WEB_BOOKING_SECRET },
    body: JSON.stringify(fields),
    signal: AbortSignal.timeout(10_000),
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(`Admin answered ${res.status}: ${body.error || 'no details'}`);
  return body; // { ok, ref, duplicate? }
}
