import Image from "next/image"

import { FadeIn } from "@/components/motion/FadeIn"
import { Chapter, NextChapter } from "@/components/sections/Chapter"
import { residences } from "@/lib/residences"
import { villas } from "@/lib/villas"

const areas = residences.map(r => Number.parseInt(r.specs[0].value))
const figures = [
  { value: "2", label: "Tipologie, D ed E" },
  { value: String(villas.length), label: "Residenze sul pendio" },
  { value: `${Math.min(...areas)}–${Math.max(...areas)}`, label: "m² interni, su due piani" },
  { value: "360°", label: "Stanze da esplorare" },
]

export function ManifestoSection() {
  return (
    <section id="manifesto" tabIndex={-1} aria-labelledby="titolo-progetto" className="scroll-mt-18 bg-[#172522] text-[#f7f1e7]">
      <div id="progetto" className="container-premium scroll-mt-18 py-16 sm:py-22 lg:py-28">
        <div className="grid items-end gap-9 sm:gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          <FadeIn>
            <Chapter id="progetto" tone="dark" />
            <h2 id="titolo-progetto" className="mt-5 max-w-[10ch] font-heading text-[clamp(3.35rem,6.3vw,6.6rem)] font-medium leading-[0.9] tracking-[-0.045em]">
              Abitare il pendio
            </h2>
            <p className="mt-6 max-w-[34ch] text-base leading-7 text-[#f7f1e7]/74 sm:text-lg sm:leading-8">
              A Seccheto, sulla costa sud-occidentale dell’Elba, le ville seguono le quote del terreno. Basamenti in pietra, portici e logge
              disegnano il passaggio tra la casa, la macchia e il mare.
            </p>
          </FadeIn>
          <FadeIn delay={0.1}>
            <figure>
              <div className="relative aspect-[4/3] overflow-hidden bg-[#2c3b32] sm:aspect-[16/10]">
                <Image src="/seccheto/visita/aerea.jpg" alt="Vista aerea delle ville sul pendio di Seccheto, tra la macchia mediterranea"
                  fill className="object-cover motion-safe:transition-transform motion-safe:duration-[1.6s] motion-safe:hover:scale-[1.03]"
                  sizes="(min-width: 1280px) 680px, (min-width: 1024px) 58vw, 100vw" />
              </div>
              <figcaption className="mt-3 text-xs text-[#f7f1e7]/62">Visualizzazione di progetto · Le ville sul pendio</figcaption>
            </figure>
          </FadeIn>
        </div>
        <dl className="mt-14 grid grid-cols-2 border-t border-[#f7f1e7]/14 sm:mt-18 lg:grid-cols-4">
          {figures.map(({ value, label }) => (
            <div key={label} className="flex flex-col-reverse border-b border-[#f7f1e7]/14 py-6 pr-4 lg:border-b-0 lg:border-r lg:px-6 lg:first:pl-0 lg:last:border-r-0">
              <dt className="mt-2 text-xs uppercase tracking-[0.18em] text-[#f7f1e7]/62">{label}</dt>
              <dd className="font-heading text-[clamp(2.6rem,4.4vw,4.2rem)] font-medium leading-none text-[#e2c8a9]">{value}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-4 text-xs text-[#f7f1e7]/55">Superfici indicative, ricavate dal modello dello studio.</p>
        <NextChapter from="progetto" tone="dark" />
      </div>
    </section>
  )
}
