import Image from "next/image"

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
    <section id="manifesto" tabIndex={-1} aria-labelledby="titolo-progetto" className="relative isolate scroll-mt-18 overflow-hidden bg-granito text-mare outline-none">
      <div id="progetto" className="scroll-mt-18">
        <SlopeDrawing className="absolute inset-0 -z-10 h-full w-full [mask-image:linear-gradient(to_bottom,transparent_58%,black_74%)] lg:[mask-image:linear-gradient(to_right,transparent_22%,black_52%)]" />
        <div className="container-premium pt-20 pb-24 lg:pt-32 lg:pb-44">
          <h2 id="titolo-progetto" className="titolo max-w-[17ch]">Nove residenze posate sul pendio, rivolte al mare</h2>
          <div className="mt-12 grid items-end gap-10 lg:mt-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:gap-16">
            <div>
              <p className="testo">
                A Seccheto, sulla costa sud-occidentale dell’Elba, le ville seguono le quote del terreno. I basamenti sono in pietra, i muri in
                intonaco, i tetti in coppi.
              </p>
              <dl className="mt-8 space-y-5">
                {facts.map(({ term, text }) => (
                  <div key={term}>
                    <dt className="font-heading text-xl">{term}</dt>
                    <dd className="mt-0.5 text-pietra">{text}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <figure>
              <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-granito-2 sm:aspect-[16/9.2]">
                <Image src="/seccheto/visita/aerea.jpg" alt="Le ville viste dall’alto, in fila sul pendio tra la macchia mediterranea" fill className="object-cover"
                  sizes="(min-width: 1400px) 820px, (min-width: 1024px) 60vw, 100vw" />
              </div>
            </figure>
          </div>
          <p className="mt-6 max-w-[62ch] text-sm text-pietra lg:max-w-[34ch]">
            Immagine di progetto. Superfici e curve di livello sono ricavate dal modello dello studio e restano indicative.
          </p>
        </div>
      </div>
    </section>
  )
}
