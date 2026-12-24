import Image from "next/image"

import { LeadForm } from "@/components/forms/LeadForm"

const steps = [
  { title: "Ci scrivi", text: "Nome, email e che cosa ti interessa." },
  { title: "Ricevi il dossier", text: "Planimetrie, superfici, disponibilità e prezzi aggiornati." },
  { title: "Vieni a Seccheto", text: "Se il progetto ti convince, fissiamo una visita." },
]

/** The visit ends where it began, with the lights on: the picture runs down into the footer. */
export function ContactLeadSection() {
  return (
    <section id="contatti" aria-labelledby="titolo-contatti" className="relative isolate scroll-mt-18 bg-fondale text-granito">
      <div aria-hidden="true" className="absolute inset-x-0 top-0 -z-10 h-[70svh] [mask-image:linear-gradient(to_bottom,black_55%,transparent)] lg:h-[min(100%,62rem)]">
        <Image src="/seccheto/piante/E-facciata.webp" alt="" fill sizes="100vw" className="object-cover object-[30%_50%]" />
        <div className="absolute inset-0 bg-[linear-gradient(to_bottom,rgb(8_31_39/.72),rgb(8_31_39/.35)_38%,rgb(8_31_39/.88)_70%)]" />
      </div>
      <div className="container-premium grid gap-12 pt-20 pb-20 lg:grid-cols-12 lg:gap-8 lg:pt-28 basso:pt-10 lg:pb-28">
        <div className="flex flex-col justify-between gap-12 lg:col-span-5">
          <h2 id="titolo-contatti" className="titolo-scena max-w-[8ch]">Richiedi il dossier</h2>
          <ol className="divide-y divide-granito/30 border-y border-granito/30">
            {steps.map(({ title, text }) => (
              <li key={title} className="py-4">
                <h3 className="font-heading text-xl">{title}</h3>
                <p className="mt-0.5 text-granito/85">{text}</p>
              </li>
            ))}
          </ol>
        </div>
        <div className="lg:col-span-6 lg:col-start-7"><LeadForm /></div>
      </div>
    </section>
  )
}
