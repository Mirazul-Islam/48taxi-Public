// Content carried over from the current 48taxi.co pages (same wording where possible).

export { tours } from './tours.js';

export const reviews = [
  { name: 'Tom Howard', meta: 'Local Guide · Google', text: 'Second Sunday in a row I used this great service to move from Truro to the airport. Clean, modern vehicles and impeccable customer service. This morning I reserved my ride in advance. A half hour before the pick up time I got a text confirming and my ride was there 15 minutes early. Highly recommend.' },
  { name: 'barb c', meta: 'Google', text: 'Great service, thank you. Booked transportation from and to airport for 6 adults and one infant in suburban suv. Both times drivers were early, friendly, and assisted with luggage. Car was clean and comfortable. Would definitely use again.' },
  { name: 'Sbeii Ahlem', meta: 'Google', text: 'I’ve been hearing a lot of great things about 48 Taxi and Limo, and after using their service, I can clearly see why. They are professional, reliable, and provide some of the best long-distance transportation in the area. Their drivers are friendly and punctual, and the rides are always comfortable. They also offer amazing tours to Peggy’s Cove and Lunenburg, which I highly recommend.' },
  { name: 'Dania Dabbas', meta: 'Google', text: '48 Taxi & Limo Service is by far the best in Halifax! Always on time, super professional, and the cars are clean and comfortable. The drivers are friendly and know the city well. Highly recommend them for airport pickups, business trips, or just a smooth ride around town.' },
  { name: 'Jass Narwal', meta: 'Google', text: 'Fantastic ride! The driver was punctual, the car was spotless, and the trip was fast and smooth. Very professional and helpful—made the whole journey stress-free. Highly recommended!' },
  { name: 'Tania Sultana', meta: 'Google', text: 'Great service. We booked for whole day tour. It was very comfortable, smooth. He explains and shows the beautiful places.' },
  { name: 'Mikhail Graves-Smith', meta: 'Google', text: 'Great experience. Reliable, pleasant and very clean. Very impressed. Great prices and great service.' },
];

export const golf = [
  { name: 'Cabot Cliffs (Cabot Cape Breton)', text: 'Frequently ranked #1 in Canada by SCOREGolf and featured in Golf Digest’s and Golfweek’s global rankings.', img: 'golf-cabot-cliffs' },
  { name: 'Highlands Links (Cape Breton Highlands Links)', text: 'Designed by Stanley Thompson, this historic course is set within Cape Breton Highlands National Park and has earned high national and international acclaim.', img: 'golf-highlands-links' },
  { name: 'Fox Harb’r Golf Resort & Spa', text: 'The only five-star golf resort in Nova Scotia, featuring an 18-hole championship course designed by Graham Cooke.', img: 'golf-fox-harbr' },
  { name: 'Digby Pines Golf Resort & Spa', text: 'A signature resort with hotel and spa, featuring a historic layout designed by Stanley Thompson.', img: 'golf-digby-pines' },
  { name: 'The Links at Brunello', text: 'A relatively new and highly regarded course designed by Tom McBroom, located just outside Halifax.', img: 'golf-brunello' },
  { name: 'Northumberland Links', text: 'An 18-hole championship course with panoramic views over the Northumberland Strait.', img: 'golf-northumberland' },
];

// Hotels shown on the current homepage under "Trusted Transportation Partner for Hotels".
// TODO(owner): confirm each is still a current partner before launch.
export const hotels = [
  'Alt Hotel Halifax Airport', 'Holiday Inn Express & Suites Halifax Airport', 'Cambridge Suites Hotel', 'Courtyard by Marriott Halifax Downtown',
  'Delta Barrington', 'Halifax Marriott Harbourfront', 'Residence Inn Halifax Downtown', 'Lord Nelson Hotel & Suites',
  'Muir, a Luxury Collection Hotel', 'Prince George Hotel', 'Radisson Suite Hotel Halifax', 'The Halliburton',
  'Four Points by Sheraton', 'Halifax Tower Hotel & Conference Centre', 'Homewood Suites by Hilton', 'Hilton Garden Inn',
  'Hampton Inn', 'The Sutton Place Hotel Halifax',
];

