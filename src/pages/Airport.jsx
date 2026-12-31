import { Link } from 'react-router-dom';
import { PageHero, Section, Pic, Checklist, Faq, CtaBand, Reviews, Icon, RelatedGuides } from '../components/ui.jsx';
import { FareEstimator, PricePromise, VehicleTable, AddonTable, WaitingTable, RouteFares } from '../components/Pricing.jsx';
import { YHZ } from '../lib/maps.js';
import { fareNotes, groupDiscount } from '../data/fares.js';
import { useHourlyList, useRates } from '../lib/rates.js';
import { tripFare } from '../lib/pricing.js';
import { routeTo } from '../data/routes.js';
import { getaways, vehicles } from '../data/content.js';
import { faqsFor } from '../lib/seo.js';
import { business, telHref } from '../data/site.js';

const pickupSteps = [
  ['yhz-baggage-claim', 'Baggage claim', 'Collect your luggage in the arrivals area.'],
  ['yhz-information-desk', 'Ground Transportation desk', 'Check in with your name at the desk inside arrivals. Staff notify your driver.'],
  ['yhz-pickup-point', 'Meet your driver', 'Your driver brings the vehicle to the designated pre-arranged pickup zone.'],
  ['yhz-curbside-lane', 'Curbside lane', 'Head out to the curbside lane, where your driver loads your bags.'],
];

export function PickupSteps() {
  return (
    <ol className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
      {pickupSteps.map(([img, t, d], i) => (
        <li key={t} className="overflow-hidden rounded-xl border border-line bg-card">
          <Pic name={img} alt={`Halifax Stanfield airport: ${t.toLowerCase()}`} sizes="(min-width: 1024px) 280px, (min-width: 640px) 50vw, 100vw" imgClass="aspect-[4/3] h-auto w-full object-cover" />
          <div className="p-4"><p className="text-sm font-bold text-brand-700">Step {i + 1}</p><h3 className="mt-1 font-semibold">{t}</h3><p className="mt-1 text-[15px] text-ink-2">{d}</p></div>
        </li>
      ))}
    </ol>
  );
}

/* Taxi from the airport and taxi to the airport: the two trips people search for. */
function ToAndFromAirport() {
  const rates = useRates();
  const downtown = routeTo('Downtown Halifax');
  const fare = (model) => `$${Math.round(tripFare(downtown.km, model, rates))}`;
  return (
    <div className="grid gap-5 md:grid-cols-2">
      <div className="card flex flex-col">
        <h3 className="text-lg font-semibold">Taxi from Halifax airport to downtown</h3>
        <p className="mt-3 text-ink-2">The drive is about {downtown.km} km and usually takes {downtown.time} on Highway 102. A sedan is about <b className="text-white">{fare('Toyota Camry')}</b> and a minivan about <b className="text-white">{fare('Honda Odyssey')}</b>, for the whole vehicle with HST included.</p>
        <p className="mt-3 flex-1 text-ink-2">Give us your flight number when you book. We track it, move your pickup if you land early or late, and the first 30 minutes of waiting after landing are free.</p>
        <Link to="/book-now/?service=airport&direction=from" className="mt-5 font-semibold">Book a taxi from the airport <Icon name="arrow" className="ml-0.5 inline h-3.5 w-3.5 align-[-2px]" /></Link>
      </div>
      <div className="card flex flex-col">
        <h3 className="text-lg font-semibold">Taxi to Halifax airport</h3>
        <p className="mt-3 text-ink-2">Halifax Stanfield suggests arriving at least 2 hours before a domestic flight and 3 hours before an international one. Add your drive time to that.</p>
        <p className="mt-3 flex-1 text-ink-2">For example, for a 9:00 a.m. domestic flight from downtown Halifax, book your pickup for 6:20 a.m. or earlier. Leave more time in snow or rush hour. We’re open 24/7, so early flights are no problem.</p>
        <Link to="/book-now/?service=airport&direction=to" className="mt-5 font-semibold">Book a taxi to the airport <Icon name="arrow" className="ml-0.5 inline h-3.5 w-3.5 align-[-2px]" /></Link>
      </div>
    </div>
  );
}

