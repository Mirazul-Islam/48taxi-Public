// Park & Travel requests as the airport ride(s) the office dispatches: between the Sackville lot and
// Halifax Stanfield, with the car and parking details in the notes.
const LOT = '344 Sackville Drive, Lower Sackville, NS';
const YHZ = 'Halifax Stanfield International Airport';

/**
 * `prepaid` (from /api/book): what was picked goes along too, so the admin app works out the price and
 * asks for the card. Without it the ride goes in unpaid, and the office sends a pay link: the customer
 * isn't there to add a card, and a booking waiting for one stays hidden from the office.
 */
export function parkTravelToBooking(d, { prepaid = false } = {}) {
  const both = /both/i.test(d.rides || '');
  const fromOnly = /^from/i.test(d.rides || '');
  const notes = [
    `PARK & TRAVEL (Sackville lot).${prepaid ? '' : ' Price not charged yet: confirm and send a pay link.'}`,
    `Parking: ${d.dropoffDate || '?'}${d.dropoffTime ? ` ${d.dropoffTime}` : ''} to ${d.pickupDate || '?'}${d.pickupTime ? ` ${d.pickupTime}` : ''}`,
    `Car: ${[d.colour, d.make, d.model].filter(Boolean).join(' ') || d.vehicleType || '?'}, plate ${d.plate || '?'} (${d.vehicleType || 'type not given'})`,
    /pickup|van|oversized/i.test(d.vehicleType || '') ? 'CHECK: larger vehicle, priced at the standard parking rate. Agree any difference before you accept.' : '',
    d.bags ? `Bags: ${d.bags}` : '',
    d.addons ? `Extras: ${d.addons}` : '',
    d.estimate ? `Website price: ${d.estimate}` : '',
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
    requestType: 'Park & Travel',
    ...(prepaid ? {
      fare: d.fare,
      tip: d.tip,
      park: { from: d.dropoffDate, to: d.pickupDate, rides: both ? 2 : 1, addons: String(d.addonKeys || '').split(',').filter(Boolean) },
    } : {}),
    notes,
  };
}
