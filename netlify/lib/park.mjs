// A Park & Travel booking from the website, in the shape the admin app takes bookings: the airport
// ride (and the way back) between our Sackville lot and Halifax Stanfield, plus `park` with the
// car and parking details, which marks it as Park & Travel there.
// Used by /api/book and, as a second chance, by the Netlify Forms copy (submission-created).

const LOT = '344 Sackville Drive, Lower Sackville, NS';
const YHZ = 'Halifax Stanfield International Airport';

export function parkTravelToBooking(d) {
  const rides = /^from/i.test(d.rides || '') ? 'from' : /^to\b/i.test(d.rides || '') ? 'to' : 'both';
  const fromOnly = rides === 'from';
  const both = rides === 'both';
  return {
    submissionId: d.submissionId,
    name: d.name, phone: d.phone, email: d.email, contactPreference: d.contactPreference,
    serviceType: 'airport',
    airportDirection: fromOnly ? 'from' : 'to',
    pickupAddress: fromOnly ? YHZ : LOT,
    dropoffAddress: fromOnly ? LOT : YHZ,
    pickupDate: fromOnly ? d.pickupDate : d.dropoffDate,
    pickupTime: (fromOnly ? d.pickupTime : d.dropoffTime) || '',
    flightNumber: fromOnly ? d.returningFlight : d.departingFlight,
    tripType: both ? 'Round trip' : 'One-way',
    ...(both ? { returnDate: d.pickupDate, returnTime: d.pickupTime || '', returnFlightNumber: d.returningFlight } : {}),
    vehicle: d.vehicle,
    passengers: d.passengers,
    luggage: d.bags && d.bags !== '0' ? `${d.bags} bag${d.bags === '1' ? '' : 's'}` : '',
    requestType: 'Book now',
    estimate: d.estimate,
    coupon: d.coupon,
    tip: d.tip,
    notes: d.notes,
    park: {
      from: d.dropoffDate, to: d.pickupDate, rides,
      type: d.vehicleType, plate: d.plate, car: d.car,
      addons: String(d.addonKeys || '').split(',').filter(Boolean),
    },
  };
}
