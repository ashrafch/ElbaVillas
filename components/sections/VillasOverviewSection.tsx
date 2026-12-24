import { ExplorePlansLink } from "@/components/sections/ExplorePlansLink"
import { ResidenceCard } from "@/components/sections/ResidenceCard"
import { residences } from "@/lib/residences"

export function VillasOverviewSection() {
  return (
    <section id="ville" aria-labelledby="titolo-ville" className="scroll-mt-18 bg-mare py-20 text-granito lg:py-24">
      <div className="container-premium">
        <h2 id="titolo-ville" className="titolo">Due case, due modi di viverle</h2>
        <div className="mt-10 grid gap-14 md:grid-cols-2 md:gap-6 lg:mt-14">
          {residences.map((r) => (
            <article key={r.home} className="flex flex-col">
              <ResidenceCard r={r} />
              <h3 className="titolo-2 mt-7">{r.name}: {r.title.toLowerCase()}</h3>
              <p className="mt-2 max-w-[52ch] text-granito/80">{r.description}</p>
              <ul className="mt-6 mb-7 grid grid-cols-2 border-t border-granito/25 lg:grid-cols-4">
                {r.specs.map(spec => <li key={spec} className="border-b border-granito/25 py-3">{spec}</li>)}
              </ul>
              <ExplorePlansLink home={r.home} className="btn btn-linea mt-auto w-fit">Apri le piante del tipo {r.home}</ExplorePlansLink>
            </article>
          ))}
        </div>
        <p className="mt-10 text-sm text-granito/70">Superfici dal modello dello studio. Camere e bagni sono indicativi fino alle planimetrie definitive.</p>
      </div>
    </section>
  )
}