/* ---------------- /halifax-airport-taxi/ (new) ---------------- */
export function AirportTaxi() {
  const path = '/halifax-airport-taxi/';
  return (
    <>
      <PageHero path={path} eyebrow="Halifax Stanfield International Airport (YHZ)" title="Halifax airport taxi and cab service" img="airport-traveller" imgAlt="Traveller with a suitcase walking to a waiting car at Halifax Stanfield airport">
        Pre-booked airport cabs between Halifax Stanfield (YHZ) and Halifax, Dartmouth, Bedford, Sackville and the rest of Nova Scotia. We track your flight, wait if you’re delayed, and can meet you inside arrivals with a name sign.
      </PageHero>
      <Section title="Halifax airport taxi fares" intro={`See the full price before you book. ${fareNotes.payment}`}>
        <PricePromise />
        <div className="mt-6"><FareEstimator defaultTo={YHZ} fromPlaceholder="Your address, hotel or cruise terminal" /></div>
        <p className="mt-4 text-sm text-ink-3">{fareNotes.general}</p>
        <div className="mt-6 flex flex-wrap gap-3"><Link to="/book-now/?service=airport" className="btn-primary">Book an airport taxi</Link><Link to="/schedule/" className="btn-ghost">Estimate my fare</Link></div>
      </Section>
      <Section title="Halifax airport taxi rates" intro="What a cab from Halifax airport typically costs, one way, for the whole vehicle.">
        <RouteFares />
        <p className="mt-5 text-ink-2">Going downtown? Compare the taxi, bus and rideshare in our <Link to="/guides/halifax-airport-to-downtown/">airport to downtown guide</Link>. Want an Escalade or a driver with a name sign? See <Link to="/halifax-airport-limo/">Halifax airport limo service</Link>.</p>
      </Section>
      <Section title="Taxi to and from Halifax airport" className="bg-band">
        <ToAndFromAirport />
        <p className="mt-5 text-ink-2">Travelling as a family or group? One minivan or Suburban takes up to 7 people. See our <Link to="/airport-shuttle-halifax/">private Halifax airport shuttle</Link>.</p>
      </Section>
      <Section title="Why travellers book 48Taxi for YHZ">
        <div className="grid gap-8 lg:grid-cols-2">
          <Checklist className="text-[17px]" items={[
            'Your exact price is shown before you book: no meter, no surge',
            'Flight tracking, and 30 minutes of free waiting after your flight lands',
            'Meet & greet with a name sign inside arrivals, on request',
            'Infant seats, highback and backless boosters available',
            'Sedans, SUVs (Suburban, Escalade) and minivans for families and groups',
            'Text confirmation before pickup; drivers arrive early',
            'Open 24/7 for red-eyes and 5 a.m. departures',
          ]} />
          <Pic name="name-sign-yhz" alt="Driver holding a passenger name sign at Halifax Stanfield arrivals" sizes="(min-width: 1024px) 420px, 100vw" imgClass="mx-auto h-auto w-full max-w-sm rounded-2xl object-cover" />
        </div>
      </Section>
      <Section title="How airport pickup works at Halifax Stanfield" intro="After you land, here is how to find your 48Taxi driver." className="bg-band">
        <PickupSteps />
        <p className="mt-5 text-[15px]">Need help at the airport? Call <a href={telHref}>{business.phone.display}</a> or <a href={`tel:${business.phone2.tel}`}>{business.phone2.display}</a>. Keep your phone on after landing so we can coordinate quickly. <Link to="/gti/">Full pickup instructions <Icon name="arrow" className="ml-0.5 inline h-3.5 w-3.5 align-[-2px]" /></Link></p>
      </Section>
      <Section title="Our airport vehicles" tight>
        <ul className="flex flex-wrap gap-2">{vehicles.map((v) => <li key={v.model} className="chip text-[13px]">{v.model} · {v.cls}</li>)}</ul>
        <p className="mt-3 text-sm text-ink-3">Vehicle selection depends on availability.</p>
      </Section>
      <Reviews only={['Tom Howard', 'barb c', 'Dania Dabbas']} title="Recent airport rides" />
      <RelatedGuides links={[['/guides/halifax-airport-to-downtown/', 'Halifax airport to downtown'], ['/guides/halifax-airport-parking-vs-taxi/', 'Airport parking vs a taxi'], ['/guides/canadream-halifax-rv-taxi/', 'CanaDream Halifax RV pickup']]} />
      <Faq items={faqsFor(path)} />
      <CtaBand title="Flying soon? Book your airport ride." />
    </>
  );
}

