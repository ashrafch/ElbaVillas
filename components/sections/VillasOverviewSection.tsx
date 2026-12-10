import Image from "next/image"
import { ArrowDownRight, ArrowUpRight } from "lucide-react"

const residences = [
  {
    name: "Tipo D",
    title: "Dal terrazzo alla loggia",
    image: "/seccheto/facciata-d.jpg",
    alt: "Facciata del tipo D, con terrazze, pergolati e coperture in coppi",
    description: "Il soggiorno si apre sul terrazzo. Al primo piano, la camera prosegue verso la loggia, riparata dal pergolato.",
  },
  {
    name: "Tipo E",
    title: "Due piani attorno al vuoto",
    image: "/seccheto/facciata-e.jpg",
    alt: "Facciata del tipo E, con aperture su due piani e basamento in pietra",
    description: "Dal terrazzo si raggiunge la zona giorno. La scala risale accanto al vuoto a doppia altezza fino all’affaccio del primo piano.",
  },
] as const

export function VillasOverviewSection() {
  return (
    <section id="ville" aria-labelledby="titolo-ville" className="scroll-mt-18 bg-[#f7f1e7] py-16 text-[#172522] sm:py-22 lg:py-24">
      <div className="container-premium">
        <div className="mb-9 flex flex-wrap items-end justify-between gap-4 lg:mb-12">
          <h2 id="titolo-ville" className="font-heading text-[clamp(3.2rem,5.8vw,6rem)] font-medium leading-[0.93] tracking-[-0.045em]">
            Le ville di Seccheto
          </h2>
          <a href="#home" className="inline-flex min-h-11 items-center gap-3 border-b border-[#172522]/35 text-sm hover:border-[#172522]">
            Scegli una tipologia nella visita <ArrowUpRight aria-hidden="true" className="size-4" />
          </a>
        </div>
        <div className="grid gap-10 md:grid-cols-2 md:gap-6 lg:gap-9">
          {residences.map((residence) => (
            <article key={residence.name}>
              <div className="relative aspect-[4/3] overflow-hidden bg-[#c4cbbd] sm:aspect-video">
                <Image src={residence.image} alt={residence.alt} fill className="object-cover"
                  sizes="(min-width: 1280px) 570px, (min-width: 768px) 48vw, 100vw" />
              </div>
              <p className="mt-4 text-xs uppercase tracking-[0.2em] text-[#42604f]">{residence.name} · Vista del modello</p>
              <h3 className="mt-2 font-heading text-3xl font-semibold leading-none sm:text-4xl">{residence.title}</h3>
              <p className="mt-3 max-w-[46ch] text-sm leading-6 text-[#172522]/75">{residence.description}</p>
            </article>
          ))}
        </div>
        <div className="mt-8 border-t border-[#172522]/18 pt-4">
          <a href="#disponibilita" className="inline-flex min-h-11 items-center gap-3 text-sm underline decoration-[#172522]/35 underline-offset-8 hover:decoration-[#172522]">
            Verifica la disponibilità <ArrowDownRight aria-hidden="true" className="size-4" />
          </a>
        </div>
      </div>
    </section>
  )
}
