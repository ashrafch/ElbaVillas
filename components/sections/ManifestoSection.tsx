import Image from "next/image"

import { ContourLines } from "@/components/motion/ContourLines"
import { FadeIn } from "@/components/motion/FadeIn"
import { Chapter } from "@/components/sections/Chapter"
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
    <section id="manifesto" tabIndex={-1} aria-labelledby="titolo-progetto" className="relative isolate scroll-mt-18 overflow-hidden bg-macchia text-calce">
      <ContourLines className="-z-10 text-oro opacity-[0.12]" lines={22} />
      <div id="progetto" className="container-premium scroll-mt-18 py-18 sm:py-24 lg:py-32">
        <FadeIn>
          <Chapter id="progetto" tone="dark" />
          <h2 id="titolo-progetto" className="mt-6 font-heading text-[clamp(3.6rem,8.6vw,9.2rem)] font-medium leading-[0.86] tracking-[-0.05em]">
            Abitare <em className="font-normal text-oro">il pendio</em>
          </h2>
        </FadeIn>
        <div className="mt-12 grid gap-12 lg:mt-16 lg:grid-cols-[0.72fr_1.28fr] lg:gap-20">
          <FadeIn delay={0.08}>
            <p className="max-w-[36ch] text-base leading-7 text-calce/76 sm:text-lg sm:leading-8">
              A Seccheto, sulla costa sud-occidentale dell’Elba, le ville seguono le quote del terreno. Basamenti in pietra, portici e logge
              disegnano il passaggio tra la casa, la macchia e il mare.
            </p>
            <dl className="mt-10 grid grid-cols-2 gap-x-6">
              {figures.map(({ value, label }) => (
                <div key={label} className="flex flex-col-reverse border-t border-oro/25 pt-4 pb-7">
                  <dt className="mt-2 text-[0.68rem] uppercase tracking-[0.18em] text-calce/60">{label}</dt>
                  <dd className="font-heading text-[clamp(2.6rem,4vw,3.8rem)] font-medium leading-none text-oro">{value}</dd>
                </div>
              ))}
            </dl>
            <p className="text-xs text-calce/50">Superfici indicative, ricavate dal modello dello studio.</p>
          </FadeIn>
          <FadeIn delay={0.16}>
            <figure className="relative lg:mt-6">
              {/* A thin frame set off the image: the plan's offset, drawn in dusk gold. */}
              <div className="relative">
              <span aria-hidden="true" className="absolute inset-0 translate-x-3 translate-y-3 border border-oro/35 sm:translate-x-5 sm:translate-y-5" />
              <div className="relative aspect-[4/3] overflow-hidden bg-macchia-2 sm:aspect-[16/11]">
                <Image src="/seccheto/visita/aerea.jpg" alt="Vista aerea delle ville sul pendio di Seccheto, tra la macchia mediterranea"
                  fill className="object-cover motion-safe:transition-transform motion-safe:duration-[1.6s] motion-safe:hover:scale-[1.03]"
                  sizes="(min-width: 1280px) 700px, (min-width: 1024px) 60vw, 100vw" />
              </div>
              </div>
              <figcaption className="mt-8 text-xs text-calce/60">Visualizzazione di progetto · Le ville sul pendio</figcaption>
            </figure>
          </FadeIn>
        </div>
      </div>
    </section>
  )
}
