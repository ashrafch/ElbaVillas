import { FadeIn } from "@/components/motion/FadeIn"
import { Chapter } from "@/components/sections/Chapter"
import { ResidenceCard } from "@/components/sections/ResidenceCard"
import { residences } from "@/lib/residences"

export function VillasOverviewSection() {
  return (
    <section id="ville" aria-labelledby="titolo-ville" className="scroll-mt-18 bg-calce py-18 text-macchia sm:py-24 lg:py-28">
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
        {/* Two framed cards side by side, sized to fit a laptop screen with their specs. */}
        <div className="mt-12 grid gap-16 md:grid-cols-2 md:gap-10 lg:mt-16 lg:gap-16">
          {residences.map((r, i) => (
            <FadeIn key={r.home} delay={i * 0.12}>
              <ResidenceCard r={r} />
            </FadeIn>
          ))}
        </div>
        <p className="mt-10 text-xs text-macchia/58">Superfici interne e destinazioni indicative, ricavate dal modello dello studio.</p>
      </div>
    </section>
  )
}
