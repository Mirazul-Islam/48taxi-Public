import { Fragment } from 'react';
import { Link } from 'react-router-dom';
import { pages } from '../meta.js';
import { guides } from '../data/guides.js';
import { faqsFor } from '../lib/seo.js';
import { Pic, MaskTitle, Breadcrumbs, Section, Faq, CtaBand, BookButton, CallButton, Arrow } from '../components/ui.jsx';

const guideMeta = pages.filter((p) => p.path.startsWith('/guides/') && p.path !== '/guides/');
const slugOf = (path) => path.split('/').filter(Boolean)[1];
const dateText = (d) => new Date(`${d}T12:00:00`).toLocaleDateString('en-CA', { year: 'numeric', month: 'long', day: 'numeric' });

/* Inline text: **bold**, [words](/internal/) and [words](https://external). */
function Text({ children }) {
  const parts = String(children).split(/(\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/g);
  return parts.map((p, i) => {
    const bold = p.match(/^\*\*(.+)\*\*$/);
    if (bold) return <strong key={i} className="font-semibold text-ink">{bold[1]}</strong>;
    const link = p.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (link) {
      return link[2].startsWith('/')
        ? <Link key={i} to={link[2]}>{link[1]}</Link>
        : <a key={i} href={link[2]} target="_blank" rel="noopener noreferrer">{link[1]}</a>;
    }
    return <Fragment key={i}>{p}</Fragment>;
  });
}

function Block({ b }) {
  if (typeof b === 'string') return <p className="mt-4 leading-relaxed text-ink-2"><Text>{b}</Text></p>;
  if (b.list) {
    return (
      <ul className="mt-4 list-disc space-y-2.5 pl-6 leading-relaxed text-ink-2 marker:text-brand-700">
        {b.list.map((x) => <li key={x}><Text>{x}</Text></li>)}
      </ul>
    );
  }
  if (b.table) {
    const { head, rows } = b.table;
    return (
      <div className="mt-6 overflow-x-auto rounded-xl border border-line">
        <table className={`table ${head.length > 2 ? 'min-w-[480px]' : ''}`}>
          <thead><tr>{head.map((h) => <th key={h}>{h}</th>)}</tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.join('|')}>{r.map((c, i) => <td key={i} className={i === 0 ? 'text-white' : 'text-ink-2'}><Text>{c}</Text></td>)}</tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }
  if (b.note) return <p className="mt-4 rounded-xl border border-brand-700/30 bg-brand-700/10 px-4 py-3 text-ink-2"><Text>{b.note}</Text></p>;
  return null;
}

function GuideCard({ m }) {
  const g = guides[slugOf(m.path)];
  return (
    <Link to={m.path} className="group card flex flex-col overflow-hidden p-0 no-underline" data-reveal>
      <Pic name={m.img} alt="" sizes="(min-width: 1024px) 380px, (min-width: 640px) 50vw, 100vw" imgClass="aspect-[16/10] h-auto w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]" className="block overflow-hidden" />
      <div className="flex flex-1 flex-col p-6">
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-brand-700">{g.eyebrow}</p>
        <h3 className="mt-2 text-lg font-semibold leading-snug text-ink">{g.h1}</h3>
        <p className="mt-2 flex-1 text-[15px] leading-relaxed text-ink-2">{m.description}</p>
        <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-brand-700">Read the guide<Arrow /></span>
      </div>
    </Link>
  );
}

function GuideHero({ path, eyebrow, title, img, children, meta }) {
  return (
    <section className="relative isolate overflow-hidden border-b border-white/[0.06]">
      {img && (
        <div className="absolute inset-0 -z-10">
          <Pic name={img} alt="" priority sizes="100vw" imgClass="h-full w-full object-cover opacity-[0.32]" className="block h-full w-full" />
          <div className="absolute inset-0 bg-gradient-to-r from-paper via-paper/85 to-paper/40" />
          <div className="absolute inset-0 bg-gradient-to-t from-paper via-transparent to-paper/60" />
        </div>
      )}
      <div className="wrap pb-12 pt-28 sm:pb-16 sm:pt-36">
        <Breadcrumbs path={path} />
        {eyebrow && <p className="eyebrow fade-up mt-10" style={{ '--d': '80ms' }}>{eyebrow}</p>}
        <MaskTitle text={title} className="display mt-5 max-w-4xl text-[2.3rem] leading-[1.05] sm:text-6xl" delay={120} />
        {meta && <p className="fade-up mt-5 text-sm text-ink-3" style={{ '--d': '300ms' }}>{meta}</p>}
        {children && <div className="lede fade-up mt-6 max-w-2xl" style={{ '--d': '420ms' }}>{children}</div>}
      </div>
    </section>
  );
}

export function GuidesIndex({ path }) {
  return (
    <>
      <GuideHero path={path} eyebrow="Guides" title="Halifax travel guides">
        Practical, local answers for getting around Halifax and Nova Scotia: the airport, the cruise port, RV pickups and the best day trips, with real prices.
      </GuideHero>
      <Section tight>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {guideMeta.map((m) => <GuideCard key={m.path} m={m} />)}
        </div>
      </Section>
      <CtaBand title="Ready when you are" />
    </>
  );
}

export function GuidePage({ path }) {
  const m = guideMeta.find((x) => x.path === path);
  const g = guides[slugOf(path)];
  const more = guideMeta.filter((x) => x.path !== path).slice(0, 3);
  return (
    <>
      <GuideHero path={path} eyebrow={g.eyebrow} title={g.h1} img={m.img} meta={`By 48Taxi & Limo · ${dateText(m.updated || m.date)}`}>
        {g.intro}
      </GuideHero>
      <article className="wrap py-14 sm:py-20">
        <div className="max-w-3xl">
          {g.sections.map((s) => (
            <section key={s.h} className="mt-12 first:mt-0">
              <h2 className="display text-3xl sm:text-4xl">{s.h}</h2>
              {s.body.map((b, i) => <Block key={i} b={b} />)}
            </section>
          ))}
          <div className="mt-12 flex flex-wrap gap-3">
            <BookButton to={g.book.to}>{g.book.label}</BookButton>
            <CallButton />
          </div>
          {g.sources?.length > 0 && (
            <div className="mt-12 border-t border-white/10 pt-6 text-sm text-ink-3">
              <p className="font-semibold text-ink-2">Sources</p>
              <ul className="mt-2 space-y-1.5">
                {g.sources.map(([label, url]) => <li key={url}><a href={url} target="_blank" rel="noopener noreferrer">{label}</a></li>)}
              </ul>
              <p className="mt-3">Prices and hours from other organizations can change; check with them before you travel.</p>
            </div>
          )}
        </div>
      </article>
      <Faq items={faqsFor(path)} />
      <Section title="More guides" tight>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {more.map((x) => <GuideCard key={x.path} m={x} />)}
        </div>
        <div className="mt-8"><Link to="/guides/" className="btn-ghost">All guides</Link></div>
      </Section>
      <CtaBand />
    </>
  );
}