/* ---------------- /halifax-airport-limo/ ---------------- */
const LIMO_CARS = [['Lincoln', 'Lincoln MKS'], ['Suburban', 'Chevy Suburban'], ['Escalade', 'Cadillac Escalade']];
export function AirportLimo() {
  const path = '/halifax-airport-limo/';
  return (
    <>
      <PageHero path={path} eyebrow="Halifax Stanfield International Airport (YHZ)" title="Halifax airport limo service" img="airport-meet-greet" imgAlt="Chauffeur meeting a passenger at the airport">
        A chauffeured Cadillac Escalade, Chevy Suburban or Lincoln between Halifax Stanfield and your hotel, office or home. We track your flight, your driver helps load the bags, and you see the price before you book.
      </PageHero>
      <Section title="Halifax airport limo rates" intro="Typical one-way prices for the whole vehicle, not per person.">
        <RouteFares cars={LIMO_CARS} />
        <div className="mt-6 flex flex-wrap gap-3"><Link to="/book-now/?service=airport&vehicle=Cadillac%20Escalade" className="btn-primary">Book an airport limo</Link><a href={telHref} className="btn-ghost">Call {business.phone.display}</a></div>
      </Section>
      <Section title="Your exact limo fare" className="bg-band">
        <FareEstimator defaultTo={YHZ} defaultVehicle="Cadillac Escalade" fromPlaceholder="Your address, hotel or office" />
      </Section>
      <Section title="Limo or taxi: which should you book?" intro="Both are private, pre-booked and tracked to your flight. The difference is the vehicle.">
        <div className="grid gap-5 md:grid-cols-2">
          <div className="card"><h3 className="text-lg font-semibold">Book the limo when</h3><Checklist className="mt-4" items={['You are meeting a client, a speaker or an executive', 'Up to six or seven people are travelling with luggage', 'It’s a wedding, an anniversary or a trip worth starting well', 'You need a car waiting between meetings, by the hour']} /></div>
          <div className="card"><h3 className="text-lg font-semibold">Book a sedan taxi when</h3><Checklist className="mt-4" items={['One to four people are travelling with normal luggage', 'You want the lowest fare for the same route', 'You only need to get from A to B']} /><Link to="/halifax-airport-taxi/" className="mt-5 inline-block font-semibold">Halifax airport taxi rates <Icon name="arrow" className="ml-0.5 inline h-3.5 w-3.5 align-[-2px]" /></Link></div>
        </div>
      </Section>
      <Section title="What’s included" className="bg-band">
        <div className="grid gap-8 lg:grid-cols-2">
          <Checklist className="text-[17px]" items={[
            'Flight tracking for arrivals, with your airline and flight number',
            '30 minutes of free waiting after your flight lands',
            'Help loading your bags',
            'Pickups at any hour, 24/7',
            'Optional meet & greet: your driver waits inside arrivals with a name sign',
            'Infant and booster seats on request',
          ]} />
          <Pic name="name-sign-yhz" alt="Chauffeur holding a passenger name sign at Halifax Stanfield arrivals" sizes="(min-width: 1024px) 420px, 100vw" imgClass="mx-auto h-auto w-full max-w-sm rounded-2xl object-cover" />
        </div>
      </Section>
      <Section title="Meeting your chauffeur at Halifax Stanfield">
        <PickupSteps />
        <p className="mt-5 text-[15px]">Flying privately? We also pick up at private terminals. For weddings, proms and evenings out, see our <Link to="/halifax-limo-service/">Halifax limo service</Link>; for billed company travel, see <Link to="/corporate-hotel-transportation/">corporate accounts</Link>.</p>
      </Section>
      <Reviews only={['barb c', 'Dania Dabbas', 'Tom Howard']} title="What airport passengers say" />
      <Faq items={faqsFor(path)} />
      <CtaBand title="Book your Halifax airport limo." />
    </>
  );
}

