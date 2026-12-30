// Service-area pages. Each has its own neighbourhoods, reasons and FAQ answer so the pages are
// genuinely different (not doorway pages). `route` names an entry in src/data/routes.js (fare table);
// `about` is [heading, text] written for that town; `faq` holds questions only that town has. Fares follow the shared formula in src/lib/pricing.js.

export const areaPages = {
  '/service-areas/dartmouth/': {
    name: 'Dartmouth',
    h1: 'Dartmouth taxi and airport transfers',
    intro: 'From Burnside business parks to downtown Dartmouth, Woodside and Portland Estates, 48Taxi & Limo picks you up at your door and gets you to Halifax Stanfield, the ferry or across the harbour with the price shown before you book.',
    faqFare: 'A ride between Dartmouth and Halifax Stanfield is priced by the driving distance and the vehicle you choose. Enter your address in the fare calculator on this page, or in the booking form, to see the exact price before you book.',
    neighbourhoods: ['Downtown Dartmouth', 'Burnside', 'Woodside', 'Portland Estates', 'Manor Park', 'Woodlawn', 'Forest Hills', 'Colby Village', 'Cole Harbour', 'Eastern Passage', 'Shearwater', 'Waverley'],
    points: ['Price shown before you book, no surge', 'Burnside and business park pickups for crews and staff', 'Cross-harbour rides into Halifax', 'Child seats and minivans for families'],
    img: 'airport-traveller',
  },
  '/service-areas/bedford/': {
    name: 'Bedford',
    h1: 'Bedford taxi and airport transfers',
    intro: 'Bedford is one of the quickest runs to Halifax Stanfield on Highway 102. Book a ride from Bedford, Hammonds Plains or Kearney Lake and your driver is waiting at the door, early.',
    faqFare: 'A ride between Bedford and Halifax Stanfield is priced by the driving distance and the vehicle you choose. Enter your address in the fare calculator on this page, or in the booking form, to see the exact price before you book.',
    neighbourhoods: ['Bedford Highway', 'Bedford West', 'Kearney Lake', 'Larry Uteck', 'Hammonds Plains', 'Upper Hammonds Plains', 'Fall River', 'Waverley'],
    points: ['Short, predictable run to YHZ on Highway 102', 'Early morning flights covered, 24/7', 'SUVs for skis, golf bags and extra luggage', 'Business accounts for Bedford offices'],
    img: 'chauffeur-door',
  },
  '/service-areas/truro/': {
    name: 'Truro',
    h1: 'Truro taxi to Halifax airport and beyond',
    intro: 'Getting from Truro or Bible Hill to a flight at Halifax Stanfield, or home again after a late landing, is one of our regular runs. Book ahead and you get a confirmation text before pickup and a driver who arrives early.',
    route: 'Truro',
    about: [
      ['The drive', 'Truro is about 73 km from Halifax Stanfield, straight down Highway 102, and usually takes about 50 minutes. For a morning flight, book the night before and allow extra time in snow: Highway 102 is the main road in, and winter weather slows it down.'],
      ['Who we drive', 'Families from Truro and Bible Hill, students and visitors at the Dalhousie Agricultural Campus, business travellers, and anyone who would rather not leave a car at the airport for a week.'],
    ],
    faq: [
      ['How far is Truro from Halifax airport?', 'About 73 km by Highway 102, usually about 50 minutes by car.'],
      ['Can you pick me up in Truro for a 5 or 6 a.m. flight?', 'Yes. We drive 24 hours a day. Book ahead so a driver is assigned, and check your airline’s suggested arrival time before you choose a pickup time.'],
    ],
    neighbourhoods: ['Downtown Truro', 'Bible Hill', 'Salmon River', 'Valley', 'Brookfield', 'Debert', 'Stewiacke', 'Enfield'],
    points: ['Pre-booked rides with text confirmation', 'Clean, modern sedans and SUVs', 'Upfront long distance pricing, not a meter', 'Return trips from YHZ after late arrivals'],
    review: 'Tom Howard',
    img: 'chauffeur-driving',
  },
  '/service-areas/wolfville/': {
    name: 'Wolfville',
    h1: 'Wolfville and Acadia taxi to Halifax',
    intro: 'Heading to or from Acadia University, Wolfville or the Annapolis Valley? We run rides between Halifax Stanfield and the Valley year round, including move-in and move-out weekends.',
    route: 'Wolfville',
    about: [
      ['The drive', 'Wolfville is about 95 km from Halifax Stanfield, usually about an hour, with most of the trip on Highways 102 and 101.'],
      ['Acadia students and parents', 'Residence move-in, reading week, the December break and convocation are the busy times. Book early for those dates, and choose a minivan or Suburban if you are bringing a semester’s worth of bags. Student groups can save up to 20%.'],
      ['Wine country and Grand Pré', 'Staying at an inn or visiting the wineries and the Landscape of Grand Pré, a UNESCO World Heritage Site? Ride straight from arrivals to your door, then book a car by the hour if you want a driver for the day.'],
    ],
    faq: [
      ['How far is Acadia University from Halifax airport?', 'About 95 km, usually about an hour by car.'],
      ['Is there a student discount for Acadia?', 'Student groups travelling outside HRM can save up to 20% off the regular price. Ask when you book.'],
    ],
    neighbourhoods: ['Wolfville', 'Acadia University', 'Grand Pré', 'New Minas', 'Kentville', 'Port Williams', 'Canning', 'Windsor'],
    points: ['Acadia move-in and move-out rides', 'Student and university team group discounts', 'Wine country and Valley day trips', 'Upfront fares to and from YHZ'],
    img: 'nova-scotia-service-map',
  },
  '/service-areas/antigonish/': {
    name: 'Antigonish',
    h1: 'Antigonish and StFX taxi to Halifax airport',
    intro: 'We drive between Antigonish and Halifax Stanfield in one private car, with no transfers and no shuttle timetable. Students, parents, hospital visitors and Highland Games guests all book the same way: you see the price first.',
    route: 'Antigonish',
    about: [
      ['The drive', 'Antigonish is about 190 km from Halifax Stanfield, usually a little under two hours by Highways 102 and 104. On a trip this long, a private car means you can sleep, work or stop for food on the way.'],
      ['StFX students and parents', 'Move-in, the X-Ring ceremony in December, the Christmas break and convocation fill up first. Sharing makes sense here: the fare is for the whole vehicle, so three or four students in one car split a single price.'],
      ['Visitors and appointments', 'We also drive for St. Martha’s Regional Hospital appointments, Coady Institute guests and the Antigonish Highland Games each July.'],
    ],
    faq: [
      ['How far is StFX from Halifax airport?', 'About 190 km, usually a little under two hours by car.'],
      ['Can StFX students share one taxi to the airport?', 'Yes. The fare is per vehicle, not per person: a sedan takes up to 4 and a minivan up to 7. Student groups travelling outside HRM can also save up to 20%.'],
    ],
    neighbourhoods: ['Downtown Antigonish', 'StFX campus', 'St. Martha’s Regional Hospital', 'Lower South River', 'St. Andrews', 'Cape George', 'Havre Boucher'],
    points: ['One car door to door, no transfers', 'Per-vehicle price that students can split', 'Late landings covered, with flight tracking', 'Minivans and Suburbans for move-in luggage'],
    img: 'chauffeur-driving',
  },
  '/service-areas/new-glasgow/': {
    name: 'New Glasgow',
    h1: 'New Glasgow and Pictou County taxi to Halifax airport',
    intro: 'Flying out of Halifax from New Glasgow, Stellarton, Westville, Trenton or Pictou? Book one car from your door to the terminal and leave your own vehicle at home.',
    route: 'New Glasgow',
    about: [
      ['The drive', 'New Glasgow is about 136 km from Halifax Stanfield, usually about 1 hour 20 minutes by Highways 104 and 102. Pictou is a little farther, at about 143 km.'],
      ['Business travel in Pictou County', 'Head offices, plants and contractors around Stellarton and Granton send people through YHZ every week. We can bill a company account, and a crew of up to seven fits in one Suburban or minivan.'],
      ['Catching the PEI ferry', 'The Caribou terminal near Pictou has a seasonal ferry to Wood Islands, PEI. We can drive you there straight from the airport; check the sailing times before you book.'],
    ],
    faq: [
      ['How far is New Glasgow from Halifax airport?', 'About 136 km, usually about 1 hour 20 minutes by car.'],
      ['Do you pick up in Stellarton, Westville and Pictou?', 'Yes. We pick up anywhere in Pictou County. Enter your address in the calculator on this page for the exact fare.'],
    ],
    neighbourhoods: ['Downtown New Glasgow', 'Stellarton', 'Westville', 'Trenton', 'Pictou', 'Aberdeen Hospital', 'Caribou ferry terminal', 'Granton'],
    points: ['All of Pictou County covered', 'Company accounts and crew rides', 'Rides to the seasonal PEI ferry at Caribou', 'Price shown before you book, no meter'],
    img: 'driver-cockpit',
  },
  '/service-areas/kentville/': {
    name: 'Kentville',
    h1: 'Kentville and New Minas taxi to Halifax airport',
    intro: 'A private ride between Halifax Stanfield and Kentville, New Minas, Coldbrook or Port Williams, day or night. We’ll also take you to Valley Regional Hospital or on to Greenwood.',
    route: 'Kentville',
    about: [
      ['The drive', 'Kentville is about 109 km from Halifax Stanfield, usually about 1 hour 10 minutes. Most of the route is Highway 101.'],
      ['Hospital, college and base trips', 'Valley Regional Hospital, the NSCC Kingstec Campus and Camp Aldershot are all in or beside Kentville. Military groups travelling outside HRM can save up to 20%, and we also drive to 14 Wing Greenwood, farther along Highway 101.'],
      ['Apple Blossom and harvest season', 'The Apple Blossom Festival in late spring and the fall harvest fill Valley inns. Book your airport ride when you book your room.'],
    ],
    faq: [
      ['How far is Kentville from Halifax airport?', 'About 109 km, usually about 1 hour 10 minutes by car.'],
      ['Do you drive to Greenwood from Halifax airport?', 'Yes. Greenwood is farther along Highway 101. Enter the address in the fare calculator to see the price before you book.'],
    ],
    neighbourhoods: ['Downtown Kentville', 'New Minas', 'Coldbrook', 'Port Williams', 'Aldershot', 'Valley Regional Hospital', 'Berwick', 'Greenwood'],
    points: ['24/7 rides to and from the Valley', 'Hospital, college and base pickups', 'Military and student group savings', 'Child seats on request'],
    img: 'door-cabin',
  },
  '/service-areas/bridgewater/': {
    name: 'Bridgewater',
    h1: 'Bridgewater taxi to Halifax airport',
    intro: 'Bridgewater is the business hub of the South Shore, and it’s a long way to an early flight. We pick you up in town or along the LaHave River and drive you straight to Halifax Stanfield.',
    route: 'Bridgewater',
    about: [
      ['The drive', 'Bridgewater is about 130 km from Halifax Stanfield, usually about 1 hour 20 minutes: Highway 103 to Halifax, then Highway 102 to the airport. The Halifax end is busiest from 7:30 to 9:00 a.m. and 3:30 to 5:30 p.m., so leave extra time then.'],
      ['Work and hospital travel', 'We drive visiting staff and contractors to the plants and offices around town, students to the NSCC Lunenburg Campus, and patients and families to South Shore Regional Hospital or specialist appointments in Halifax.'],
    ],
    faq: [
      ['How far is Bridgewater from Halifax airport?', 'About 130 km, usually about 1 hour 20 minutes by car.'],
      ['Can you drive me from Bridgewater to a hospital in Halifax and back?', 'Yes. Book a round trip, or book a car by the hour if you would like the driver to wait during your appointment.'],
    ],
    neighbourhoods: ['Downtown Bridgewater', 'Hebbville', 'Cookville', 'LaHave', 'South Shore Regional Hospital', 'NSCC Lunenburg Campus', 'Liverpool'],
    points: ['Early pickups for morning flights', 'Halifax hospital appointments, round trip', 'Company accounts for visiting staff', 'SUVs and minivans for crews and families'],
    img: 'passenger-call',
  },
  '/service-areas/lunenburg/': {
    name: 'Lunenburg',
    h1: 'Lunenburg taxi to and from Halifax airport',
    intro: 'Go straight from arrivals to your inn in Old Town Lunenburg, without renting a car. We also cover Mahone Bay, Chester and the rest of the shore between Halifax and the LaHave.',
    route: 'Lunenburg',
    about: [
      ['The drive', 'Lunenburg is about 128 km from Halifax Stanfield, usually about 1 hour 25 minutes. Mahone Bay is on the way and makes an easy photo stop; add it as an extra stop when you book.'],
      ['Weddings and weekends away', 'Old Town is a UNESCO World Heritage Site and a favourite for weddings. We can bring guests from the airport in Suburbans and minivans, then collect them after the party. Wedding groups travelling outside HRM can save up to 20%.'],
      ['Only here for the day?', 'If you are coming from Halifax and going back the same day, a private tour is usually better value than two one-way rides, because your driver waits while you explore. See our [Lunenburg and Mahone Bay guide](/guides/halifax-to-lunenburg-mahone-bay/).'],
    ],
    faq: [
      ['How far is Lunenburg from Halifax airport?', 'About 128 km, usually about 1 hour 25 minutes by car. From downtown Halifax it is about 100 km.'],
      ['Can we stop in Mahone Bay on the way to Lunenburg?', 'Yes. Add an extra stop when you book. Longer stops add waiting time.'],
    ],
    neighbourhoods: ['Old Town Lunenburg', 'Mahone Bay', 'Blue Rocks', 'Chester', 'Riverport', 'Western Shore', 'Hubbards'],
    points: ['Airport to inn with no car rental', 'Wedding guest transfers and group savings', 'Mahone Bay and Chester stops', 'Private day tours with a waiting driver'],
    img: 'lunenburg-harbour',
  },
};
