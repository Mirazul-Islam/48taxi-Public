// Every tour on the site. Keep slug, name, perPerson, min, max, big and bigFrom in step with TOURS in the
// admin app's src/shared/rates.ts: it works the price out again. The prices are set in the admin's Prices
// tab (defaults in src/lib/pricing.js).
//   perPerson: priced for each person, for at least `min` people. Otherwise one price for the group.
//   max: the most people at this price; bigger groups get a quote.
//   big / bigFrom: the price key for groups of bigFrom or more.
//   route: [place, time there, what happens]; a stop with no time is a drive-by.
export const tours = [
  {
    slug: 'peggys-cove-lighthouse-run', name: 'Peggy’s Cove Lighthouse Run', length: '3 hours', perPerson: true, min: 2, max: 7, img: 'peggys-cove-lighthouse', imgAlt: 'Peggy’s Cove lighthouse on the granite shore',
    text: 'Short on time? Go straight to the lighthouse, get a full hour on the granite, and be back downtown in three hours.',
    tags: ['Quick trip', 'Cruise friendly'], when: 'Any time of day',
    route: [['Your door in Halifax', '', 'Pickup at your hotel, the cruise terminal or home'], ['Citadel Hill and the Common', '', 'A look on the way out of the city'], ['Peggy’s Cove', '1 hour', 'The lighthouse, the fishing harbour and the bare granite shore'], ['Back in Halifax', '', 'Drop-off where you like downtown']],
    know: ['Cruise passengers: tell us your all-aboard time in the notes.', 'Stay off the black rocks by the water. They are wet, and waves can reach them on calm days.'],
  },
  {
    slug: 'peggys-cove-sundown-drive', name: 'Peggy’s Cove Sundown Drive', length: '3 hours', perPerson: true, min: 2, max: 7, sunset: true, img: 'peggys-cove-lighthouse', imgAlt: 'Peggy’s Cove lighthouse with the sun low behind it',
    text: 'Reach the lighthouse while the light turns gold, stay for the sunset, and let someone else drive home in the dark.',
    tags: ['Sunset', 'Photos', 'Couples'], when: 'Leaves 1.5 hours before sunset',
    route: [['Your door in Halifax', '', 'Pickup about an hour and a half before sunset'], ['Peggy’s Cove', '1 hour', 'Golden light first, then the sun going down over the water'], ['Citadel Hill after dark', '', 'Past the city lights on the way back'], ['Back in Halifax', '', 'In time for a late dinner']],
    know: ['Pick your date on the booking form and we fill in the right pickup time.', 'Bring a warm layer: it cools off fast by the water. Clouds can hide the sunset, and we can’t promise the sky.'],
  },
  {
    slug: 'halifax-peggys-cove-highlights', name: 'Halifax & Peggy’s Cove Highlights', length: '4 hours', perPerson: true, min: 2, max: 7, img: 'peggys-cove-lighthouse', imgAlt: 'Peggy’s Cove lighthouse on the granite shore',
    text: 'The coast and the city in one half day: the lighthouse, the Titanic graves, the gardens and the waterfront.',
    tags: ['Half day', 'First visit', 'Titanic'], when: 'Morning or afternoon',
    route: [['Your door in Halifax', '', 'Pickup at your hotel, the cruise terminal or home'], ['Peggy’s Cove', '1 hour', 'Lighthouse, harbour and shore'], ['Fairview Lawn Cemetery', '15 min', 'The resting place of 121 victims of the Titanic'], ['Halifax Public Gardens', '', 'Victorian gardens in the middle of the city'], ['Seaport Farmers’ Market', 'Short stop', 'A coffee or a snack, on days it’s open'], ['Pier 21 and Citadel Hill', '', 'Seen from the car before drop-off']],
    know: ['The gardens close in winter and the market isn’t open every day. We’ll swap in another stop.'],
  },
  {
    slug: 'lunenburg-old-town-day-out', name: 'Lunenburg Old Town Day Out', length: '5 hours', perPerson: true, min: 1, max: 7, img: 'lunenburg-harbour', imgAlt: 'Colourful waterfront buildings in Lunenburg harbour',
    text: 'Painted houses, tall-ship history and a proper seafood lunch in a UNESCO-listed fishing town.',
    tags: ['UNESCO', 'Seafood', 'South Shore'], when: 'Late morning for lunch, or afternoon for early dinner',
    route: [['Your door in Halifax', '', 'Pickup at your hotel, the cruise terminal or home'], ['Highway to the South Shore', '', 'About 1 hour 15 minutes'], ['Lunenburg waterfront', 'Free time', 'The red wharf buildings, the harbour and the Old Town streets'], ['Lunch or early dinner', '1 hour', 'At a waterfront restaurant of your choice'], ['Back in Halifax', '', 'Drop-off where you like downtown']],
    know: ['Meals are paid for separately, at the restaurant.', 'Many Lunenburg restaurants close for the winter. We’ll tell you what’s open.'],
  },
  {
    slug: 'halifax-waterfront-food-history', name: 'Halifax Waterfront Food & History', length: '2.5 hours', perPerson: true, min: 1, max: 7,
    text: 'Follow the harbour from Pier 21 to the ferry, with stories of ships and storms and time to eat well.',
    tags: ['Food', 'City', 'Easy pace'], when: 'Late morning or afternoon',
    route: [['Pier 21', '10 min', 'Where about a million newcomers arrived in Canada'], ['Maritime Museum of the Atlantic', '20 min', 'Titanic and the Halifax Explosion of 1917'], ['HMCS Sackville and The Wave', '', 'A wartime corvette and the waterfront’s favourite photo'], ['Queen’s Marque', '45 min', 'Time to eat: seafood, cheese or something sweet'], ['Salt Yard', '15 min', 'Snack stands and local makers, in season'], ['Ferry terminal', '', 'Harbour views to finish']],
    know: ['Food, drinks and museum tickets are paid for separately.', 'The boardwalk is flat and works well for strollers and wheelchairs.'],
  },
  {
    slug: 'fundy-tides-digby', name: 'Fundy Tides & Digby', length: '8 hours', perPerson: true, min: 1, max: 7, img: 'golf-digby-pines', imgAlt: 'The Digby Pines resort above flower gardens in Digby',
    text: 'Cross the province to the bay with the world’s highest tides, and the town famous for its scallops.',
    tags: ['Full day', 'Bay of Fundy', 'Scallops'], when: 'Leaves in the morning',
    route: [['Your door in Halifax', '', 'An early start makes the most of the day'], ['Across the province', '', 'About 3 hours, with comfort stops'], ['Digby', '1 hour', 'The harbour, the scallop boats and the Bay of Fundy shore'], ['Back in Halifax', '', 'Home by evening']],
    know: ['This is a long drive for a shorter stop. Want more time there? Tell us and we’ll quote it.', 'How dramatic the shore looks depends on the tide when you arrive.'],
  },
  {
    slug: 'peggys-cove-lunenburg-loop', name: 'Peggy’s Cove & Lunenburg Loop', length: '6 hours', max: 6, big: 'peggys-cove-lunenburg-loop-suv', bigFrom: 4, img: 'lunenburg-harbour', imgAlt: 'Colourful waterfront buildings in Lunenburg harbour',
    text: 'Both of the South Shore’s big names in one day, joined by the slow coastal road between them.',
    tags: ['Best of both', 'Lighthouse Route', 'UNESCO'], when: 'Leaves in the morning',
    route: [['Your door in Halifax', '', 'Pickup at your hotel, the cruise terminal or home'], ['Peggy’s Cove', '45 min', 'The lighthouse and the harbour'], ['The Lighthouse Route', '', 'Coves, inlets and villages along the shore'], ['Lunenburg', '1.5 hours', 'Lunch and the painted Old Town'], ['Back in Halifax', '', 'By the faster highway']],
    know: ['One price for the car: up to 3 people in a sedan, or 4 to 6 in an SUV or minivan.', 'Lunch is paid for separately.'],
  },
  {
    slug: 'kejimkujik-forest-day', name: 'Kejimkujik Forest Day', length: '9 hours', max: 6,
    text: 'Four hours among old hemlocks, quiet lakes and a tumbling river in Nova Scotia’s inland national park.',
    tags: ['Full day', 'Hiking', 'National park'], when: 'Leaves in the morning',
    route: [['Your door in Halifax', '', 'Pickup wherever you’re staying'], ['Into the interior', '', 'About 2.5 hours'], ['Kejimkujik National Park', '4 hours', 'Hemlocks and Hardwoods (5 km loop), Mill Falls (2 km return), or a trail you pick'], ['Back in Halifax', '', 'About 2.5 hours']],
    know: ['You walk at your own pace while your driver waits at the trailhead.', 'Park entry is paid for separately. Bring lunch, water and good shoes: there’s little to buy in the park.'],
  },
  {
    slug: 'cabot-trail-long-day', name: 'Cabot Trail Long Day', length: '10 hours', max: 7, img: 'golf-cabot-cliffs', imgAlt: 'Sea cliffs on the west coast of Cape Breton at Inverness',
    text: 'Cape Breton and back in a day: highland roads, sea cliffs and lookoffs, with no hotel to book.',
    tags: ['Full day', 'Cape Breton', 'Scenic drive'], when: 'Leaves early in the morning',
    route: [['Your door in Halifax', '', 'The earlier the better'], ['Over the Canso Causeway', '', 'About 4 hours to the Trail, with comfort stops'], ['The Cabot Trail', '2 hours', 'The best lookoffs we can reach in the time'], ['Back in Halifax', '', 'About 4 hours']],
    know: ['The full Cabot Trail loop is about 300 km, so a day trip covers only part of it. For all of it, stay a night: we can quote that.', 'Snow and fog can close or hide the high road, mostly from November to April.'],
  },
  { slug: 'halifax-city-citadel-waterfront', name: 'Halifax City + Citadel + Waterfront', length: '2–4 hours', text: 'Top city highlights, historic Citadel views, plus the waterfront boardwalk vibe.', tags: ['City', 'History', 'Waterfront'] },
  { slug: 'fortress-of-louisbourg-historic-experience', name: 'Fortress of Louisbourg Historic Experience', length: 'Half / Full-day', text: 'Step back into an 18th-century fortified town with immersive history stops.', tags: ['History', 'Cape Breton', 'Family'] },
  { slug: 'whale-watching-bay-of-fundy', name: 'Whale Watching (Bay of Fundy)', length: '2–4 hours', text: 'Seasonal cruises for whales, seabirds, and incredible coastal scenery.', tags: ['Wildlife', 'Ocean', 'Seasonal'] },
  { slug: 'shubenacadie-tidal-bore-rafting', name: 'Shubenacadie Tidal Bore Rafting', length: '2–4 hours', text: 'High-energy rafting on the tidal river — one of Nova Scotia’s most unique adventures.', tags: ['Adventure', 'Bay of Fundy', 'Adrenaline'] },
  { slug: 'annapolis-royal-fort-anne', name: 'Annapolis Royal + Fort Anne', length: 'Full-day', text: 'Historic Annapolis Royal with a classic fort visit and beautiful riverside views.', tags: ['History', 'Scenic', 'Southwest NS'] },
  { slug: 'bluenose-ii-sailing-harbour-cruise', name: 'Bluenose II Sailing / Harbour Cruise', length: '2 hours', text: 'A true Nova Scotia icon — a memorable harbour sail (seasonal schedule).', tags: ['Sailing', 'Maritime', 'Seasonal'] },
  { slug: 'joggins-fossil-cliffs-guided-beach-tour', name: 'Joggins Fossil Cliffs Guided Beach Tour', length: '1–2 hours', text: 'Explore dramatic sea cliffs and fossil beds with a guided beach experience.', tags: ['UNESCO', 'Fossils', 'Family'] },
].map((t) => (t.route ? { ...t, page: `/tour/${t.slug}/` } : t));