/* ---------------- /airport-shuttle-halifax/ (new) ---------------- */
const SHUTTLE_CARS = [['Sedan', 'Toyota Camry'], ['Minivan', 'Honda Odyssey'], ['Suburban', 'Chevy Suburban']];
export function AirportShuttle() {
  const path = '/airport-shuttle-halifax/';
  return (
    <>
      <PageHero path={path} eyebrow="Private airport shuttle service" title="Halifax airport shuttle, door to door" img="chauffeur-door" imgAlt="Chauffeur opening a car door for a passenger">
        A private shuttle between Halifax Stanfield (YHZ) and your home, hotel or cruise terminal. No shuttle stops and no timetable: you choose the pickup time, and one price covers the whole vehicle.
      </PageHero>
      <Section title="Halifax airport shuttle prices" intro="Typical one-way prices for the whole vehicle, not per person.">
        <RouteFares places={['Downtown Halifax', 'Dartmouth', 'Bedford', 'Truro', 'Wolfville', 'Lunenburg']} cars={SHUTTLE_CARS} />
        <div className="mt-6 flex flex-wrap gap-3"><Link to="/book-now/?service=airport&vehicle=Honda%20Odyssey" className="btn-primary">Book an airport shuttle</Link><a href={telHref} className="btn-ghost">Call {business.phone.display}</a></div>
      </Section>
      <Section title="Private shuttle or airport bus?" intro="It depends on how many of you are travelling and how much you’re carrying." className="bg-band">
        <div className="grid gap-5 md:grid-cols-2">
          <div className="card"><h3 className="text-lg font-semibold">Book a private shuttle when</h3><Checklist className="mt-4" items={['Several people are splitting one fare', 'You have checked bags, a stroller, golf clubs or car seats', 'Your flight is very early or very late', 'You want to be dropped at the door, not at a bus stop']} /></div>
          <div className="card"><h3 className="text-lg font-semibold">Take the Route 320 bus when</h3><Checklist className="mt-4" items={['You’re travelling light, on your own', 'Your flight fits the Halifax Transit schedule', 'You’re staying close to a stop', 'The lowest price matters most']} /><Link to="/guides/halifax-airport-to-downtown/" className="mt-5 inline-block font-semibold">Compare every way downtown <Icon name="arrow" className="ml-0.5 inline h-3.5 w-3.5 align-[-2px]" /></Link></div>
        </div>
      </Section>
      <Section title="Shuttles for families and groups">
        <div className="grid gap-8 lg:grid-cols-2">
          <Checklist className="text-[17px]" items={[
            'Honda Odyssey or Chevy Suburban: up to 7 passengers',
            'Dodge Caravan, Toyota Highlander or Cadillac Escalade: up to 6 passengers',
            'Infant seats and booster seats on request',
            'More than one vehicle for larger groups',
            'Flight tracking, and 30 minutes of free waiting after you land',
            'Hotel, home and cruise terminal pickups, 24/7',
          ]} />
          <Pic name="car-odyssey" alt="Honda Odyssey minivan" sizes="(min-width: 1024px) 420px, 100vw" imgClass="mx-auto h-auto w-full max-w-md object-contain" />
        </div>
      </Section>
      <Section title="Three ways to book your airport ride" className="bg-band">
        <div className="grid gap-5 md:grid-cols-3">
          {[
            ['Private airport taxi', 'Your exact price before you book. Your car, your schedule.', '/halifax-airport-taxi/', 'Airport taxi fares'],
            ['Return trips', 'Book both ways at once: we reverse your addresses and track your return flight too.', '/book-now/?service=airport', 'Book a return trip'],
            ['Group & family rides', 'Suburbans and minivans for 6–7 passengers with luggage. Up to 20% off outside HRM for groups.', '/book-now/?service=airport', 'Book a group ride'],
          ].map(([t, d, to, l]) => (
            <div key={t} className="card flex flex-col"><h3 className="text-lg font-semibold">{t}</h3><p className="mt-2 flex-1 text-ink-2">{d}</p><Link to={to} className="mt-4 font-semibold">{l} <Icon name="arrow" className="ml-0.5 inline h-3.5 w-3.5 align-[-2px]" /></Link></div>
          ))}
        </div>
      </Section>
      <Section title="Meeting your shuttle at Halifax Stanfield">
        <PickupSteps />
      </Section>
      <Reviews only={['barb c', 'Tom Howard', 'Dania Dabbas']} title="What airport passengers say" />
      <RelatedGuides links={[['/guides/halifax-airport-to-downtown/', 'Halifax airport to downtown'], ['/guides/halifax-airport-parking-vs-taxi/', 'Airport parking vs a taxi']]} />
      <Faq items={faqsFor(path)} />
      <CtaBand title="Book your Halifax airport shuttle." />
    </>
  );
}

