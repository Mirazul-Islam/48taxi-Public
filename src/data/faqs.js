// FAQ answers are drawn from the pricing guide (src/lib/pricing.js), policies and service details.
// They render on the page AND feed FAQPage structured data, so keep both in sync here only.

const airport = [
  ['How much is a taxi from Halifax to the airport?', 'Halifax Stanfield (YHZ) to downtown Halifax is about $76 in a Toyota Corolla or Camry, $81 in a Highlander, $86 in a minivan and $121 in a Cadillac Escalade, HST included. Enter your address in the booking form or fare calculator to see your exact price before you book.'],
  ['Can I book a taxi to Halifax airport in advance?', 'Yes. Book online any time or call (902) 789-7777, 24/7. You see your price before you book, choose your vehicle, and can add child seats or a meet & greet.'],
  ['What happens if my flight is delayed?', 'When you give us your flight details, we monitor your arrival and adjust the pickup time. Waiting is free for 30 minutes after your flight actually lands; after that it is $0.75 per minute.'],
  ['Where do I meet my driver at Halifax Stanfield?', 'After baggage claim, go to the Ground Transportation desk in the arrivals area and check in with your name. Staff call your driver to the pre-arranged pickup zone. With meet & greet, your driver waits inside arrivals with a name sign.'],
  ['Do you have child and booster seats?', 'Yes. Highback boosters, backless boosters and infant car seats are available on request when you book. Booster seats are $10 each and an infant rear-facing seat is $15.'],
  ['How do I pay?', 'Rides booked on our website are paid by card: Visa, Mastercard, American Express or debit. To pay in cash, call us to book.'],
];

