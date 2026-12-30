import { Link, useLocation } from 'react-router-dom';
import { PageHero, Section, Pic, Checklist, Faq, CtaBand, Reviews, RelatedGuides, Icon } from '../components/ui.jsx';
import { golf } from '../data/content.js';
import { tours } from '../data/tours.js';
import { faqsFor } from '../lib/seo.js';
import { useRates } from '../lib/rates.js';
import { tourPrice, tourPriceText } from '../lib/pricing.js';

const bookUrl = (slug) => `/book-now/?service=tours&package=${slug}`;
const routed = tours.filter((t) => t.route);
const more = tours.filter((t) => !t.route);
const dollars = (n) => `$${n.toLocaleString('en-CA')}`;

/** The tour as a road: a line with a filled dot where you get out, a hollow one where you drive by. */
function Route({ route }) {
  return (
    <ol className="relative">
      {route.map(([place, time, what], i) => (
        <li key={place} className="relative flex gap-5 pb-8 last:pb-0" data-reveal style={{ '--d': `${i * 50}ms` }}>
          {i < route.length - 1 && <span aria-hidden="true" className="absolute bottom-0 left-[9px] top-3 w-0.5 bg-brand-700/40" />}
          <span aria-hidden="true" className={`relative mt-1 h-5 w-5 flex-none rounded-full border-2 border-brand-700 ${time ? 'bg-brand-700' : 'bg-paper'}`} />
          <div className="min-w-0 flex-1">
            <p className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1"><span className="text-lg font-semibold text-white">{place}</span>{time && <span className="text-sm font-semibold text-brand-700">{time}</span>}</p>
            {what && <p className="mt-1 text-[15px] text-ink-2">{what}</p>}
          </div>
        </li>
      ))}
    </ol>
  );
}

/** One line of the tour board: length, name, where it stops, price. */
function BoardRow({ t, rates }) {
  const stops = t.route.filter(([, time]) => time).map(([p]) => p);
  return (
    <li className="group relative grid gap-x-8 gap-y-3 border-b border-white/10 py-7 lg:grid-cols-[7rem_1fr_11rem] lg:items-center">
      <p className="text-sm font-semibold text-brand-700 lg:text-lg">{t.length}</p>
      <div className="min-w-0">
        <h3 className="text-2xl font-semibold"><Link to={t.page} className="text-white no-underline transition-colors after:absolute after:inset-0 group-hover:text-brand-700">{t.name}</Link></h3>
        <p className="mt-2 max-w-2xl text-[15px] text-ink-2">{t.text}</p>
        <p className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-ink-3">
          {['Halifax', ...stops].map((p, i) => <span key={p} className="flex items-center gap-2">{i > 0 && <span aria-hidden="true" className="h-px w-5 bg-brand-700/60" />}{p}</span>)}
        </p>
      </div>
      <div className="flex items-end justify-between gap-4 lg:block lg:text-right">
        <p><span className="text-2xl font-semibold text-white">{t.big && <span className="text-sm font-normal text-ink-3">from </span>}{dollars(tourPrice(rates, t.slug))}</span> <span className="block text-xs text-ink-3">{t.perPerson ? 'per person' : 'per group'}, HST included</span></p>
        <Link to={bookUrl(t.slug)} className="btn-dark relative z-10 min-h-[40px] px-4 lg:mt-3" aria-label={`Book ${t.name}`}>Book</Link>
      </div>
    </li>
  );
}

export function Tours() {
  const path = '/tour/';
  const rates = useRates();
  return (
    <>
      <PageHero path={path} eyebrow="Day tours" title="Private tours from Halifax" img="peggys-cove-lighthouse" imgAlt="Peggy’s Cove lighthouse on the granite shore at sunset">
        Your own car, your own driver, and only your group on board. Pick a route, see the price, and book it online. We pick you up at your door.
      </PageHero>
      <Section title="Pick your road" intro="From three hours to a full day. The places named under each tour are where you get out and explore.">
        <ul className="border-t border-white/10">{routed.map((t) => <BoardRow key={t.slug} t={t} rates={rates} />)}</ul>
      </Section>
      <Section title="More private trips" intro="A car and driver for the day. Boat, rafting and entry tickets are separate." className="bg-band">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {more.map((t) => (
            <article key={t.slug} className="card flex flex-col">
              <p className="text-sm font-semibold text-brand-700">{t.length} · {tourPriceText(rates, t)}</p>
              <h3 className="mt-1 text-lg font-semibold">{t.name}</h3>
              <p className="mt-2 flex-1 text-[15px] text-ink-2">{t.text}</p>
              <Link to={bookUrl(t.slug)} className="mt-4 text-sm font-semibold" aria-label={`Book ${t.name}`}>Book now <Icon name="arrow" className="ml-0.5 inline h-3.5 w-3.5 align-[-2px]" /></Link>
            </article>
          ))}
        </div>
      </Section>
      <Section title="Golf getaways" intro="Door-to-door rides with room for clubs to Nova Scotia’s best courses.">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {golf.map((g) => <div key={g.name} className="card"><h3 className="font-semibold">{g.name}</h3><p className="mt-1 text-[15px] text-ink-2">{g.text}</p></div>)}
        </div>
      </Section>
      <Reviews only={['Sbeii Ahlem', 'Tania Sultana']} title="Tour reviews" />
      <CtaBand title="Plan a custom tour" text="Pick “Custom tour” on the booking form and tell us what you’d like to see." />
    </>
  );
}

