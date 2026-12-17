import { Chapter } from "@/components/sections/Chapter"
import { InvestmentSimulatorModal } from "@/components/sections/InvestmentSimulatorModal"

export function InvestmentSection() {
  return (
    <section id="investimento" aria-labelledby="titolo-investimento" className="scroll-mt-24 bg-[#efe7d8] py-14 text-[#172522] sm:py-20">
      <div className="container-premium grid items-end gap-5 sm:grid-cols-[1fr_auto]">
        <div>
          <Chapter id="investimento" />
          <h2 id="titolo-investimento" className="mt-5 text-balance font-heading text-[clamp(2.6rem,4.4vw,4.7rem)] font-medium leading-[0.94] tracking-[-0.04em]">
            Acquisto e locazione
          </h2>
          <p className="mt-4 max-w-[39ch] text-sm leading-6 text-[#172522]/75">
            Confronta acquisto diretto e mutuo variando il prezzo ipotizzato, le notti di locazione e la tariffa.
          </p>
        </div>
        <div><InvestmentSimulatorModal /></div>
      </div>
    </section>
  )
}