export const faqs = {
  '/halifax-airport-taxi/': [
    ...airport,
    ['Is a cab from Halifax airport metered?', 'Not with us. Your price is worked out from the driving distance and your vehicle and shown before you book. Extra stops and waiting beyond the free time are added.'],
    ['Do airport taxis go to Truro, Wolfville or Lunenburg?', 'Yes. We drive from Halifax Stanfield to anywhere in Nova Scotia. The fare table on this page lists typical prices for the towns we’re asked about most.'],
  ],
  '/halifax-airport-limo/': [
    ['How much does an airport limousine cost in Halifax?', 'Between Halifax Stanfield and downtown Halifax, a Cadillac Escalade is about $121 and a Chevy Suburban about $96, one way for the whole vehicle. An executive sedan is about $76. HST is included. Gratuity and extras are not included, and you see the exact price before you book.'],
    ['Are airport limousines worth the expense?', 'It depends on the trip. For one person with a carry-on, a sedan does the same job for less. A luxury SUV makes more sense when you are meeting a client, travelling as a group of up to six with luggage, or want a more special arrival.'],
    ['Do you have stretch limousines?', 'No. Our limo service uses chauffeured luxury and executive vehicles: Cadillac Escalade, Chevy Suburban and Lincoln.'],
    ['Will the driver meet me inside the airport?', 'Yes, if you add meet & greet for $20. Your driver waits inside arrivals with a name sign and helps with your bags.'],
    ['What if my flight is late?', 'Give us your airline and flight number. We track the flight, adjust the pickup and wait free for 30 minutes after you land. After that, waiting is $0.75 per minute.'],
    ['Can I book the limo by the hour instead?', 'Yes. Hourly charters are $60 in a sedan, $115 in a Suburban and $160 in an Escalade, which suits several meetings or a night out.'],
  ],
  '/park-and-travel/': [
    ['Do I need to book ahead?', 'No. There is no contract and no reservation minimum, so you can drive in on the day. Booking ahead just means we have your plate and flight on file and a driver ready at the gate.'],
    ['Is $1 a day the rate for every vehicle?', 'It is the rate for a standard car or SUV in one spot. Pickup trucks, vans, trailers and oversized vehicles need more room, so they are priced above the standard rate. Tell us what you drive when you book and we will agree the rate with you before we charge your card.'],
    ['How do I pay?', 'By card when you book. We place a hold for the total and only charge it once we confirm your booking. If we can’t take it, the hold is released.'],
    ['How do I get back to my car after I land?', 'If you booked the ride back, we track your flight and a driver brings you to your car. If you didn’t, call (902) 789-7777 when you land and we bring you back to the lot. The yard is open 24 hours a day, so a late arrival is not a problem.'],
    ['What if my flight is delayed or my trip runs long?', 'Nothing breaks. Parking is charged on the actual days your car is with us, and if you give us your return flight number we track it and adjust your pickup.'],
    ['Can you clean my car while I am away?', 'Yes. An exterior wash, interior cleaning or a full detail can be added to your booking. In winter we can also clear the snow and start the car so it is warm when you arrive.'],
    ['Is the lot secure?', 'It is a private, fully fenced yard at 344 Sackville Drive with a controlled access gate and security cameras running around the clock. It is not a public lot.'],
    ['How far is the lot from Halifax Stanfield?', 'About 25 km, roughly 20 minutes by road via Highway 102 and Exit 6.'],
  ],
  '/halifax-limo-service/': [
    ['Do you have stretch limousines?', 'No. Our limousine service uses chauffeured luxury and executive vehicles: Cadillac Escalade, Chevy Suburban and Lincoln.'],
    ['How much is a limo in Halifax?', 'Hourly chauffeured service is $60 per hour in a sedan, $70 in a compact SUV or minivan, $115 in a Chevy Suburban and $160 in a Cadillac Escalade. Point-to-point limo rides are priced by distance and vehicle; YHZ to downtown Halifax is about $121 in a Cadillac Escalade. Groups travelling outside HRM can save up to 20%.'],
    ['What vehicles do you have?', 'Executive sedans (Lincoln MKS, Toyota Camry), mid-size SUVs (Lincoln MKX, Toyota Highlander), full-size SUVs (Cadillac Escalade, Chevy Suburban) and minivans (Honda Odyssey, Dodge Caravan). Vehicle selection depends on availability.'],
    ['Do you do weddings and proms?', 'Yes. Weddings, proms, galas and conferences are some of our most common bookings, and wedding and prom groups qualify for our group discount on trips outside HRM.'],
    ['Is HST included in your prices?', 'Yes. Ride, tour and hourly prices on this site include HST, so no tax is added at checkout. Park & Travel prices are before tax, and you see the total with HST before you book.'],
    ['Is gratuity included?', 'Gratuity is not included. A minimum 15% gratuity surcharge applies to prepaid and billed reservations.'],
  ],
  '/airport-shuttle-halifax/': [
    ['Is there a shuttle from Halifax airport to downtown?', 'Yes. You can book a private door-to-door shuttle with us, or take the Halifax Transit Route 320 bus, which Halifax Stanfield lists at $4.75 cash for an adult.'],
    ['How much is a private airport shuttle in Halifax?', 'Between Halifax Stanfield and downtown Halifax, a sedan is about $76 and a minivan about $86, one way for the whole vehicle with HST included. Split between six people, the minivan is about $14 each. You see your exact price before you book.'],
    ['What is the best option for a group going to YHZ?', 'Book one minivan or Chevy Suburban for the whole group (up to 7 passengers with luggage) instead of separate cars. Groups travelling outside HRM can save up to 20%.'],
    ['Is this a shared shuttle with other passengers?', 'We typically provide private transportation. In rare cases, and only when operationally needed, passengers departing from the same area may share a ride.'],
    ['Can you take a large group with luggage?', 'Yes. Chevy Suburbans and minivans carry 6–7 passengers with luggage. For larger groups we send more than one vehicle.'],
  ],
  '/tour/peggys-cove/': [
    ['How long is the Peggy’s Cove tour?', 'Three hours for the Lighthouse Run or the Sundown Drive, four hours with Halifax highlights, and six hours with Lunenburg. All include time at the lighthouse.'],
    ['Can you pick us up from a hotel or cruise ship?', 'Yes. We pick up from any Halifax hotel, the cruise terminal or your home, and drop you back at the end.'],
    ['Is it a group bus tour?', 'No. Every tour is private: just your group, your driver and your own schedule.'],
  ],
  '/faq/': [
    ...airport,
    ['Do you drive outside Halifax?', 'Yes. We drive anywhere in Nova Scotia, New Brunswick and PEI. Enter your destination in the fare calculator to see the price before you book. Tolls are extra.'],
    ['What is your cancellation policy for airport trips?', 'We don’t give refunds, only credit. Ask 24 hours or more before pickup and you get credit for 100% of what you paid; with less notice you get 80%. Credit is valid for one year, as long as 48Taxi & Limo stays in business, and works for one ride. Our team approves each request.'],
    ['How do I check, reschedule or cancel my ride?', 'Open My reservation on our website and enter your confirmation number and last name to see if your ride is confirmed, your driver is on the way or the ride is complete. To reschedule or cancel, also enter the phone number or email you booked with. We review every request and get back to you.'],
    ['Is there a charge for waiting?', 'Waiting is free for 30 minutes after your flight lands for airport pickups, and for 10 minutes after the scheduled time for other pickups. After that it is $0.75 per minute ($45 per hour).'],
    ['Do you offer group discounts?', 'Up to 20% off the regular price to anywhere outside HRM for seniors, military, students, weddings, proms, conferences and university teams.'],
    ['Are you open 24/7?', 'Yes. Call (902) 789-7777 at any hour, or book online.'],
  ],
  '/guides/canadream-halifax-rv-taxi/': [
    ['Does CanaDream Halifax have a shuttle from the airport?', 'No. CanaDream’s Halifax page says it does not provide a transfer service at this location, so renters arrange their own ride. A pre-booked 48Taxi ride from Halifax Stanfield to the station is about 16 km and costs $48 in a sedan.'],
    ['Where is CanaDream Halifax?', 'At 196 Park Road, Elmsdale, Nova Scotia B2S 0G2, north of Halifax Stanfield airport along Highway 102. CanaDream lists it as 16 km from the airport and 45 km from the city.'],
    ['How much is a taxi from downtown Halifax to CanaDream?', 'About $90 in a sedan and $100 in a minivan or SUV for the roughly 45 km trip. Enter your hotel address in the booking form to see the exact price before you book.'],
    ['Can you fit our luggage for an RV trip?', 'Yes. Choose a minivan or SUV (6 to 7 seats) for families and extra bags, and add child or booster seats when you book.'],
  ],
  '/guides/halifax-airport-to-downtown/': [
    ['How long does it take to get from Halifax airport to downtown?', 'Usually 30 to 40 minutes by car. The airport is about 38 km from downtown Halifax by Highway 102.'],
    ['How much is a taxi from Halifax airport to downtown?', 'A pre-booked 48Taxi sedan is $76 to downtown Halifax, and $86 in a minivan or SUV, HST included. You see the exact price before you book.'],
    ['Is there a bus from Halifax airport to downtown?', 'Yes. Halifax Transit Route 320 runs between the airport and downtown Halifax. Halifax Stanfield lists the adult cash fare as $4.75, and tickets are sold at the Ground Transportation booth in Arrivals.'],
    ['Where do Uber and Lyft pick up at Halifax airport?', 'In the designated rideshare area on the ground transportation curb outside Arrivals, on the main level of the terminal.'],
  ],
  '/guides/halifax-airport-parking-vs-taxi/': [
    ['How much is parking at Halifax airport?', 'Halifax Stanfield lists daily rates of $38 (Terminal Reserved), $32 (Terminal General) and $25 (Exterior Economy), including HST. Weekly rates are $192 (Terminal General) and $150 (Exterior Economy). Our Park & Travel lot in Sackville is $1 a day plus a $48 ride each way.'],
    ['Is it cheaper to park at Halifax airport or take a taxi?', 'For a weekend, parking is usually cheaper if you live near the airport. For one week, a ride there and back from downtown Halifax ($152 in a sedan) costs about the same as the Exterior Economy lot ($150), and our Park & Travel lot in Sackville is about $117 with both rides and tax. For two weeks or more, the ride usually costs less than airport parking.'],
  ],
  '/guides/halifax-cruise-port-guide/': [
    ['Where do cruise ships dock in Halifax?', 'At the Halifax Seaport, Piers 20 and 22, at the south end of the downtown waterfront next to the Canadian Museum of Immigration at Pier 21.'],
    ['How far is the Halifax cruise port from the airport?', 'About 38 km, usually 30 to 40 minutes by car. A pre-booked 48Taxi sedan is $76, or $86 in a minivan or SUV for groups with luggage.'],
    ['Can I visit Peggy’s Cove from a cruise ship in Halifax?', 'Yes. Peggy’s Cove is about 44 km away, and a private three-hour tour with pickup at the cruise terminal gets you there and back with time to spare before all-aboard.'],
  ],
  '/guides/halifax-to-peggys-cove/': [
    ['How far is Peggy’s Cove from Halifax?', 'About 44 km southwest of downtown Halifax, a 45 to 60 minute drive along Route 333.'],
    ['Is there a bus from Halifax to Peggy’s Cove?', 'There is no public transit route to Peggy’s Cove. You can drive, join a bus tour, or book a private driver or tour.'],
    ['How much is a private Peggy’s Cove tour from Halifax?', 'From $78 per person (at least two people), with pickup at your hotel or the cruise terminal. You see the price and book online.'],
  ],
  '/guides/halifax-to-lunenburg-mahone-bay/': [
    ['How far is Lunenburg from Halifax?', 'About 100 km, roughly 1 hour 15 minutes on Highway 103. Mahone Bay is about 10 km before Lunenburg.'],
    ['Can you do Lunenburg and Mahone Bay in one day from Halifax?', 'Yes. Leave Halifax by about 9:00 and you have time for both towns. Add Peggy’s Cove on the way back for a full South Shore loop, though it makes a long day.'],
    ['How much is a taxi from Halifax to Lunenburg?', 'A one-way ride is about $200 in a sedan. For a day trip, the private Lunenburg tour ($132 per person) lets your driver wait while you explore.'],
  ],
};

export const areaFaqs = (area, fareLine, own = []) => [
  ...own,
  [`How much is a taxi from ${area} to Halifax airport?`, fareLine],
  [`Can I book a ${area} taxi in advance?`, 'Yes. Book online or call (902) 789-7777, 24/7. We confirm by text or email, and you can add child seats, extra stops or a return trip.'],
  ['What vehicles can I book?', 'Sedans, mid-size and full-size SUVs and minivans. Vehicle selection depends on availability.'],
];
