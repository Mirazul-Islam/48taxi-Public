// Runs automatically after every verified Netlify Forms submission (event-triggered function).
// 1. Booking requests are passed to the admin app (ADMIN_URL + WEB_BOOKING_SECRET, see
//    netlify/lib/admin.mjs). Park & Travel requests go there too, as airport rides between the
//    Sackville lot and Halifax Stanfield, with the car and parking details in the notes. The browser normally sends them there itself; this is the second
//    chance if that failed, and the admin app drops the copy if it already has the booking.
// 2. Optional: sends the submission by email through Resend (https://resend.com). Bookings that
//    reach the admin app are skipped: the admin app emails the customer and the office itself.
// Env vars (Netlify → Site configuration → Environment variables):
//   RESEND_API_KEY    – Resend API key (required to send anything)
//   NOTIFY_EMAIL      – where requests go, e.g. info@48taxi.co (comma-separate several)
//   FROM_EMAIL        – a sender on a domain verified in Resend, e.g. "48Taxi & Limo <bookings@48taxi.co>"
//   SEND_CONFIRMATION – "true" to also email the customer a copy
// Without these, submissions are still stored in Netlify (Forms tab), and Netlify's own
// email notifications can be switched on in the dashboard.

import { adminConfigured, sendToAdmin } from '../lib/admin.mjs';

const LABELS = {
  'park-travel': 'Park & Travel request',
  booking: 'Booking request',
  'truck-parking-quote': 'Truck parking quote',
  'truck-parking-agreement': 'Signed truck parking agreement',
  lockout: 'Lockout / battery request',
  contact: 'Contact message',
  affiliate: 'Affiliate application',
};

async function send({ to, subject, text, replyTo }) {
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'content-type': 'application/json' },
    body: JSON.stringify({
      from: process.env.FROM_EMAIL,
      to: to.split(',').map((s) => s.trim()),
      subject,
      text,
      ...(replyTo ? { reply_to: replyTo } : {}),
    }),
  });
  if (!res.ok) console.error('Resend error', res.status, await res.text());
}

const LOT = '344 Sackville Drive, Lower Sackville, NS';
const YHZ = 'Halifax Stanfield International Airport';

/** A Park & Travel request as the airport ride(s) the office needs to dispatch. */
export function parkTravelToBooking(d) {
  const both = /both/i.test(d.rides || '');
  const fromOnly = /^from/i.test(d.rides || '');
  const notes = [
    'PARK & TRAVEL request (Sackville lot). Price not charged yet: confirm and send a pay link.',
    `Parking: ${d.dropoffDate || '?'}${d.dropoffTime ? ` ${d.dropoffTime}` : ''} to ${d.pickupDate || '?'}${d.pickupTime ? ` ${d.pickupTime}` : ''}`,
    `Car: ${[d.colour, d.make, d.model].filter(Boolean).join(' ') || d.vehicleType || '?'}, plate ${d.plate || '?'} (${d.vehicleType || 'type not given'})`,
    d.bags ? `Bags: ${d.bags}` : '',
    d.addons ? `Extras: ${d.addons}` : '',
    d.estimate ? `Website estimate: ${d.estimate}` : '',
    d.notes ? `Customer notes: ${d.notes}` : '',
  ].filter(Boolean).join('\n');
  return {
    submissionId: d.submissionId,
    name: d.name, phone: d.phone, email: d.email,
    serviceType: 'airport',
    airportDirection: fromOnly ? 'from' : 'to',
    pickupAddress: fromOnly ? YHZ : LOT,
    dropoffAddress: fromOnly ? LOT : YHZ,
    pickupDate: fromOnly ? d.pickupDate : d.dropoffDate,
    pickupTime: (fromOnly ? d.pickupTime : d.dropoffTime) || '',
    flightNumber: fromOnly ? d.returningFlight : d.departingFlight,
    tripType: both ? 'Round trip' : 'One-way',
    ...(both ? { returnDate: d.pickupDate, returnTime: d.pickupTime || '', returnFlightNumber: d.returningFlight } : {}),
    passengers: d.passengers,
    requestType: 'Park & Travel quote',
    notes,
  };
}

export const handler = async (event) => {
  const { RESEND_API_KEY, NOTIFY_EMAIL, FROM_EMAIL, SEND_CONFIRMATION } = process.env;
  let payload;
  try {
    payload = JSON.parse(event.body).payload;
  } catch {
    return { statusCode: 400, body: 'Bad payload' };
  }
  const form = payload.form_name;
  const data = payload.data || {};

  if (form === 'booking' && adminConfigured() && data.submissionId) {
    try {
      await sendToAdmin({ ...data, ip: undefined, user_agent: undefined, referrer: undefined });
    } catch (e) {
      console.error('Could not pass the booking to the admin app:', e.message);
    }
  }

  // Park & Travel with a ride: into the admin's bookings list as an airport ride. (No ride wanted:
  // it stays in Netlify Forms and the email below.)
  if (form === 'park-travel' && adminConfigured() && data.submissionId && !/^no/i.test(data.rides || '')) {
    try {
      await sendToAdmin(parkTravelToBooking(data));
    } catch (e) {
      console.error('Could not pass the Park & Travel request to the admin app:', e.message);
    }
  }

  // Bookings that reach the admin app are emailed from there (to the customer, with a copy to
  // the office), so they aren't emailed again here.
  if (form === 'booking' && adminConfigured() && data.submissionId) {
    return { statusCode: 200, body: 'Booking passed to the admin app, which sends the emails.' };
  }
  if (!RESEND_API_KEY || !NOTIFY_EMAIL || !FROM_EMAIL) {
    return { statusCode: 200, body: 'Email not configured; submission kept in Netlify Forms.' };
  }
  const skip = new Set(['ip', 'user_agent', 'referrer', 'bot-field', 'form-name', 'submissionId']);
  const lines = Object.entries(data)
    .filter(([k, v]) => !skip.has(k) && v !== '' && v != null)
    .map(([k, v]) => `${k}: ${v}`);
  const who = data.name || data.clientName || [data.firstName, data.lastName].filter(Boolean).join(' ') || data.company || 'Website visitor';
  const label = LABELS[form] || form;

  await send({ to: NOTIFY_EMAIL, subject: `${label}: ${who}${data.pickupDate ? ` · ${data.pickupDate}` : ''}`, text: lines.join('\n'), replyTo: data.email });

  if (SEND_CONFIRMATION === 'true' && data.email) {
    await send({
      to: data.email,
      subject: `We received your ${label.toLowerCase()} – 48Taxi & Limo`,
      text: `Hi ${who},\n\nThanks for contacting 48Taxi & Limo. We received your ${label.toLowerCase()} and will confirm shortly. Nothing has been charged.\n\nNeed us sooner? Call (902) 789-7777, 24/7.\n\nYour details:\n${lines.join('\n')}\n\n48Taxi & Limo · https://48taxi.co`,
    });
  }
  return { statusCode: 200, body: 'ok' };
};
