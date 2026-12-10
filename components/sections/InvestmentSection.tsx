import { InvestmentSimulatorModal } from "@/components/sections/InvestmentSimulatorModal"

export function InvestmentSection() {
  return (
    <section id="investimento" aria-labelledby="titolo-investimento" className="scroll-mt-24 border-t border-[#172522]/20 pt-8 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-12">
      <p className="text-xs uppercase tracking-[0.2em] text-[#42604f]">Investimento</p>
      <h2 id="titolo-investimento" className="mt-3 text-balance font-heading text-[clamp(2.6rem,4.4vw,4.7rem)] font-medium leading-[0.94] tracking-[-0.04em]">
        Acquisto e locazione
      </h2>
      <p className="mt-4 max-w-[39ch] text-sm leading-6 text-[#172522]/75">
        Confronta acquisto diretto e mutuo variando il prezzo ipotizzato, le notti di locazione e la tariffa.
      </p>
      <div className="mt-5">
        <InvestmentSimulatorModal />
      </div>
    </section>
  )
}
