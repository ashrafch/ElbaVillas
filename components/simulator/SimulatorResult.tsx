import { RentChart } from "@/components/simulator/RentChart"
import { type Inputs, type Purchase, type Simulation, euro, scenarioEvent, scenarioMessage, verdict } from "@/lib/simulator"

const rows: { label: string; show: (buy: Purchase) => string }[] = [
  { label: "Capitale per l’acquisto", show: buy => euro(buy.cash) },
  { label: "Rata del mutuo al mese", show: buy => (buy.monthly ? euro(buy.monthly) : "Nessuna") },
  { label: "Spese coperte dagli affitti", show: buy => `${buy.coverage}%` },
]

export const outcome = (left: number) => (left < 0 ? "Da aggiungere ogni anno" : "Resta ogni anno")

export function SimulatorResult({ inputs, result }: { inputs: Inputs; result: Simulation }) {
  const buy = inputs.mortgage ? result.loan : result.cash
  const send = () => window.dispatchEvent(new CustomEvent(scenarioEvent, { detail: scenarioMessage(inputs, result) }))
  const shade = (own: Purchase) => (own.mortgage === inputs.mortgage ? "text-granito" : "text-granito/65")
  return (
    <div className="flex flex-col gap-6 bg-mare p-5 pt-3 text-granito sm:p-8 sm:pt-4 xl:pt-8 xl:gap-5 basso:gap-3 basso:py-6">
      <div className="grid gap-x-10 xl:grid-cols-[auto_1fr] xl:items-end">
        <div className="max-xl:hidden">
          <p className="text-granito/80">{outcome(buy.left)}</p>
          <p className="mt-1 text-[clamp(3rem,5.4vw,4.75rem)] leading-none font-light tracking-[-0.035em] whitespace-nowrap tabular-nums text-luce">{euro(Math.abs(buy.left))}</p>
        </div>
        <p aria-live="polite" className="max-w-[40ch] text-pretty xl:pb-1.5">{verdict(buy, result.letWeeks)}</p>
      </div>
      <RentChart result={result} buy={buy} />
      <table className="w-full text-left max-[24rem]:text-sm">
        <thead className="text-sm">
          <tr className="border-b border-granito/25 *:pb-2 *:font-normal">
            <th scope="col"><span className="sr-only">Voce</span></th>
            <th scope="col" className={`text-right ${shade(result.cash)}`}>Senza mutuo</th>
            <th scope="col" className={`text-right ${shade(result.loan)}`}>Con mutuo</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(({ label, show }) => (
            <tr key={label} className="border-b border-granito/25 *:py-2 basso:*:py-1">
              <th scope="row" className="pr-3 font-normal text-granito/80">{label}</th>
              <td className={`pl-3 max-[24rem]:pl-2 text-right tabular-nums ${shade(result.cash)}`}>{show(result.cash)}</td>
              <td className={`pl-3 max-[24rem]:pl-2 text-right tabular-nums ${shade(result.loan)}`}>{show(result.loan)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <a href="#modulo" onClick={send} className="btn btn-luce mt-auto w-full text-center sm:w-fit">Chiedi il dossier con questi numeri</a>
    </div>
  )
}
