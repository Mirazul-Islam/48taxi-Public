import { money } from '../data/fares.js';

/* The optional tip on the booking and Park & Travel forms: held and charged with the ride. */

const TIP_CHOICES = [['0', 'No tip'], ['10', '10%'], ['15', '15%'], ['20', '20%'], ['other', 'Other']];

export default function Tip({ choice, setChoice, other, setOther, baseCents, tipCents, payCents }) {
  return (
    <fieldset className="mt-4 border-t border-line pt-4">
      <legend className="sr-only">Tip for your driver</legend>
      <p className="flex items-baseline justify-between gap-3">
        <span className="font-semibold text-white">Tip for your driver</span>
        <span className="text-sm text-ink-3">Optional</span>
      </p>
      <div className="mt-2 grid grid-cols-5 gap-1.5" role="radiogroup" aria-label="Tip for your driver">
        {TIP_CHOICES.map(([k, label]) => (
          <button key={k} type="button" role="radio" aria-checked={choice === k} onClick={() => setChoice(k)}
            className={`flex min-h-12 flex-col items-center justify-center rounded-lg border px-1 py-1.5 text-sm font-semibold leading-tight transition-colors ${choice === k ? 'border-brand-700 bg-brand-700/15 text-white' : 'border-line text-ink-2 hover:border-ink-3'}`}>
            <span className={k === '0' ? 'text-[13px]' : ''}>{label}</span>
            {k !== '0' && k !== 'other' && <span className="text-[11px] font-normal tabular-nums text-ink-3">{money(Math.round((baseCents * Number(k)) / 100) / 100)}</span>}
          </button>
        ))}
      </div>
      {choice === 'other' && (
        <label className="mt-3 flex items-center gap-2">
          <span className="text-sm text-ink-2">Tip amount</span>
          <input inputMode="decimal" autoFocus value={other} onChange={(e) => setOther(e.target.value.replace(/[^\d.]/g, '').slice(0, 6))}
            className="field min-w-0 flex-1" placeholder="$ e.g. 10" aria-label="Tip amount in dollars" />
        </label>
      )}
      {tipCents > 0 && (
        <p className="mt-3 flex items-center justify-between gap-3 font-semibold text-white">
          <span>You pay, with tip</span><span className="text-lg tabular-nums">{money(payCents / 100)}</span>
        </p>
      )}
    </fieldset>
  );
}
