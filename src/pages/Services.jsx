import { Link } from 'react-router-dom';
import { PageHero, Section, Pic, Checklist, Faq, CtaBand, CallButton, Reviews, RelatedGuides, Icon } from '../components/ui.jsx';
import { faqsFor } from '../lib/seo.js';
import { vehicles, hotels } from '../data/content.js';
import { groupDiscount, fareNotes } from '../data/fares.js';
import { useHourlyList } from '../lib/rates.js';
import { business, telHref, parkLotAddress } from '../data/site.js';
import { ParkTravelForm, useParkPrices } from '../components/ParkTravelForm.jsx';

/* ---------------- /park-and-travel/ ---------------- */
export function ParkTravel() {
  const path = '/park-and-travel/';
  const stat = (big, small) => (
    <div className="rounded-2xl border border-white/10 bg-black/30 p-4 backdrop-blur-sm"><p className="text-2xl font-bold text-white">{big}</p><p className="mt-0.5 text-sm text-ink-2">{small}</p></div>
  );
  const { rate: PARK_RATE, ride: PARK_RIDE, addons: PARK_ADDONS } = useParkPrices();
  const ride2 = PARK_RIDE * 2;
  return (
    <>
      <PageHero path={path} eyebrow="Park & Travel · Sackville, Nova Scotia" title="Park & Travel near Halifax airport for $1 a day" img="sackville-yard-winter" imgAlt="The gated Park & Travel yard at 344 Sackville Drive in winter" actions={false}>
        <p>Leave your car for a dollar a day and we drive you to the terminal. Park in our private, gated, camera-monitored yard at <b className="text-white">{parkLotAddress}</b>, then ride to Halifax Stanfield (YHZ) with 48 Taxi &amp; Limo for a flat <b className="text-white">${PARK_RIDE} plus tax</b>. No contract, no paperwork, no reservation minimum.</p>
        <div className="mt-7 flex flex-wrap gap-3"><a href="#reserve" className="btn-primary">Reserve your spot</a><CallButton /></div>
        <div className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-4">{stat(`$${PARK_RATE} / day`, 'Standard car, with a 48 Taxi ride')}{stat(`$${PARK_RIDE} + tax`, 'Flat ride to YHZ, each way')}{stat('20 min', 'From our gate to the terminal')}{stat('24 hours', 'Get back to your car any time')}</div>
      </PageHero>
      <Section title="Private lot. Gated. Cameras on 24/7." intro="Cars, trucks, SUVs and vans. Fully gravelled, fenced perimeter, controlled gate access and security cameras while you’re away.">
        <div className="card border-brand-700/30 bg-brand-50 text-[15px]">
          <p className="font-semibold text-white">How the $1 rate works</p>
          <p className="mt-1 text-ink-2">The $1 a day rate applies when you travel to the airport with 48 Taxi &amp; Limo after you park. The ride to Halifax Stanfield is a flat ${PARK_RIDE} plus tax; a larger vehicle for extra passengers or luggage costs a little more. $1 a day is the rate for a standard car or SUV in one spot. Pickup trucks, vans, trailers and oversized vehicles take more room, so they’re priced above the standard rate.</p>
        </div>
      </Section>
      <Section title="Four steps, start to finish" intro="No account to create and no contract to sign. Drive in on the day you fly." className="bg-band">
        <ol className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {[
            ['Book online or just drive in', 'Book below with your flights and plate, or call us on the day.'],
            ['Park and lock up', 'Leave your vehicle inside the fenced, gated lot. Cameras run around the clock while you’re away.'],
            ['Ride to YHZ', `Your 48 Taxi driver takes you straight to departures for a flat $${PARK_RIDE} plus tax.`],
            ['Come back to a clean car', 'Land at 2 AM and we bring you back. Add a wash or detail and it’s ready when you get here.'],
          ].map(([t, d], i) => (
            <li key={t} className="card"><p className="display text-4xl text-brand-700">{i + 1}</p><h3 className="mt-2 font-semibold text-white">{t}</h3><p className="mt-1 text-[15px] text-ink-2">{d}</p></li>
          ))}
        </ol>
      </Section>
      <Section id="reserve" title="Reserve your Park & Travel spot" intro="Parking and both airport rides in one booking. Your card is held when you book and only charged once we confirm.">
        <ParkTravelForm />
      </Section>
      <Section title="About 20 minutes from our gate to the terminal" className="bg-band">
        <div className="grid gap-8 lg:grid-cols-[1fr_380px] lg:items-center">
          <div>
            <p className="text-ink-2">Sackville Drive is right on the run to Highway 102 and Exit 6, the airport exit: a short, predictable trip, even in winter.</p>
            <Checklist className="mt-4" items={['About 25 km, roughly 20 minutes by road', 'Straight run to Highway 102 and the Exit 6 airport turnoff', 'Door to terminal: no shuttle stops, no waiting for a bus', 'Easy from Bedford, Lower Sackville, Beaver Bank, Windsor Junction and Halifax']} />
            <p className="mt-3 text-sm text-ink-3">Travel time varies with traffic and weather. Allow extra time in snow.</p>
          </div>
          <Pic name="sackville-yard-sign" alt="Entrance sign at the 344 Sackville Drive yard" sizes="(min-width: 1024px) 380px, 100vw" imgClass="mx-auto h-auto w-full max-w-sm rounded-2xl object-cover" />
        </div>
      </Section>
      <Section title="What a trip costs" intro={`Parking is $${PARK_RATE} a day for a standard car, and the ride is $${PARK_RIDE} plus tax each way. Add them up and that’s your trip.`}>
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="overflow-x-auto rounded-2xl border border-line">
            <table className="table"><caption className="bg-band px-4 py-3 text-left font-semibold text-white">Your total by trip length (standard car, rides both ways)</caption>
              <thead><tr><th>Trip</th><th className="text-right">Parking</th><th className="text-right">Total with 2 rides</th></tr></thead>
              <tbody>{[7, 14, 21, 30].map((d) => <tr key={d}><td>{d} days</td><td className="text-right">${d * PARK_RATE}</td><td className="text-right font-semibold text-white">${d * PARK_RATE + ride2}</td></tr>)}</tbody>
            </table>
          </div>
          <div className="overflow-x-auto rounded-2xl border border-line">
            <table className="table"><caption className="bg-band px-4 py-3 text-left font-semibold text-white">Parking only, compared with the airport</caption>
              <thead><tr><th>Trip</th><th className="text-right">YHZ Terminal General</th><th className="text-right">Park &amp; Travel</th></tr></thead>
              <tbody>{[[7, '$192'], [14, '$384'], [21, '$576'], [30, '$800+']].map(([d, a]) => <tr key={d}><td>{d} days</td><td className="text-right">{a}</td><td className="text-right font-semibold text-white">${d * PARK_RATE}</td></tr>)}</tbody>
            </table>
          </div>
        </div>
        <p className="mt-3 text-sm text-ink-3">Totals assume a standard car and two rides at ${PARK_RIDE} each, before tax. Airport figures use Halifax Stanfield’s Terminal General rate ($32 a day, $192 a week, including HST) as listed in December 2026; airport rates can change, so check halifaxstanfield.ca.</p>
        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <div className="card"><h3 className="font-semibold text-white">Airport ride</h3><p className="text-sm text-ink-3">Flat rate, no meter, no surge pricing.</p><dl className="mt-3 divide-y divide-line">{[['Our lot to YHZ, one way', `$${PARK_RIDE} + tax`], ['YHZ back to our lot, one way', `$${PARK_RIDE} + tax`], ['Larger vehicle or extra luggage', 'Small surcharge, shown when you book'], ['Late-night and early-morning rides', 'Same flat rate']].map(([k, val]) => <div key={k} className="flex justify-between gap-3 py-2"><dt>{k}</dt><dd className="font-semibold text-white">{val}</dd></div>)}</dl></div>
          <div className="card"><h3 className="font-semibold text-white">Extras while you’re away</h3><p className="text-sm text-ink-3">Add them when you reserve.</p><dl className="mt-3 divide-y divide-line">{PARK_ADDONS.map(([k, l, pr]) => <div key={k} className="flex justify-between gap-3 py-2"><dt>{l}</dt><dd className="font-semibold text-white">${pr}</dd></div>)}</dl></div>
        </div>
      </Section>
      <RelatedGuides links={[['/guides/halifax-airport-parking-vs-taxi/', 'Halifax airport parking vs a taxi'], ['/halifax-airport-taxi/', 'Halifax airport taxi']]} />
      <Faq items={faqsFor(path)} title="Questions before you park" />
      <CtaBand title="Park for a dollar. Fly on time. Come back to your own car." text={`Book online or call ${business.phone.display} and we’ll have a driver ready at the gate.`} />
    </>
  );
}

