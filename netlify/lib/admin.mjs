// Sends a website booking straight into the 48 Taxi admin app, where it shows up in the
// bookings list (and as an alert on the office's phones) within seconds.
// Env vars (Netlify → Site configuration → Environment variables):
//   ADMIN_URL          – the admin app's address, e.g. https://admin.48taxi.co
//   WEB_BOOKING_SECRET – the same long random value set on the admin site
// The admin ignores a submission it has already saved (same submissionId), so sending the
// same booking twice is harmless.

export const adminConfigured = () => Boolean(process.env.ADMIN_URL && process.env.WEB_BOOKING_SECRET);

export async function sendToAdmin(fields) {
  const url = `${process.env.ADMIN_URL.replace(/\/+$/, '')}/api/web-booking`;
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
