import { type Mode, euro, percent, type scenario } from "@/lib/simulator"

type Result = ReturnType<typeof scenario>

/** Where the rent goes: one bar for the whole year, and what is left at the end of it. */
export function SimulatorResult({ result, mode }: { result: Result; mode: Mode }) {
  const loan = result.monthly * 12
  const left = mode === "mutuo" ? result.left : result.net
  const spent = result.total + loan
  const whole = Math.max(result.income, spent)
  const share = (value: number) => ({ width: `${(Math.max(0, value) / whole) * 100}%` })
  return (
    <div className="rounded-xl bg-mare p-6 text-granito sm:p-9">
      <div aria-live="polite">
        <p className="text-granito/80">{mode === "mutuo" ? "Resta ogni anno, dopo costi e rata" : "Resta ogni anno, dopo i costi"}</p>
        <p className="mt-2 text-[clamp(2.75rem,5vw,4.25rem)] leading-none font-light tracking-[-0.03em] whitespace-nowrap tabular-nums text-luce">{euro(left)}</p>
        <p className="mt-3 min-h-12 text-granito/80">
          {left < 0 ? "In questo scenario gli affitti non coprono le spese dell’anno."
            : mode === "mutuo" ? `La rata è di ${euro(result.monthly)} al mese, con ${euro(result.own)} di acconto.`
            : `Pari al ${percent(result.netYield)} del prezzo ipotizzato.`}
        </p>
      </div>
      <div aria-hidden="true" className="mt-6 flex h-4 gap-0.5 overflow-hidden rounded-md bg-mare-2">
        <span className="bg-granito/45 transition-[width] duration-300" style={share(result.total)} />
        {loan > 0 && <span className="bg-granito/75 transition-[width] duration-300" style={share(loan)} />}
        <span className="bg-luce transition-[width] duration-300" style={share(left)} />
      </div>
      <dl className="mt-6 space-y-2.5">
        <Row label="Affitti dell’anno" value={result.income} />
        <Row label="Costi stimati" value={-result.total} swatch="bg-granito/45" />
        {loan > 0 && <Row label="Rate del mutuo" value={-loan} swatch="bg-granito/75" />}
      </dl>
      <details className="group mt-5">
        <summary className="link w-fit cursor-pointer">Vedi i costi uno per uno</summary>
        <dl className="mt-4 space-y-2.5 text-sm">
          {result.costs.map(({ label, note, value }) => (
            <div key={label} className="flex justify-between gap-4">
              <dt>{label} <span className="text-granito/65">({note})</span></dt><dd className="tabular-nums">{euro(value)}</dd>
            </div>
          ))}
        </dl>
      </details>
    </div>
  )
}

function Row({ label, value, swatch }: { label: string; value: number; swatch?: string }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <dt className="flex items-center gap-2.5">{swatch && <span aria-hidden="true" className={`size-3 rounded-sm ${swatch}`} />}{label}</dt>
      <dd className="tabular-nums">{euro(value)}</dd>
    </div>
  )
}
