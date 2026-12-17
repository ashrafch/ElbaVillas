import Image from "next/image"
import Link from "next/link"
import { ArrowUpRight } from "lucide-react"

import { FadeIn } from "@/components/motion/FadeIn"
import { Chapter } from "@/components/sections/Chapter"
import { projectMedia } from "@/lib/project-media"

const facts = ["Cavoli e Fetovaia a pochi minuti", "Spiagge e scogli di granito", "Il Monte Capanne alle spalle"]

// The sea chapter: the coast runs edge to edge and the name rises out of it.
export function LocationSection() {
  return (
    <section id="location" aria-labelledby="titolo-seccheto" className="scroll-mt-18 overflow-hidden bg-mare text-calce">
      <figure className="relative h-[62svh] min-h-[360px] lg:h-[78svh]">
        <Image src={projectMedia.coast.src} alt={projectMedia.coast.alt} fill className="object-cover object-[58%_center]" sizes="100vw" />
        <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-b from-mare/35 via-transparent via-35% to-mare" />
        <figcaption className="container-premium absolute inset-x-0 top-24 text-right text-xs text-calce/75">
          Ripresa del territorio · Costa elbana
        </figcaption>
      </figure>
      <div className="container-premium relative -mt-24 grid gap-10 pb-18 sm:-mt-32 sm:pb-24 lg:-mt-44 lg:grid-cols-[1.15fr_0.85fr] lg:items-end lg:gap-16 lg:pb-32">
        <FadeIn>
          <Chapter id="location" tone="dark" />
          <h2 id="titolo-seccheto" className="mt-4 font-heading text-[clamp(4.6rem,13vw,12.5rem)] font-medium leading-[0.82] tracking-[-0.055em]">
            Seccheto
          </h2>
          <p className="mt-5 text-xs uppercase tracking-[0.3em] text-oro">42°44′ N · 10°10′ E · Isola d’Elba</p>
        </FadeIn>
        <FadeIn delay={0.1}>
          <p className="max-w-[36ch] text-base leading-7 text-calce/80">
            Sulla costa sud-occidentale dell’Elba, la macchia mediterranea scende verso il mare. Un piccolo borgo sul golfo, l’acqua chiara
            e il granito della montagna.
          </p>
          <ul className="mt-6 border-t border-calce/18 text-sm text-calce/80">
            {facts.map(f => <li key={f} className="border-b border-calce/18 py-3">{f}</li>)}
          </ul>
          <Link href="/tour" className="mt-7 inline-flex min-h-12 items-center gap-3 rounded-full border border-calce/35 px-5 text-sm transition hover:border-oro hover:bg-oro hover:text-mare">
            Esplora i dintorni <ArrowUpRight className="size-4" aria-hidden="true" />
          </Link>
        </FadeIn>
      </div>
    </section>
  )
}
