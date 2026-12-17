import Image from "next/image"
import { ArrowUpRight } from "lucide-react"

import { FadeIn } from "@/components/motion/FadeIn"
import { Chapter, NextChapter } from "@/components/sections/Chapter"
import { ExplorePlansLink } from "@/components/sections/ExplorePlansLink"
import { residences } from "@/lib/residences"

export function VillasOverviewSection() {
  return (
    <section id="ville" aria-labelledby="titolo-ville" className="scroll-mt-18 bg-[#f7f1e7] py-16 text-[#172522] sm:py-22 lg:py-28">
      <div className="container-premium">
        <FadeIn className="mb-10 grid gap-5 lg:mb-14 lg:grid-cols-[1fr_auto] lg:items-end">
          <div>
            <Chapter id="ville" />
            <h2 id="titolo-ville" className="mt-5 font-heading text-[clamp(3.2rem,5.8vw,6rem)] font-medium leading-[0.93] tracking-[-0.045em]">
              Due modi di abitare
            </h2>
          </div>
          <p className="max-w-[36ch] text-sm leading-6 text-[#172522]/72 lg:text-right">
            Le stesse pietre e lo stesso affaccio, due distribuzioni diverse. Scegli una tipologia e riaprila nelle piante, piano per piano.
          </p>
        </FadeIn>
        <div className="grid gap-14 md:grid-cols-2 md:gap-6 lg:gap-10">
          {residences.map((r, i) => (
            <FadeIn key={r.home} delay={i * 0.12}>
              <article className="group">
                <div className="relative aspect-[4/3] overflow-hidden bg-[#1d2a26] sm:aspect-[16/11]">
                  <Image src={r.facade} alt={r.alt} fill
                    className="object-cover motion-safe:transition-transform motion-safe:duration-[1.4s] motion-safe:ease-out motion-safe:group-hover:scale-[1.04]"
                    sizes="(min-width: 1280px) 560px, (min-width: 768px) 48vw, 100vw" />
                  <span className="absolute left-4 top-4 bg-[#172522]/80 px-3 py-1.5 font-heading text-xl leading-none text-[#f7f1e7] backdrop-blur-sm">
                    {r.name}
                  </span>
                </div>
                <h3 className="mt-6 font-heading text-3xl font-semibold leading-none sm:text-[2.6rem]">{r.title}</h3>
                <p className="mt-3 max-w-[46ch] text-sm leading-6 text-[#172522]/75">{r.description}</p>
                <dl className="mt-6 grid grid-cols-4 border-y border-[#172522]/16">
                  {r.specs.map(({ label, value }) => (
                    <div key={label} className="flex flex-col-reverse border-r border-[#172522]/12 py-3.5 pl-3 first:pl-0 last:border-r-0">
                      <dt className="mt-1 text-[0.68rem] uppercase tracking-[0.16em] text-[#172522]/60">{label}</dt>
                      <dd className="font-heading text-2xl font-semibold leading-none sm:text-[1.75rem]">{value}</dd>
                    </div>
                  ))}
                </dl>
                <ExplorePlansLink home={r.home}
                  className="mt-5 inline-flex min-h-11 items-center gap-3 border-b border-[#172522]/35 text-sm transition hover:border-[#172522]">
                  Esplora le piante del tipo {r.home} <ArrowUpRight aria-hidden="true" className="size-4" />
                </ExplorePlansLink>
              </article>
            </FadeIn>
          ))}
        </div>
        <p className="mt-8 text-xs text-[#172522]/58">Superfici interne e destinazioni indicative, ricavate dal modello dello studio.</p>
        <NextChapter from="ville" />
      </div>
    </section>
  )
}