/* ---------------- /gti/ (existing) ---------------- */
export function Gti() {
  const path = '/gti/';
  return (
    <>
      <PageHero path={path} eyebrow="Halifax Stanfield International Airport" title="Halifax Stanfield airport pickup instructions" actions={false}>
        Meeting your driver at Halifax Stanfield International Airport: after collecting your luggage, go to the <b>Ground Transportation Desk</b> inside the arrivals area. Check in with your name, and airport staff will notify your driver to bring the vehicle to the designated pre-arranged pickup zone. This keeps wait times short and pickups smooth.
      </PageHero>
      <Section title="Step by step">
        <PickupSteps />
        <div className="mt-8 rounded-xl bg-brand-50 p-5">
          <p className="font-semibold">Can’t find the desk or need help?</p>
          <p className="mt-1">Call us anytime: <a href={telHref} className="font-semibold">{business.phone.display}</a> or <a href={`tel:${business.phone2.tel}`} className="font-semibold">{business.phone2.display}</a>. Tip: keep your phone on after landing so we can coordinate quickly.</p>
        </div>
      </Section>
      <Section title="Booked meet & greet?" className="bg-band" tight>
        <p className="max-w-3xl text-ink-2">With meet &amp; greet, your driver waits for you inside arrivals with a name sign and helps you with your bags to the vehicle. Add it when you <Link to="/book-now/?service=airport">book your airport ride</Link>.</p>
      </Section>
      <CtaBand title="Need a ride from YHZ?" />
    </>
  );
}

/* ---------------- /services-rates/ (existing) ---------------- */
export function ServicesRates() {
  const path = '/services-rates/';
  return (
    <>
      <PageHero path={path} eyebrow="Services & rates" title="Halifax taxi and airport rates">
        Your trusted taxi partner in Halifax &amp; Dartmouth. You see your exact fare before you book, with cash and all credit and debit cards accepted.
      </PageHero>
      <Section title="Our prices">
        <PricePromise />
        <h3 className="mt-12 text-xl font-semibold">Our vehicles and example fares</h3>
        <div className="mt-4"><VehicleTable /></div>
        <p className="mt-5 text-[15px] text-ink-2">{fareNotes.general}</p>
      </Section>
      <Section title="Additional services, waiting time and hourly rates" className="bg-band">
        <div className="grid gap-6 lg:grid-cols-[1.3fr_1fr]">
          <div><h3 className="mb-3 font-semibold">Additional services</h3><AddonTable /></div>
          <div className="space-y-6">
            <div><h3 className="mb-3 font-semibold">Waiting time</h3><WaitingTable /></div>
            <HourlyCard />
          </div>
        </div>
      </Section>
      <Section title="Halifax airport taxi rates by destination" intro="Typical one-way fares to or from Halifax Stanfield (YHZ).">
        <RouteFares />
      </Section>
      <Section title="Group discounts" className="bg-band">
        <p className="text-ink-2">{groupDiscount.text}</p>
        <ul className="mt-4 flex flex-wrap gap-2">{groupDiscount.groups.map((g) => <li key={g} className="chip">{g}</li>)}</ul>
      </Section>
      <Section title="Popular getaways">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
          {getaways.map((g) => (
            <div key={g.name} className="card p-4">
              <Pic name={g.img} alt={g.name} sizes="190px" imgClass="h-auto w-full rounded-lg object-cover" />
              <h3 className="mt-3 font-semibold">{g.to ? <Link to={g.to}>{g.name}</Link> : g.name}</h3>
              <p className="mt-1 text-sm text-ink-2">{g.text}</p>
            </div>
          ))}
        </div>
      </Section>
      <Section title="Airport pick-up" className="bg-band" tight>
        <p className="max-w-3xl text-ink-2">When you arrive at the airport, go to the “Ground Transportation” booth in the arrivals area, to the right of the exit door. They will call your car to meet you by the “Pre-Arranged” sign. Your driver will greet you and escort you to your car. <Link to="/gti/">See pickup instructions with photos <Icon name="arrow" className="ml-0.5 inline h-3.5 w-3.5 align-[-2px]" /></Link></p>
      </Section>
      <Section title="Travel tips" tight>
        <div className="grid gap-6 md:grid-cols-2">
          <div><h3 className="font-semibold">Plan ahead</h3><p className="mt-2 text-ink-2">During peak demand, allow a little extra time: poor weather (rain, snow) and rush hour, 7:30–9:00 a.m. and 3:30–5:30 p.m.</p></div>
          <div><h3 className="font-semibold">Halifax airport check-in times</h3><p className="mt-2 text-ink-2">Suggested airport arrival times are set by each airline and vary. Check with your airline for your specific flight before you come to the airport.</p></div>
        </div>
      </Section>
      <CtaBand />
    </>
  );
}

