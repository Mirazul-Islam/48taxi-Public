// Guides (the blog). Each guide's title, description, date and picture live in src/meta.js,
// its FAQs in src/data/faqs.js (they also feed structured data); the article body lives here.
//
// Body blocks: a string is a paragraph; { list: [...] }, { table: { head, rows } } and
// { note: '...' } are the other kinds. Inside any text, [words](/path/) makes a link.
// Fares come from the shared fare formula (src/lib/pricing.js), so they follow price changes.
import { tripFare } from '../lib/pricing.js';

// 48 Taxi Park & Travel (Sackville): $1 a day plus a $48 ride each way, before tax.
const parkTravel = (days) => days * 1 + 48 * 2;

const fare = (km, model = 'Toyota Camry') => `$${Math.round(tripFare(km, model))}`;
const van = (km) => fare(km, 'Dodge Caravan');
// Park & Travel prices are before tax; the airport's parking rates and our fares include HST.
const parkTaxed = (days) => Math.round(parkTravel(days) * 1.14);
const yhzCity = 38; // Halifax Stanfield ↔ downtown Halifax, the distance used across the site

export const guides = {
  'canadream-halifax-rv-taxi': {
    h1: 'CanaDream Halifax: getting to your RV pickup and back to the airport',
    eyebrow: 'RV travel',
    intro: 'CanaDream’s Halifax station isn’t at the airport or in the city. It’s in Elmsdale, and CanaDream doesn’t run a shuttle there, so every renter has to plan a ride to collect the RV and another one after returning it. Here’s how to make both easy.',
    book: { label: 'Book your ride to CanaDream', to: '/book-now/?service=airport&direction=from&dropoff=196%20Park%20Road%2C%20Elmsdale%2C%20NS%20B2S%200G2' },
    sections: [
      {
        h: 'Where the CanaDream Halifax station is',
        body: [
          'The station is at **196 Park Road, Elmsdale, Nova Scotia B2S 0G2**, north of Halifax Stanfield airport along Highway 102. CanaDream lists it as 16 km from the airport and 45 km from the city.',
          'CanaDream’s Halifax page says it does **not provide a transfer service at this location** and asks renters to arrange their own transport to and from the station. That includes the trip from the airport, from a Halifax hotel, and from any airport parking lot you leave your own car at.',
        ],
      },
      {
        h: 'Taxi fares to CanaDream Halifax',
        body: [
          { table: {
            head: ['From', 'Distance', 'Sedan', 'Minivan or SUV'],
            rows: [
              ['Halifax Stanfield (YHZ)', 'about 16 km', fare(16), van(16)],
              ['Airport hotels', 'about 16 km', fare(16), van(16)],
              ['Downtown Halifax', 'about 45 km', fare(45), van(45)],
            ],
          } },
          'These are our regular fares for one way, HST included, before any extras. Enter your pickup address in the [booking form](/book-now/) to see your exact price, then book and pay online. The same fares apply in the other direction on your return day.',
        ],
      },
      {
        h: 'Timing your pickup',
        body: [
          'CanaDream lists these rental hours for Halifax. Your booking confirmation gives your exact pickup time, so check it before you book the ride.',
          { table: {
            head: ['Season', 'Rental hours'],
            rows: [
              ['1 May to 30 September', 'Monday to Sunday, 8:00 to 17:00 (open on statutory holidays)'],
              ['1 October to 30 April', 'Monday to Saturday, 8:00 to 16:00 (closed on statutory holidays)'],
            ],
          } },
          'Many renters fly in the day before and stay a night near the airport, then take a short ride to the station in the morning. If you’re coming straight off a flight, add your flight number when you book: we track it, and waiting is free for 30 minutes after you land.',
        ],
      },
      {
        h: 'Luggage, groceries and car seats',
        body: [
          { list: [
            'RV trips mean more bags. A **minivan or SUV** (6 to 7 seats) fits a family and its luggage more comfortably than a sedan.',
            'Travelling with children? Book **child or booster seats** for the taxi ride ($10 each, infant seats $15); your RV seats are a separate matter with CanaDream.',
            'Want to shop on the way? Ask for an **extra stop** when you book ($20 per stop). Longer stops add waiting time, so for a big grocery run it’s usually easier to shop in the RV after pickup.',
          ] },
        ],
      },
      {
        h: 'Return day: from CanaDream to the airport',
        body: [
          'Book your ride for after your return is done, not for the start of your return time slot. CanaDream asks for RVs back with the waste tanks empty, and the walk-through takes a little time.',
          'Then work back from your flight: Halifax Stanfield suggests arriving at least **2 hours before a domestic flight and 3 hours before an international one**. Flying to the U.S.? U.S. preclearance at Halifax runs from 5:00 a.m. to 5:00 p.m. More in our guide on [getting to Halifax airport](/guides/halifax-airport-to-downtown/).',
        ],
      },
      {
        h: 'Leaving your own car',
        body: [
          'CanaDream allows one car per booking at the station when space allows, first come first served, and suggests other options in the peak months (early June to late August). Its airport parking partners offer discounts, but CanaDream doesn’t run a shuttle from those lots either. If you park at the airport, a taxi from the terminal to the station is the short 16 km hop shown above.',
        ],
      },
    ],
    sources: [
      ['CanaDream: Halifax location (address, hours, distances, transfers)', 'https://www.canadream.com/locations/halifax'],
      ['Halifax Stanfield: check-in times', 'https://halifaxstanfield.ca/travel-planning/check-in/'],
    ],
  },

  'halifax-airport-to-downtown': {
    h1: 'How to get from Halifax airport to downtown',
    eyebrow: 'Airport',
    intro: `Halifax Stanfield (YHZ) is about ${yhzCity} km from downtown Halifax, usually a 30 to 40 minute drive on Highway 102. You can take a pre-booked car, a taxi from the curb, rideshare or the airport bus. Here’s how they compare.`,
    book: { label: 'Book your airport ride', to: '/book-now/?service=airport&direction=from' },
    sections: [
      {
        h: 'Your options at a glance',
        body: [
          { table: {
            head: ['Option', 'Price', 'Good to know'],
            rows: [
              ['Pre-booked car (48Taxi)', `${fare(yhzCity)} sedan to downtown`, 'Door to door, price fixed before you book, flight tracking, 30 minutes free waiting'],
              ['Halifax Transit Route 320', '$4.75 cash (adult)', 'Airport to downtown, luggage allowed; tickets at the Ground Transportation booth in Arrivals'],
              ['Taxi or car service at the curb', 'Airport’s posted fares', 'Outside Arrivals; no booking, but no flight tracking either'],
              ['Uber or Lyft', 'Varies with demand', 'Pick-up area on the ground transportation curb outside Arrivals'],
            ],
          } },
          'Bus fare as listed by Halifax Stanfield. Check Halifax Transit for the current Route 320 schedule before you travel, especially late at night.',
        ],
      },
      {
        h: 'Taxi from Halifax airport to downtown: what it costs',
        body: [
          `A pre-booked [Halifax airport taxi](/halifax-airport-taxi/) to downtown is about **${fare(yhzCity)} in a sedan**, **${van(yhzCity)} in a minivan** and **${fare(yhzCity, 'Cadillac Escalade')} in a Cadillac Escalade**, one way. That is the price for the whole vehicle, with HST included. Gratuity and extras such as child seats are added.`,
          'Travelling with a family or group? See our [private Halifax airport shuttle](/airport-shuttle-halifax/) for minivans and SUVs that take up to 7 people.',
        ],
      },
      {
        h: 'Fares to popular areas',
        body: [
          { table: {
            head: ['From YHZ to', 'About', 'Sedan', 'Minivan or SUV'],
            rows: [
              ['Downtown Halifax', `${yhzCity} km`, fare(yhzCity), van(yhzCity)],
              ['Downtown Dartmouth', '35 km', fare(35), van(35)],
              ['Bedford', '27 km', fare(27), van(27)],
              ['Halifax cruise port', `${yhzCity} km`, fare(yhzCity), van(yhzCity)],
            ],
          } },
          'Fares include HST and distances are approximate. Your exact fare depends on the address and shows in the [fare calculator](/schedule/) before you book.',
        ],
      },
      {
        h: 'When a pre-booked ride is worth it',
        body: [
          { list: [
            '**Late or early flights**, when you don’t want to wait in a line or check bus times.',
            '**Families**: book child, booster or infant seats, and a minivan for strollers and bags.',
            '**Groups** of 5 to 7: one SUV or minivan often costs less than two cars.',
            '**Delays**: we track your flight and adjust, and the first 30 minutes after landing are free.',
          ] },
          'After baggage claim, check in at the Ground Transportation desk and we’ll bring your car to the pickup zone. See [meeting your driver at YHZ](/gti/), or add meet & greet and your driver waits inside Arrivals with a name sign.',
        ],
      },
    ],
    sources: [
      ['Halifax Stanfield: buses & shuttles (Route 320 fares)', 'https://halifaxstanfield.ca/parking-transport/buses-and-shuttles/'],
      ['Halifax Stanfield: rideshare pick-up', 'https://halifaxstanfield.ca/parking-transport/rideshare/'],
      ['Halifax Stanfield: taxis & limos', 'https://halifaxstanfield.ca/parking-transport/taxis-and-limos/'],
    ],
  },

  'halifax-airport-parking-vs-taxi': {
    h1: 'Halifax airport parking vs a taxi: which costs less?',
    eyebrow: 'Airport',
    intro: 'Parking at Halifax Stanfield costs $25 to $38 a day. For a short trip, driving yourself is usually cheaper. For a week it’s close, and for two weeks or more a ride there and back usually costs less. Or park with us in Sackville for $1 a day and ride the last 20 minutes.',
    book: { label: 'Price your airport ride', to: '/book-now/?service=airport&direction=to' },
    sections: [
      {
        h: 'Halifax Stanfield parking rates',
        body: [
          { table: {
            head: ['Lot', 'Daily', 'Weekly'],
            rows: [
              ['Terminal Reserved (book ahead)', '$38', 'n/a'],
              ['Terminal General (parkade)', '$32', '$192'],
              ['Exterior Economy (open-air, $25 minimum)', '$25', '$150'],
            ],
          } },
          'Rates as listed by Halifax Stanfield in December 2026, including HST. They can change, so check the airport’s parking page before you go.',
        ],
      },
      {
        h: 'Parking vs a ride there and back',
        body: [
          { table: {
            head: ['Trip length (all with tax)', 'Airport Exterior Economy', '48 Taxi Park & Travel (rides included)', 'Ride from downtown Halifax, both ways'],
            rows: [
              ['3 days', '$75', `$${parkTaxed(3)}`, `$${Math.round(tripFare(yhzCity) * 2)}`],
              ['1 week', '$150', `$${parkTaxed(7)}`, `$${Math.round(tripFare(yhzCity) * 2)}`],
              ['2 weeks', '$300', `$${parkTaxed(14)}`, `$${Math.round(tripFare(yhzCity) * 2)}`],
            ],
          } },
          `The ride column is two sedan fares (${fare(yhzCity)} each way) before extras and gratuity. From Bedford or other places closer to the airport the fare is lower; enter your address in the [fare calculator](/schedule/) to see yours.`,
          `[Park & Travel](/park-and-travel/) is our own gated lot at 344 Sackville Drive: $1 a day for a standard car, plus a flat $48 ride to the terminal and back (before tax). It’s about 20 minutes from the airport.`,
          'Airport parking also leaves out the cost of driving 75 km or more there and back, and the time it takes to find a space and wait for a lot shuttle.',
        ],
      },
      {
        h: 'Which to choose',
        body: [
          { list: [
            '**Weekend trip, travelling alone, living near the airport:** parking is usually cheaper.',
            `**One week:** close. A ride both ways from downtown costs about the same as the Exterior Economy lot. If you’d rather drive part of the way, [Park & Travel](/park-and-travel/) in Sackville is about $${parkTaxed(7)} for the week, rides and tax included.`,
            '**Two weeks or longer:** a ride both ways usually costs less than parking, and you don’t come home to a snowed-in car in winter.',
            '**Family or group:** one minivan or SUV fare covers everyone and the luggage.',
            '**Late-night return:** your driver is waiting when you land, instead of a walk to the lot.',
          ] },
        ],
      },
    ],
    sources: [
      ['Halifax Stanfield: parking rates', 'https://halifaxstanfield.ca/parking-transport/parking/'],
    ],
  },

  'halifax-cruise-port-guide': {
    h1: 'Halifax cruise port: airport transfers, hotels and shore trips',
    eyebrow: 'Cruise',
    intro: `Cruise ships in Halifax dock at the Halifax Seaport, Piers 20 and 22, at the south end of the downtown waterfront beside the Canadian Museum of Immigration at Pier 21. From there it’s a short walk to the boardwalk and about ${yhzCity} km to the airport.`,
    book: { label: 'Book a cruise port ride', to: '/book-now/?service=p2p&pickup=Pier%2021%2C%201055%20Marginal%20Rd%2C%20Halifax%2C%20NS' },
    sections: [
      {
        h: 'Cruise port to Halifax airport',
        body: [
          `Starting or ending your cruise in Halifax? The ride between the port and Halifax Stanfield (YHZ) is about ${yhzCity} km and usually 30 to 40 minutes. A sedan is ${fare(yhzCity)} and a minivan or SUV ${van(yhzCity)}, for up to 7 people with cruise luggage.`,
          'Leaving the ship: give yourself time for disembarkation before the pickup time, and book for when you expect to be off, not the docking time. Flying out the same day? Halifax Stanfield suggests arriving 2 hours before a domestic flight and 3 hours before an international one.',
        ],
      },
      {
        h: 'Private shore trips from the ship',
        body: [
          'A private car lets you set the pace and the return time, which matters on a port day. We pick you up at the cruise terminal and bring you back with time to spare before all-aboard.',
          { table: {
            head: ['Trip', 'Time needed', 'Details'],
            rows: [
              ['Peggy’s Cove', '3 hours', 'About 44 km each way. [Peggy’s Cove tour](/tour/peggys-cove/)'],
              ['Halifax city highlights', '2 to 4 hours', 'Citadel Hill, the waterfront and the Public Gardens'],
              ['Lunenburg and Mahone Bay', 'Full day', 'About 100 km each way, only on a long port day'],
            ],
          } },
          'Private tours start at $78 per person, or book by the hour from $60 an hour in a sedan. See [all tours](/tour/).',
        ],
      },
      {
        h: 'Tips for port day',
        body: [
          { list: [
            'Check your ship’s all-aboard time, not just the departure time, and plan to be back at least an hour before it.',
            'Port days with several ships are busy: pre-booking means your car is waiting at the terminal.',
            'Bring the ship’s card and photo ID for re-boarding.',
          ] },
        ],
      },
    ],
    sources: [
      ['Port of Halifax: cruise information and schedule', 'https://www.porthalifax.ca/'],
      ['Halifax Stanfield: check-in times', 'https://halifaxstanfield.ca/travel-planning/check-in/'],
    ],
  },

  'halifax-to-peggys-cove': {
    h1: 'How to get to Peggy’s Cove from Halifax',
    eyebrow: 'Day trip',
    intro: 'Peggy’s Cove is about 44 km southwest of downtown Halifax, a 45 to 60 minute drive along the coast on Route 333. There’s no public transit route there, so you drive yourself, join a bus tour, or take a private driver.',
    book: { label: 'Book the Peggy’s Cove tour', to: '/book-now/?service=tours&package=peggys-cove-lighthouse-run' },
    sections: [
      {
        h: 'Your options',
        body: [
          { table: {
            head: ['Option', 'Good for', 'Keep in mind'],
            rows: [
              ['Drive yourself', 'Flexibility if you have a car', 'The village is small and parking fills up in summer'],
              ['Bus tour', 'Solo travellers on a budget', 'Fixed schedule and a set time at the lighthouse'],
              ['Private driver or tour', 'Families, groups, cruise passengers', 'Your own pace, pickup at your hotel or the ship'],
            ],
          } },
          `A one-way ride from downtown Halifax is about ${fare(44)} in a sedan. Most people book a private tour instead, so the driver waits and brings you back: from $78 per person for a [three-hour trip](/tour/peggys-cove-lighthouse-run/) with a full hour at the lighthouse.`,
        ],
      },
      {
        h: 'Tips for visiting',
        body: [
          { list: [
            '**Go early or late.** Mornings and late afternoons are quieter than midday, and the light is better for photos.',
            '**Stay off the black rocks.** They’re wet and slippery, and waves at Peggy’s Cove can be dangerous even on calm days.',
            '**Bring a layer.** It’s often cooler and windier on the coast than in Halifax.',
            '**Make a day of it.** Add [Lunenburg and Mahone Bay](/guides/halifax-to-lunenburg-mahone-bay/) for a full South Shore loop.',
          ] },
        ],
      },
    ],
    sources: [
      ['Discover Halifax: how to get to Peggy’s Cove', 'https://discoverhalifaxns.com/things-to-do/attractions/how-to-get-to-peggys-cove/'],
    ],
  },

  'halifax-to-lunenburg-mahone-bay': {
    h1: 'Halifax to Lunenburg and Mahone Bay: a day trip guide',
    eyebrow: 'Day trip',
    intro: 'Lunenburg is about 100 km from Halifax, roughly 1 hour 15 minutes on Highway 103, and Mahone Bay is on the way. Together they make one of the best day trips from the city: colourful harbours, the UNESCO-listed Old Town and plenty of places to eat.',
    book: { label: 'Book the Lunenburg tour', to: '/book-now/?service=tours&package=lunenburg-old-town-day-out' },
    sections: [
      {
        h: 'Planning the day',
        body: [
          { list: [
            '**Mahone Bay** (about 90 km from Halifax): the three churches on the waterfront, cafés and craft shops. An hour or two is plenty.',
            '**Lunenburg** (about 10 km further): Old Town Lunenburg is a UNESCO World Heritage Site, with its bright wooden buildings, the waterfront and the Fisheries Museum of the Atlantic. Home port of the Bluenose II.',
            '**Peggy’s Cove** can be added on the way back by the coast road for a full South Shore loop, but it makes a long day.',
          ] },
        ],
      },
      {
        h: 'Getting there',
        body: [
          { table: {
            head: ['Option', 'Price', 'Good to know'],
            rows: [
              ['Private tour', '$132 per person', 'Your driver waits and you choose the stops'],
              ['One-way ride to Lunenburg', `About ${fare(100)} sedan`, 'For staying over on the South Shore'],
              ['One-way ride to Mahone Bay', `About ${fare(90)} sedan`, 'Distance-based, shown before you book'],
            ],
          } },
          'Long distance fares follow the same formula as all our rides: the driving distance and your vehicle. Groups travelling outside HRM can save up to 20%.',
        ],
      },
      {
        h: 'Tips',
        body: [
          { list: [
            'Leave Halifax by 9:00 to have time in both towns without rushing.',
            'Lunenburg is hilly: wear comfortable shoes for the walk up from the harbour.',
            'Summer weekends are the busiest; weekdays and shoulder season are quieter.',
          ] },
        ],
      },
    ],
    sources: [
      ['UNESCO: Old Town Lunenburg', 'https://whc.unesco.org/en/list/741/'],
    ],
  },
};