/** A page for each tour with a route: /tour/<slug>/ */
export function TourPage() {
  const { pathname } = useLocation();
  const path = pathname.endsWith('/') ? pathname : `${pathname}/`;
  const t = routed.find((x) => x.page === path);
  const rates = useRates();
  const one = tourPrice(rates, t.slug);
  const prices = t.perPerson
    ? [1, 2, 4, t.max].filter((n) => n >= t.min).map((n) => [`${n} ${n === 1 ? 'person' : 'people'}`, one * n])
    : t.big ? [[`1 to ${t.bigFrom - 1} people`, one], [`${t.bigFrom} to ${t.max} people`, tourPrice(rates, t.big)]] : [[`Up to ${t.max} people`, one]];
  const others = routed.filter((x) => x !== t).sort((a, b) => b.tags.filter((g) => t.tags.includes(g)).length - a.tags.filter((g) => t.tags.includes(g)).length).slice(0, 3);
  return (
    <>
      <PageHero path={path} eyebrow={`${t.length} · private tour`} title={t.name} img={t.img} imgAlt={t.imgAlt} actions={false}>
        {t.text}
      </PageHero>
      <Section>
        <div className="grid gap-12 lg:grid-cols-[1fr_22rem] lg:items-start">
          <div>
            <h2 className="h-section mb-10">The route</h2>
            <Route route={t.route} />
            <h2 className="mt-14 text-2xl font-semibold">Good to know</h2>
            <Checklist className="mt-5 text-ink-2" items={t.know} />
          </div>
          <aside className="card lg:sticky lg:top-28">
            <p><span className="text-4xl font-semibold text-white">{t.big && <span className="text-base font-normal text-ink-3">from </span>}{dollars(one)}</span> <span className="text-ink-3">{t.perPerson ? 'per person' : 'per group'}</span></p>
            <p className="mt-1 text-sm text-ink-3">HST included{t.min > 1 ? `. Priced for at least ${t.min} people` : ''}</p>
            <dl className="mt-5 border-t border-line">
              {prices.map(([who, amount]) => <div key={who} className="flex justify-between border-b border-line py-2.5"><dt className="text-ink-2">{who}</dt><dd className="font-semibold tabular-nums text-white">{dollars(amount)}</dd></div>)}
            </dl>
            <dl className="mt-5 space-y-2 text-[15px]">
              <div className="flex gap-3"><dt className="sr-only">Leaves</dt><Icon name="clock" className="mt-0.5 h-4 w-4 flex-none text-brand-700" /><dd className="text-ink-2">{t.when}</dd></div>
              <div className="flex gap-3"><dt className="sr-only">Group</dt><Icon name="user" className="mt-0.5 h-4 w-4 flex-none text-brand-700" /><dd className="text-ink-2">Only your group, up to {t.max} people</dd></div>
              <div className="flex gap-3"><dt className="sr-only">Pickup</dt><Icon name="pin" className="mt-0.5 h-4 w-4 flex-none text-brand-700" /><dd className="text-ink-2">Pickup and drop-off in Halifax included</dd></div>
            </dl>
            <Link to={bookUrl(t.slug)} className="btn-primary mt-6 w-full">Book this tour</Link>
            <p className="mt-3 text-center text-sm text-ink-3">Your card is only charged once we confirm.</p>
          </aside>
        </div>
      </Section>
      <Section title="Other roads to take" className="bg-band" tight>
        <ul className="border-t border-white/10">{others.map((x) => <BoardRow key={x.slug} t={x} rates={rates} />)}</ul>
        <p className="mt-8"><Link to="/tour/" className="btn-ghost">All tours</Link></p>
      </Section>
      <CtaBand title="Want different stops?" text="Tell us in the notes, or pick “Custom tour” on the booking form." />
    </>
  );
}

export function PeggysCove() {
  const path = '/tour/peggys-cove/';
  const rates = useRates();
  return (
    <>
      <PageHero path={path} eyebrow="Private tours" title="Peggy’s Cove tour from Halifax" img="peggys-cove-lighthouse" imgAlt="Peggy’s Cove lighthouse reflected in a tide pool">
        Four ways to see the lighthouse with your own driver and no tour bus. We pick you up at your hotel, the cruise terminal or your home in Halifax.
      </PageHero>
      <Section title="Choose your Peggy’s Cove tour">
        <ul className="border-t border-white/10">{routed.filter((t) => t.slug.includes('peggys-cove')).map((t) => <BoardRow key={t.slug} t={t} rates={rates} />)}</ul>
      </Section>
      <Section title="What you’ll see" className="bg-band">
        <div className="grid gap-8 lg:grid-cols-2 lg:items-start">
          <div className="space-y-4 text-ink-2">
            <p>Peggy’s Cove sits on the granite coast about 45 minutes southwest of Halifax. Its red-and-white lighthouse, perched on wave-smoothed rock, is one of the most photographed places in Canada.</p>
            <Checklist items={['Peggy’s Point Lighthouse and the granite shoreline', 'The working fishing village and harbour', 'Extend to Lunenburg for a full day on the South Shore']} />
            <p><b className="text-white">Stay safe on the rocks.</b> Keep off the black rocks near the water: waves at Peggy’s Cove can be dangerous even on calm days.</p>
          </div>
          <Pic name="lunenburg-harbour" alt="Colourful waterfront buildings in Lunenburg harbour" sizes="(min-width: 1024px) 560px, 100vw" imgClass="h-auto w-full rounded-2xl object-cover" />
        </div>
      </Section>
      <Reviews only={['Sbeii Ahlem', 'Tania Sultana']} title="Tour reviews" />
      <RelatedGuides links={[['/guides/halifax-to-peggys-cove/', 'How to get to Peggy’s Cove'], ['/guides/halifax-to-lunenburg-mahone-bay/', 'Lunenburg & Mahone Bay day trip'], ['/guides/halifax-cruise-port-guide/', 'Halifax cruise port guide']]} />
      <Faq items={faqsFor(path)} />
      <CtaBand title="See Peggy’s Cove your way" />
    </>
  );
}