export const popularServices = [
  { title: 'Halifax airport taxi', text: 'Rides to and from Halifax Stanfield (YHZ), priced upfront, with flight tracking and meet & greet.', to: '/halifax-airport-taxi/', img: 'airport-traveller' },
  { title: 'Airport limo', text: 'A chauffeured Escalade, Suburban or Lincoln to and from YHZ, with an optional name-sign greeting.', to: '/halifax-airport-limo/', img: 'airport-meet-greet' },
  { title: 'Long distance & holiday trips', text: 'Anywhere in Nova Scotia, plus New Brunswick and PEI. Up to 20% off for groups.', to: '/schedule/', img: 'nova-scotia-service-map' },
  { title: 'Halifax limo service', text: 'Chauffeured cars for weddings, proms, corporate travel, private jet pickups and hourly charters.', to: '/halifax-limo-service/', img: 'chauffeur-door' },
  { title: 'Boat trips', text: 'Rides to harbour cruises, ferries and the Bluenose II.', to: '/tour/', img: 'boat-trip' },
  { title: 'Courier service', text: 'Same-day parcel and document delivery across HRM.', to: '/contact/', img: 'courier-delivery' },
];

export const vehicles = [
  { model: 'Toyota Camry', cls: 'Sedan' }, { model: 'Toyota Corolla', cls: 'Sedan' }, { model: 'Lincoln MKS', cls: 'Sedan' },
  { model: 'Toyota Highlander', cls: 'Mid Size SUV' }, { model: 'Lincoln MKX', cls: 'Mid Size SUV' },
  { model: 'Chevy Suburban', cls: 'Full Size SUV' }, { model: 'Cadillac Escalade', cls: 'Full Size SUV' },
  { model: 'Honda Odyssey', cls: 'Mini Van' }, { model: 'Dodge Caravan', cls: 'Mini Van' },
];

export const airlines = [
  'Air Canada', 'Air Saint-Pierre', 'BermudAir', 'Flair Airlines', 'PAL Airlines', 'Pascan Aviation', 'Porter', 'United Airlines', 'WestJet',
  'American Airlines (Summer)', 'Delta Air Lines (Summer)', 'Discover Airlines (Summer)', 'Edelweiss (Summer)', 'Icelandair (Summer)', 'Air Transat (Winter)', 'Other',
];

export const luggageTypes = [
  ['personal', 'Personal item'], ['carryon', 'Small carry-on'], ['checkedMedium', 'Check-in (medium)'], ['checkedLarge', 'Check-in (large)'],
  ['oversize', 'Sports / oversize'], ['garment', 'Garment case'], ['petDog', 'Dog'], ['petCat', 'Cat'], ['petOther', 'Other pet'],
  ['golf', 'Golf bag'], ['stroller', 'Stroller'],
];

export const getaways = [
  { name: 'St. FX & Acadia', text: 'Looking to take a trip to St. FX or Acadia? We’ve got you covered with the best rates.', img: 'acadia-thumb' },
  { name: 'Peggy’s Cove', text: 'Explore the breathtaking shores of Nova Scotia’s Peggy’s Cove and its famous lighthouse.', img: 'peggys-cove-thumb', to: '/tour/peggys-cove/' },
  { name: 'Crystal Crescent Beach', text: 'Crystal Crescent Beach Provincial Park is in Sambro Creek, with three white-sand crescent beaches.', img: 'crystal-crescent-thumb' },
  { name: 'Chester', text: 'Founded in 1759 by New England Planters, Chester is noted for sailing, stately homes, gardens and a relaxed lifestyle.', img: 'chester-thumb' },
  { name: 'Old Town Lunenburg', text: 'A UNESCO World Heritage Site, and home port of Nova Scotia’s sailing ambassador, the Bluenose II.', img: 'lunenburg-thumb' },
];
