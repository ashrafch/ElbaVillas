import Image from "next/image"
import { ArrowUpRight } from "lucide-react"

import { FadeIn } from "@/components/motion/FadeIn"
import { Chapter } from "@/components/sections/Chapter"
import { ExplorePlansLink } from "@/components/sections/ExplorePlansLink"
import { residences } from "@/lib/residences"
import { cn } from "@/lib/utils"

export function VillasOverviewSection() {
  return (
    <section id="ville" aria-labelledby="titolo-ville" className="scroll-mt-18 bg-calce py-18 text-macchia sm:py-24 lg:py-32">
      <div className="container-premium">
        <FadeIn className="grid gap-6 lg:grid-cols-[1fr_auto] lg:items-end">
          <div>
            <Chapter id="ville" />
            <h2 id="titolo-ville" className="mt-6 font-heading text-[clamp(3.2rem,6.4vw,6.8rem)] font-medium leading-[0.9] tracking-[-0.045em]">
              Due modi <em className="font-normal text-coppo-scuro">di abitare</em>
            </h2>
          </div>
          <p className="max-w-[34ch] text-sm leading-6 text-macchia/72 lg:pb-3">
            Le stesse pietre e lo stesso affaccio, due distribuzioni diverse. Scegli una tipologia e riaprila nelle piante, piano per piano.
          </p>
        </FadeIn>
        {/* Two arches, like the openings of a portico; the second steps down the slope. */}
        <div className="mt-14 grid gap-16 md:grid-cols-2 md:gap-10 lg:mt-20 lg:gap-24">
          {residences.map((r, i) => (
            <FadeIn key={r.home} delay={i * 0.12} className={cn(i === 1 && "md:mt-28")}>
              <article className="group">
                <div className="relative aspect-[4/5] overflow-hidden rounded-t-full bg-macchia-2">
                  <Image src={r.facade} alt={r.alt} fill
                    className="object-cover motion-safe:transition-transform motion-safe:duration-[1.4s] motion-safe:ease-out motion-safe:group-hover:scale-[1.05]"
                    sizes="(min-width: 1280px) 520px, (min-width: 768px) 46vw, 100vw" />
                  <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-notte/70 to-transparent" />
                  <span className="absolute bottom-5 left-6 font-heading text-[clamp(3rem,5vw,4.6rem)] font-medium italic leading-none text-calce">
                    {r.name}
                  </span>
                </div>
                <h3 className="mt-7 font-heading text-3xl font-semibold leading-none sm:text-[2.5rem]">{r.title}</h3>
                <p className="mt-3 max-w-[46ch] text-sm leading-6 text-macchia/75">{r.description}</p>
                <dl className="mt-6 grid grid-cols-4 border-y border-granito">
                  {r.specs.map(({ label, value }) => (
                    <div key={label} className="flex flex-col-reverse border-r border-granito py-3.5 pl-3 first:pl-0 last:border-r-0">
                      <dt className="mt-1 text-[0.68rem] uppercase tracking-[0.16em] text-macchia/60">{label}</dt>
                      <dd className="font-heading text-2xl font-semibold leading-none sm:text-[1.75rem]">{value}</dd>
                    </div>
                  ))}
                </dl>
                <ExplorePlansLink home={r.home}
                  className="mt-6 inline-flex min-h-12 items-center gap-3 rounded-full border border-macchia/25 px-5 text-sm transition hover:border-coppo hover:bg-coppo hover:text-calce">
                  Esplora le piante del tipo {r.home} <ArrowUpRight aria-hidden="true" className="size-4" />
                </ExplorePlansLink>
              </article>
            </FadeIn>
          ))}
        </div>
        <p className="mt-10 text-xs text-macchia/58">Superfici interne e destinazioni indicative, ricavate dal modello dello studio.</p>
      </div>
    </section>
  )
}