/* ---------------- /halifax-limo-service/ (new) ---------------- */
export function Limo() {
  const path = '/halifax-limo-service/';
  return (
    <>
      <PageHero path={path} eyebrow="Chauffeured limousine service" title="Halifax limo service" img="chauffeur-door" imgAlt="Chauffeur opening the rear door of a black car">
        Book a chauffeured Cadillac Escalade, Chevy Suburban or Lincoln for a wedding, a prom, corporate travel, an airport transfer or an hourly charter anywhere in Nova Scotia.
      </PageHero>
      <Section title="Limo rates" intro="Point-to-point limo rides are priced by distance and vehicle, and you see the exact fare before you book. Hourly charters, HST included:">
        <HourlyTiles />
        <p className="mt-4 text-sm text-ink-3">{fareNotes.general}</p>
        <p className="mt-4 text-ink-2">Flying in or out? See prices for our <Link to="/halifax-airport-limo/">Halifax airport limo service</Link>.</p>
      </Section>
      <Section title="Limousine service for your occasion" className="bg-band">
        <div className="grid gap-5 md:grid-cols-3">
          {[
            ['Wedding limo service', 'Cars for the couple, the wedding party and out-of-town guests. Book by the hour to keep a car and driver with you between the ceremony, photos and reception, or book single trips for guests.', ['Several vehicles can be booked together', 'Up to 20% off for wedding groups travelling outside HRM'], '/book-now/?service=hourly', 'Book a wedding car'],
            ['Prom and graduation limo', 'Arrive together in an Escalade for up to 6 or a Suburban for up to 7. Your driver can stay with the group for photos, dinner and the dance.', ['Hourly price shown before you book', 'Up to 20% off for prom groups travelling outside HRM'], '/book-now/?service=hourly', 'Book a prom car'],
            ['Corporate limo service', 'Executive sedans and SUVs for clients, speakers, roadshows and conferences, by the trip or by the hour.', ['Billed accounts with a receipt for every trip', 'Flight tracking and name-sign greeting at YHZ'], '/corporate-hotel-transportation/', 'See corporate accounts'],
          ].map(([t, d, points, to, l]) => (
            <div key={t} className="card flex flex-col"><h3 className="text-lg font-semibold">{t}</h3><p className="mt-3 text-ink-2">{d}</p><Checklist className="mt-4 flex-1 text-[15px]" items={points} /><Link to={to} className="mt-5 font-semibold">{l} <Icon name="arrow" className="ml-0.5 inline h-3.5 w-3.5 align-[-2px]" /></Link></div>
          ))}
        </div>
      </Section>
      <Section title="Our fleet" intro="Every vehicle comes with a driver. We don’t have stretch limousines.">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {['Sedan', 'Mid Size SUV', 'Full Size SUV', 'Mini Van'].map((c) => (
            <div key={c} className="card"><h3 className="font-semibold">{c}</h3><ul className="mt-2 text-[15px] text-ink-2">{vehicles.filter((v) => v.cls === c).map((v) => <li key={v.model}>{v.model}</li>)}</ul></div>
          ))}
        </div>
        <p className="mt-3 text-sm text-ink-3">Vehicle selection depends on availability.</p>
      </Section>
      <Section title="More ways to use our limo service" className="bg-band">
        <div className="grid gap-8 lg:grid-cols-2 lg:items-center">
          <Checklist className="text-[17px]" items={['Airport limo with meet & greet at Halifax Stanfield', 'Private jet and FBO pickups', 'Golf trips to Cabot, Fox Harb’r and The Links at Brunello', 'Wine tours and night-out charters by the hour']} />
          <Pic name="chauffeur-driving" alt="Chauffeur driving a luxury vehicle" sizes="(min-width: 1024px) 420px, 100vw" imgClass="mx-auto h-auto w-full max-w-sm rounded-2xl object-cover" />
        </div>
      </Section>
      <Section title="Group savings" tight>
        <p className="text-ink-2">{groupDiscount.text}</p>
        <ul className="mt-3 flex flex-wrap gap-2">{groupDiscount.groups.map((g) => <li key={g} className="chip">{g}</li>)}</ul>
      </Section>
      <Reviews only={['Sbeii Ahlem', 'barb c', 'Dania Dabbas']} title="What our customers say" />
      <Faq items={faqsFor(path)} />
      <CtaBand title="Book your limo" text="Tell us the date, the plan and how many passengers. We’ll match the right vehicle." />
    </>
  );
}

