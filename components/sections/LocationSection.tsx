import Link from "next/link"

import { PlacesScale } from "@/components/sections/PlacesScale"

export function LocationSection() {
  return (
    <section id="location" aria-labelledby="titolo-seccheto" className="scroll-mt-18 bg-mare text-granito">
      <PlacesScale>
        <h2 id="titolo-seccheto" className="titolo-scena">Seccheto, <br />il paese <br className="sm:hidden" />del granito</h2>
      </PlacesScale>
      <div className="container-premium grid gap-8 py-16 lg:grid-cols-12 lg:py-24">
        <p className="font-heading text-[clamp(1.5rem,2.3vw,2.125rem)] leading-[1.3] text-pretty lg:col-span-7">
          I Romani cavavano qui il granito per le loro colonne. Alcune sono rimaste tra i cespugli, sbozzate e mai partite. La stessa pietra
          chiara scende fino agli scogli della spiaggia.
        </p>
        <div className="lg:col-span-4 lg:col-start-9">
          <p className="testo text-granito/85">I traghetti arrivano a Portoferraio. L’aeroporto dell’isola è alle porte di Marina di Campo.</p>
          <Link href="/tour" className="btn btn-linea mt-6 w-fit">Guarda i dintorni</Link>
        </div>
      </div>
    </section>
  )
}
