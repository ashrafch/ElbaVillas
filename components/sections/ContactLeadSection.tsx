import { LeadForm } from "@/components/forms/LeadForm"
import { WhatsAppButton } from "@/components/layout/WhatsAppButton"

export function ContactLeadSection() {
  return (
    <section id="contatti" aria-labelledby="titolo-contatti" className="scroll-mt-18 bg-[#f7f1e7] py-16 text-[#172522] sm:py-22 lg:py-26">
      <div className="container-premium grid gap-8 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
        <div>
          <p className="text-xs uppercase tracking-[0.24em] text-[#42604f]">Contatti</p>
          <h2 id="titolo-contatti" className="mt-4 max-w-[12ch] font-heading text-[clamp(3.2rem,5.8vw,6rem)] font-medium leading-[0.93] tracking-[-0.045em]">
            Parliamo del progetto
          </h2>
          <p className="mt-5 max-w-[30ch] leading-7 text-[#172522]/74">Chiedi il dossier o concorda una visita a Seccheto.</p>
          <div className="mt-5">
            <WhatsAppButton />
          </div>
        </div>
        <div className="border-t border-[#172522]/18 pt-7 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-12">
          <LeadForm />
        </div>
      </div>
    </section>
  )
}
