import Image from "next/image"
import Link from "next/link"
import { ArrowUpRight } from "lucide-react"

import { FadeIn } from "@/components/motion/FadeIn"
import { Chapter, NextChapter } from "@/components/sections/Chapter"
import { projectMedia } from "@/lib/project-media"

export function LocationSection() {
  return (
    <section id="location" aria-labelledby="titolo-seccheto" className="scroll-mt-18 bg-[#172522] text-[#f7f1e7]">
      <div className="container-premium py-16 sm:py-22 lg:py-28">
      <div className="grid gap-8 sm:gap-10 lg:grid-cols-[1.25fr_0.75fr] lg:items-center lg:gap-16">
        <FadeIn><figure>
          <div className="relative aspect-[4/3] overflow-hidden bg-[#294349] sm:aspect-[16/10]">
            <Image src={projectMedia.coast.src} alt={projectMedia.coast.alt} fill className="object-cover object-[58%_center]"
              sizes="(min-width: 1280px) 690px, (min-width: 1024px) 59vw, 100vw" />
          </div>
          <figcaption className="mt-3 text-xs text-[#f7f1e7]/62">Ripresa del territorio · Costa elbana</figcaption>
        </figure></FadeIn>
        <FadeIn delay={0.1}>
          <Chapter id="location" tone="dark" />
          <h2 id="titolo-seccheto" className="mt-5 font-heading text-[clamp(3.6rem,6.5vw,7.1rem)] font-medium leading-none tracking-[-0.045em]">
            Seccheto
          </h2>
          <p className="mt-4 max-w-[32ch] text-base leading-7 text-[#f7f1e7]/74">
            Sulla costa sud-occidentale dell’Elba, tra Cavoli e Fetovaia, la macchia mediterranea scende verso il mare. Un borgo di pescatori, le spiagge di granito e il Monte Capanne alle spalle.
          </p>
          <Link href="/tour" className="mt-6 inline-flex min-h-11 items-center gap-3 border-b border-[#e2c8a9]/50 text-sm transition hover:border-[#f7f1e7]">
            Esplora i dintorni <ArrowUpRight className="size-4" aria-hidden="true" />
          </Link>
        </FadeIn>
      </div>
      <NextChapter from="location" tone="dark" />
      </div>
    </section>
  )
}