/* ---------------- /corporate-hotel-transportation/ (new) ---------------- */
export function Corporate() {
  const path = '/corporate-hotel-transportation/';
  return (
    <>
      <PageHero path={path} eyebrow="For hotels, airlines, agencies & businesses" title="Corporate & hotel transportation in Halifax" img="passenger-call" imgAlt="Business traveller on a phone call in the back seat">
        Dependable rides for your guests, crews and staff. Set up a billed account for airport transfers, concierge bookings, executive cars and event shuttles across Halifax and Nova Scotia.
      </PageHero>
      <Section title="What we handle for business accounts">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[['Hotel guest transfers', 'Concierge and front desk bookings to and from YHZ, the cruise terminal and events.'], ['Airline & crew rides', 'Crew transfers and disrupted-passenger rides with flight tracking.'], ['Executive cars', 'Sedans and SUVs for executives, visiting clients and roadshows.'], ['Events & conferences', 'Multiple vehicles coordinated for conferences, galas and weddings.'], ['Billed reservations', 'Prepaid and billed bookings with receipts for every trip.'], ['Courier service', 'Same-day document and parcel delivery across HRM.']].map(([t, d]) => <div key={t} className="card"><h3 className="font-semibold">{t}</h3><p className="mt-1.5 text-[15px] text-ink-2">{d}</p></div>)}
        </div>
        <p className="mt-4 text-sm text-ink-3">A minimum gratuity surcharge of 15% applies to all prepaid and billed reservations.</p>
      </Section>
      <Section title="Hotels we serve" className="bg-band">
        <ul className="flex flex-wrap gap-2">{hotels.map((h) => <li key={h} className="chip text-[13px]">{h}</li>)}</ul>
      </Section>
      <Section title="Open an account" tight>
        <p className="max-w-3xl text-ink-2">Call <a href={telHref}>{business.phone.display}</a>, email <a href={`mailto:${business.email}`}>{business.email}</a>, or <Link to="/contact/">send us a message</Link>. Transportation companies and travel agencies can also <Link to="/affiliate/">apply as an affiliate</Link>.</p>
      </Section>
      <Reviews only={['Dania Dabbas', 'Mikhail Graves-Smith', 'Jass Narwal']} title="What riders say" />
      <CtaBand />
    </>
  );
}

/** Hourly charter rates, as the office set them in the admin app. */
function HourlyTiles() {
  const list = useHourlyList();
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {list.map(([k, v, cars]) => <div key={k} className="card"><p className="text-sm text-ink-3">{k}, hourly</p><p className="mt-1 text-3xl font-extrabold">{v}</p><p className="mt-2 text-xs text-ink-3">{cars}</p></div>)}
    </div>
  );
}
