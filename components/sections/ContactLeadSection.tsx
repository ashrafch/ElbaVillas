import { LeadForm } from "@/components/forms/LeadForm"
import { WhatsAppButton } from "@/components/layout/WhatsAppButton"

const steps = [
  { title: "Ci scrivi", text: "Bastano nome ed email." },
  { title: "Ricevi il dossier", text: "Planimetrie, superfici, disponibilità e prezzi aggiornati." },
  { title: "Vieni a Seccheto", text: "Se il progetto ti convince, fissiamo una visita." },
]

export function ContactLeadSection() {
  return (
    <section id="contatti" aria-labelledby="titolo-contatti" className="scroll-mt-18 bg-mare py-20 text-granito lg:py-32">
      <div className="container-premium grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] lg:gap-20">
        <div>
          <h2 id="titolo-contatti" className="titolo">Richiedi il dossier</h2>
          <ol className="mt-8 space-y-6 lg:mt-12">
            {steps.map(({ title, text }, i) => (
              <li key={title} className="flex gap-5">
                <span aria-hidden="true" className="w-6 shrink-0 text-[1.75rem] leading-none font-light text-luce">{i + 1}</span>
                <div>
                  <h3 className="titolo-2">{title}</h3>
                  <p className="mt-1 text-granito/80">{text}</p>
                </div>
              </li>
            ))}
          </ol>
          <WhatsAppButton className="btn btn-linea mt-10" />
        </div>
        <LeadForm />
      </div>
    </section>
  )
}
