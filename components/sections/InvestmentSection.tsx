import { Simulator } from "@/components/simulator/Simulator"

export function InvestmentSection() {
  return (
    <section id="investimento" aria-labelledby="titolo-investimento" className="scroll-mt-18 bg-granito py-16 text-mare lg:scroll-mt-2 lg:pt-24 basso:pt-20 lg:pb-24">
      <div className="container-premium">
        <div className="mb-7 grid basso:mb-4 items-end gap-4 lg:grid-cols-12 lg:gap-8">
          <h2 id="titolo-investimento" className="titolo lg:col-span-7 lg:text-[clamp(2.5rem,4.2vw,3.75rem)]">Calcola il tuo investimento</h2>
          <p className="max-w-[52ch] text-pretty text-pietra lg:col-span-5">
            Scegli quando affittare la casa e quando tenerla per te. Il conto mostra il capitale per l’acquisto e quante spese dell’anno coprono gli affitti.
          </p>
        </div>
        <Simulator />
      </div>
    </section>
  )
}
