import Image from "next/image"

import { PanoramaButton } from "@/components/masterplan/PanoramaButton"
import { SlopeDrawing } from "@/components/sections/SlopeDrawing"
import { residences } from "@/lib/residences"

const areas = residences.map(({ inside }) => inside)
const facts = [
  { term: "Le case", text: "Due tipologie, D ed E, su due piani." },
  { term: "Gli interni", text: `Da ${Math.min(...areas)} a ${Math.max(...areas)} m², con due camere e la zona giorno al piano terra.` },
  { term: "Gli esterni", text: "Portici, logge e terrazze rivolti al mare." },
]

export function ProjectSection() {
  return (
    <section id="manifesto" tabIndex={-1} aria-labelledby="titolo-progetto" className="scroll-mt-18 bg-granito text-mare outline-none">
      <div id="progetto" className="scroll-mt-18">
        {/* The view from the loggia, with the title in its sky. */}
        <div className="relative isolate h-[min(78svh,44rem)] min-h-[32rem] overflow-hidden lg:h-[calc(100svh-4.5rem)] lg:max-h-[58rem]">
          <Image src="/seccheto/visita/loggia-verticale.jpg" alt="Il mare al tramonto visto dalla loggia, oltre gli alberi e le coperture in coppi" fill sizes="100vw" className="-z-10 object-cover object-top sm:hidden" />
          <Image src="/seccheto/visita/loggia.jpg" alt="Il mare al tramonto visto dalla loggia, oltre gli alberi e le coperture in coppi" fill sizes="100vw" className="-z-10 hidden object-cover object-[50%_30%] sm:block" />
          <div className="container-premium flex h-full flex-col items-start justify-between pt-10 pb-8 lg:pt-16 lg:pb-12">
            <h2 id="titolo-progetto" className="titolo-scena max-w-[12ch]">Nove residenze rivolte al mare</h2>
            <PanoramaButton home="D" stop={8} label="la vista dalla loggia" />
          </div>
        </div>
        <div className="relative isolate overflow-hidden">
          <SlopeDrawing className="absolute inset-0 -z-10 h-full w-full opacity-40 [mask-image:linear-gradient(to_bottom,black_30%,transparent_92%)]" />
          <div className="container-premium grid gap-10 py-16 lg:grid-cols-12 lg:gap-8 lg:py-24">
            <p className="font-heading text-[clamp(1.5rem,2.3vw,2.125rem)] leading-[1.3] text-pretty lg:col-span-6">
              A Seccheto, sulla costa sud-occidentale dell’Elba, le ville seguono le quote del terreno. I basamenti sono in pietra, i muri in
              intonaco, i tetti in coppi.
            </p>
            <div className="lg:col-span-5 lg:col-start-8">
              <dl className="divide-y divide-pietra/30 border-y border-pietra/30">
                {facts.map(({ term, text }) => (
                  <div key={term} className="grid gap-1 py-4 sm:grid-cols-[8.5rem_1fr] sm:gap-4">
                    <dt className="font-heading text-xl">{term}</dt>
                    <dd className="text-pietra">{text}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-4 text-sm text-pietra">Superfici, ambienti e curve di livello vengono dal modello dello studio e restano indicativi.</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
