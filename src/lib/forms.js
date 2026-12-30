// Netlify Forms registry. Netlify detects forms by scanning static HTML at deploy time, and it
// only stores fields it saw there. Because several fields appear conditionally (return trip,
// tours, etc.), the build writes /__forms.html with every form and every field listed below.
// Keep these lists in sync with the components (scripts/check-seo.mjs verifies this).

export const FORMS = {
  booking: [
    'name', 'email', 'phone', 'contactPreference', 'serviceType', 'airportDirection', 'tourPackage', 'customTour',
    'tripType', 'pickupDate', 'pickupTime', 'pickupAddress', 'dropoffAddress', 'stops', 'airline', 'otherAirline', 'flightNumber',
    'returnDate', 'returnTime', 'returnPickupAddress', 'returnDropoffAddress', 'returnAirline', 'returnFlightNumber',
    'hours', 'vehicle', 'passengers', 'luggage', 'petCarrier', 'meetGreet', 'childSeats', 'wakeUpCall', 'assistBags', 'requestType',
    'estimate', 'priceInput', 'notes', 'coupon', 'tip', 'agreeTerms', 'submissionId',
  ],
  'park-travel': [
    'name', 'phone', 'email', 'dropoffDate', 'dropoffTime', 'pickupDate', 'pickupTime', 'departingFlight', 'returningFlight',
    'plate', 'make', 'model', 'colour', 'vehicleType', 'rides', 'passengers', 'bags', 'addons', 'addonKeys', 'estimate', 'fare', 'tip', 'notes', 'agreeTerms', 'submissionId',
  ],
  contact: ['name', 'email', 'phone', 'message'],
  affiliate: ['company', 'phone', 'tollFree', 'fax', 'mailingAddress', 'suite', 'city', 'province', 'postalCode', 'website', 'email', 'contactPerson', 'yearsInBusiness'],
};

const encode = (data) => new URLSearchParams(data).toString();

/** A random id for one submission, so the admin app never saves the same booking twice. */
export function newSubmissionId() {
  if (globalThis.crypto?.randomUUID) return crypto.randomUUID();
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
}

function formBody(formName, values) {
  const body = { 'form-name': formName, 'bot-field': values['bot-field'] || '' };
  for (const k of FORMS[formName]) {
    const v = values[k];
    if (v === undefined || v === null || v === '' || v === false) continue;
    // Stops are joined with " | " (addresses contain commas) so the admin app can split them again.
    body[k] = Array.isArray(v) ? v.join(' | ') : typeof v === 'object' ? JSON.stringify(v) : String(v);
  }
  return body;
}

/**
 * Netlify Forms copy. Posting to the static /__forms.html file (not the page URL) is Netlify's
 * recommended path for JavaScript-rendered forms.
 */
async function postNetlifyForm(formName, values) {
  const res = await fetch('/__forms.html', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: encode(formBody(formName, values)),
  });
  if (!res.ok) throw new Error(`Form submit failed: ${res.status}`);
  return true;
}

/** Booking requests go straight into the admin app's bookings list. */
async function postToAdmin(values) {
  const res = await fetch('/api/book', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(values),
  });
  if (!res.ok) throw new Error(`Booking failed: ${res.status}`);
  return res.json();
}

/**
 * Sends a form. Bookings go to the admin app and to Netlify Forms at the same time; the request
 * counts as sent if either one gets it (the Netlify copy also forwards to the admin app, and the
 * admin app drops the duplicate). Other forms go to Netlify Forms only.
 * `prepaid` (bookings with a price, and Park & Travel with a ride): only the admin app gets it, which keeps it hidden from the office
 * until the card is held. No Netlify copy, which would reach the office unpaid. If the admin app
 * can't be reached, it fails: no payment, no booking. The answer carries payUrl, to pay with.
 */
export async function submitForm(formName, values, { prepaid = false } = {}) {
  if (prepaid) {
    // One more try after a hiccup: the admin app never saves the same submissionId twice.
    const body = { ...values, form: formName };
    return postToAdmin(body).catch(() => new Promise((done) => { setTimeout(done, 1500); }).then(() => postToAdmin(body)));
  }
  if (formName !== 'booking') return postNetlifyForm(formName, values);
  const sent = await Promise.allSettled([postToAdmin(values), postNetlifyForm(formName, values)]);
  if (sent.every((r) => r.status === 'rejected')) throw sent[0].reason;
  return sent[0].status === 'fulfilled' ? sent[0].value : {};
}

export function formsHtml() {
  const forms = Object.entries(FORMS)
    .map(([name, fields]) => `<form name="${name}" data-netlify="true" netlify-honeypot="bot-field" hidden>\n  <input type="hidden" name="form-name" value="${name}" />\n  <input name="bot-field" />\n${fields.map((f) => `  <input name="${f}" />`).join('\n')}\n</form>`)
    .join('\n');
  return `<!doctype html>\n<html lang="en"><head><meta charset="utf-8"><meta name="robots" content="noindex"><title>Forms</title></head><body>\n${forms}\n</body></html>\n`;
}
