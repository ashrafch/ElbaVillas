import { ExplorePlansLink } from "@/components/sections/ExplorePlansLink"
import { FloorAreas } from "@/components/sections/FloorAreas"
import { ResidenceCard } from "@/components/sections/ResidenceCard"
import { residences } from "@/lib/residences"

export function VillasOverviewSection() {
  return (
    <section id="ville" aria-labelledby="titolo-ville" className="scroll-mt-18 bg-granito py-20 text-mare lg:py-32">
      <div className="container-premium">
        <h2 id="titolo-ville" className="titolo">Due case, due modi di viverle</h2>
        <div className="mt-12 grid gap-16 md:grid-cols-2 md:gap-8 lg:mt-16 lg:gap-12">
          {residences.map((r) => (
            <article key={r.home}>
              <ResidenceCard r={r} />
              <h3 className="titolo-2 mt-6">{r.name}: {r.title.toLowerCase()}</h3>
              <p className="mt-2 max-w-[52ch] text-pietra">{r.description}</p>
              <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-1 font-medium">
                {r.specs.map(spec => <li key={spec}>{spec}</li>)}
              </ul>
              <div className="mt-6"><FloorAreas r={r} /></div>
              <ExplorePlansLink home={r.home} className="btn btn-linea mt-7">Apri le piante del tipo {r.home}</ExplorePlansLink>
            </article>
          ))}
        </div>
        <p className="mt-10 text-sm text-pietra">Superfici e destinazioni sono ricavate dal modello dello studio e restano indicative. I tratteggi sono spazi esterni.</p>
      </div>
    </section>
  )
}