/** Tours we replaced: old links open the closest new one. */
const REPLACED = {
  'peggys-cove-coastal-stops': 'peggys-cove-lighthouse-run',
  'lunenburg-mahone-bay': 'lunenburg-old-town-day-out',
  'cabot-trail-scenic-day': 'cabot-trail-long-day',
  'cape-breton-highlands-viewpoints-short-hikes': 'cabot-trail-long-day',
  'kejimkujik-keji-paddling-day': 'kejimkujik-forest-day',
};
export const tourFor = (slug) => tours.find((t) => t.slug === (REPLACED[slug] || slug));

/** Sunset in Halifax on a YYYY-MM-DD date, as minutes after midnight local time (within a few minutes). */
export function sunsetMinutes(date) {
  const noon = new Date(`${date}T12:00:00Z`);
  if (Number.isNaN(noon.getTime())) return null;
  const rad = Math.PI / 180;
  const lat = 44.49, lng = -63.92; // Peggy's Cove
  const day = Math.floor((noon - Date.UTC(noon.getUTCFullYear(), 0, 0)) / 864e5);
  const g = ((2 * Math.PI) / 365) * (day - 1 + 0.25);
  const eq = 229.18 * (0.000075 + 0.001868 * Math.cos(g) - 0.032077 * Math.sin(g) - 0.014615 * Math.cos(2 * g) - 0.040849 * Math.sin(2 * g));
  const dec = 0.006918 - 0.399912 * Math.cos(g) + 0.070257 * Math.sin(g) - 0.006758 * Math.cos(2 * g) + 0.000907 * Math.sin(2 * g) - 0.002697 * Math.cos(3 * g) + 0.00148 * Math.sin(3 * g);
  const ha = Math.acos(Math.cos(90.833 * rad) / (Math.cos(lat * rad) * Math.cos(dec)) - Math.tan(lat * rad) * Math.tan(dec)) / rad;
  const utc = 720 - 4 * (lng - ha) - eq;
  const at = (z) => Number(new Intl.DateTimeFormat('en-CA', { timeZone: z, hour: 'numeric', hourCycle: 'h23' }).format(noon));
  return Math.round(utc + (at('America/Halifax') - at('UTC')) * 60);
}
/** Pickup time for the sunset tour: 1.5 hours before sunset, to the nearest 5 minutes, as HH:MM. */
export function sunsetPickup(date) {
  const s = sunsetMinutes(date);
  if (s === null) return '';
  const m = Math.floor((s - 90) / 5) * 5;
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
}
