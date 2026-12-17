import { LeadForm } from "@/components/forms/LeadForm"
import { WhatsAppButton } from "@/components/layout/WhatsAppButton"
import { Chapter } from "@/components/sections/Chapter"

const dossier = ["Piante e superfici della residenza", "Disponibilità aggiornata", "Visita in loco a Seccheto"]

export function ContactLeadSection() {
  return (
    <section id="contatti" aria-labelledby="titolo-contatti" className="scroll-mt-18 bg-calce py-16 text-macchia sm:py-22 lg:py-26">
      <div className="container-premium grid gap-8 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
        <div>
          <Chapter id="contatti" />
          <h2 id="titolo-contatti" className="mt-5 max-w-[12ch] font-heading text-[clamp(3.2rem,5.8vw,6rem)] font-medium leading-[0.93] tracking-[-0.045em]">
            Parliamo <em className="font-normal text-coppo-scuro">del progetto</em>
          </h2>
          <p className="mt-5 max-w-[32ch] leading-7 text-macchia/74">Chiedi il dossier o concorda una visita a Seccheto.</p>
          <ul className="mt-6 max-w-[34ch] border-t border-macchia/16 text-sm text-macchia/78">
            {dossier.map(item => (
              <li key={item} className="flex items-baseline gap-3 border-b border-macchia/16 py-3">
                <span aria-hidden="true" className="size-1.5 shrink-0 translate-y-[-1px] rounded-full bg-coppo-scuro" />{item}
              </li>
            ))}
          </ul>
          <div className="mt-5">
            <WhatsAppButton />
          </div>
        </div>
        <div className="border-t border-macchia/18 pt-7 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-12">
          <LeadForm />
        </div>
      </div>
    </section>
  )
}
