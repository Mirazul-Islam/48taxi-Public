import { Link } from 'react-router-dom';
import { PageHero, Section, Checklist, Faq, CtaBand, Reviews, Pic, Icon } from '../components/ui.jsx';
import { areaPages } from '../data/areas.js';
import { faqsFor } from '../lib/seo.js';
import { FareEstimator, PricePromise, TownFares, RouteFares } from '../components/Pricing.jsx';
import { YHZ } from '../lib/maps.js';
import { business } from '../data/site.js';

export function AreasHub() {
  const path = '/service-areas/';
  const featured = ['Lunenburg', 'Wolfville', 'Kentville', 'Truro', 'Antigonish', 'New Glasgow', 'Bridgewater', 'Yarmouth', 'Sydney', 'Moncton, NB', 'Charlottetown, PEI'];
  return (
    <>
      <PageHero path={path} eyebrow="Where we drive" title="Taxi service areas across Nova Scotia" img="maritimes-routes-wide" imgAlt="Map of the highway routes 48Taxi drives from Halifax Stanfield airport to Halifax, Truro, Wolfville, Bridgewater, Yarmouth, New Glasgow, Antigonish, Sydney, Moncton and Charlottetown">
        Based in Halifax and open 24/7, we cover the whole Halifax Regional Municipality and drive anywhere in Nova Scotia, New Brunswick and PEI. You see your exact fare before you book.
      </PageHero>
      <Section title="Local area pages">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {Object.entries(areaPages).map(([to, a]) => (
            <Link key={to} to={to} className="card no-underline hover:shadow-md"><h3 className="text-lg font-semibold text-ink">{a.name} taxi</h3><p className="mt-1.5 text-[15px] text-ink-2">{a.intro.split('. ')[0]}.</p></Link>
          ))}
        </div>
      </Section>
      <Section title="Halifax Regional Municipality" className="bg-band">
        <p className="max-w-3xl text-ink-2">Halifax Peninsula, Clayton Park, Spryfield, Cowie Hill, Timberlea, Dartmouth, Cole Harbour, Eastern Passage, Bedford, Hammonds Plains, Lower, Middle and Upper Sackville, Beaver Bank, Fall River and Waverley. <Link to="/schedule/">Estimate your fare <Icon name="arrow" className="ml-0.5 inline h-3.5 w-3.5 align-[-2px]" /></Link></p>
      </Section>
      <Section title="Airport fares by town" intro="Typical one-way prices between Halifax Stanfield (YHZ) and the places we drive most.">
        <RouteFares />
      </Section>
      <Section title="Long distance across Nova Scotia" className="bg-band">
        <ul className="flex flex-wrap gap-2">{featured.map((p) => <li key={p} className="chip text-[13px]">{p}</li>)}</ul>
        <p className="mt-4 text-[15px] text-ink-2">See the price for any destination before you book. <Link to="/schedule/#long-distance">Estimate a long distance fare <Icon name="arrow" className="ml-0.5 inline h-3.5 w-3.5 align-[-2px]" /></Link></p>
      </Section>
      <CtaBand />
    </>
  );
}

/* Text with [words](/internal/) links. */
function LinkText({ children }) {
  return children.split(/(\[[^\]]+\]\([^)]+\))/g).map((p) => {
    const m = p.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    return m ? <Link key={p} to={m[2]}>{m[1]}</Link> : p;
  });
}

export function AreaPage({ path }) {
  const a = areaPages[path];
  return (
    <>
      <PageHero path={path} eyebrow={`${a.name}, Nova Scotia`} title={a.h1} img={a.img} imgAlt={`48Taxi & Limo serving ${a.name}`}>
        {a.intro}
      </PageHero>
      <Section title={`${a.name} taxi fares`} intro="Your exact fare before you book. Cash, credit and debit accepted.">
        {a.route ? <TownFares place={a.route} /> : <PricePromise />}
        <div className="mt-6"><FareEstimator defaultTo={YHZ} fromPlaceholder={`Your address in ${a.name}`} /></div>
        <div className="mt-6 flex flex-wrap gap-3"><Link to="/book-now/?service=airport" className="btn-primary">Book your ride</Link><Link to="/schedule/" className="btn-ghost">All prices</Link></div>
      </Section>
      {a.about ? (
        <Section title={`${a.name} to Halifax Stanfield, door to door`}>
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {a.about.map(([h, t]) => <div key={h} className="card"><h3 className="text-lg font-semibold">{h}</h3><p className="mt-2 text-ink-2"><LinkText>{t}</LinkText></p></div>)}
          </div>
        </Section>
      ) : null}
      <Section title={`Why ${a.name} riders choose 48Taxi`} className="bg-band">
        <div className="grid gap-8 lg:grid-cols-2">
          <Checklist className="text-[17px]" items={a.points} />
          <div>
            <h3 className="font-semibold">Pickups across {a.name}</h3>
            <ul className="mt-3 flex flex-wrap gap-2">{a.neighbourhoods.map((n) => <li key={n} className="chip">{n}</li>)}</ul>
          </div>
        </div>
      </Section>
      {a.review ? <Reviews only={[a.review]} limit={1} title={`A ${a.name} rider’s review`} /> : null}
      <Section title="Other places we drive" tight>
        <div className="flex flex-wrap gap-3">
          {Object.entries(areaPages).filter(([to]) => to !== path).map(([to, x]) => <Link key={to} to={to} className="btn-ghost">{x.name}</Link>)}
          <Link to="/halifax-airport-taxi/" className="btn-ghost">Halifax airport taxi</Link>
          <Link to="/halifax-airport-limo/" className="btn-ghost">Halifax airport limo</Link>
        </div>
      </Section>
      <Faq items={faqsFor(path)} />
      <CtaBand title={`Need a ride in ${a.name}?`} text={`Book online or call ${business.phone.display}, 24/7.`} />
    </>
  );
}

export { Pic };
