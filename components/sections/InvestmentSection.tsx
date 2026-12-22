import { Simulator } from "@/components/simulator/Simulator"

export function InvestmentSection() {
  return (
    <section id="investimento" aria-labelledby="titolo-investimento" className="scroll-mt-18 bg-granito-2 py-20 text-mare lg:py-32">
      <div className="container-premium">
        <h2 id="titolo-investimento" className="titolo">Se la affitti quando non ci sei</h2>
        <p className="testo mt-5 mb-10 max-w-[60ch] text-pietra lg:mb-14">
          Sposta i cursori e guarda che cosa resta a fine anno. Prezzi, tariffe e costi sono ipotesi: servono a ragionare, non sono un’offerta
          né una previsione di rendimento.
        </p>
        <Simulator />
      </div>
    </section>
  )
}