/* ---------------- /schedule/ = Prices (existing) ---------------- */
export function Prices() {
  const path = '/schedule/';
  return (
    <>
      <PageHero path={path} eyebrow="Prices" title="Halifax taxi, limo and airport prices">
        How much is a taxi or limo in Halifax? Enter your trip below to see your exact fare before you book, or browse example fares, extras and hourly rates.
      </PageHero>
      <Section title="Fare estimator" intro="Enter both addresses to see your exact fare, extras included.">
        <FareEstimator />
      </Section>
      <Section title="Our prices" className="bg-band">
        <PricePromise />
        <h3 className="mt-12 text-xl font-semibold">Our vehicles and example fares</h3>
        <div className="mt-4"><VehicleTable /></div>
        <p className="mt-5 text-[15px] text-ink-2">{fareNotes.general}</p>
      </Section>
      <Section id="long-distance" title="Long distance across Nova Scotia, NB and PEI" intro={fareNotes.longDistance} tight>
        <p className="max-w-3xl text-ink-2">Use the fare estimator above with your destination, for example Wolfville, Lunenburg, Truro, Antigonish or Sydney, or <Link to="/book-now/">send us your trip</Link> and we’ll confirm the price.</p>
      </Section>
      <Section title="Additional services, waiting time and hourly rates" className="bg-band">
        <div className="grid gap-6 lg:grid-cols-[1.3fr_1fr]">
          <div><h3 className="mb-3 font-semibold">Additional services</h3><AddonTable /></div>
          <div className="space-y-6">
            <div><h3 className="mb-3 font-semibold">Waiting time</h3><WaitingTable /></div>
            <HourlyCard />
            <div className="card"><h3 className="font-semibold">Groups save up to 20%</h3><p className="mt-3 text-ink-2">{groupDiscount.text}</p><ul className="mt-3 flex flex-wrap gap-1.5">{groupDiscount.groups.map((g) => <li key={g} className="chip">{g}</li>)}</ul></div>
          </div>
        </div>
      </Section>
      <CtaBand title="Ready to book?" text="Send your trip details and we’ll confirm your ride." />
    </>
  );
}

export { Icon };

/** Hourly charter rates, as the office set them in the admin app. */
function HourlyCard() {
  const list = useHourlyList();
  return (
    <div className="card">
      <h3 className="font-semibold">Hourly charters <span className="text-sm font-normal text-ink-3">HST included</span></h3>
      <dl className="mt-3 divide-y divide-line">{list.map(([k, v]) => <div key={k} className="flex justify-between gap-3 py-2"><dt>{k}</dt><dd className="font-semibold">{v}</dd></div>)}</dl>
    </div>
  );
}
