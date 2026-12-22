import Link from "next/link"

import { PlacesScale } from "@/components/sections/PlacesScale"

export function LocationSection() {
  return (
    <section id="location" aria-labelledby="titolo-seccheto" className="scroll-mt-18 bg-mare pb-20 text-granito lg:pb-28">
      <PlacesScale>
        <h2 id="titolo-seccheto" className="titolo">Seccheto, il paese del granito</h2>
        <p className="testo mt-6 max-w-[46ch] text-granito/85">
          I Romani cavavano qui il granito per le loro colonne. Alcune sono rimaste tra i cespugli, sbozzate e mai partite. La stessa pietra
          chiara scende fino agli scogli della spiaggia.
        </p>
        <p className="testo mt-4 max-w-[46ch] text-granito/85">I traghetti arrivano a Portoferraio. L’aeroporto dell’isola è alle porte di Marina di Campo.</p>
        <Link href="/tour" className="btn btn-linea mt-8 w-fit">Guarda i dintorni</Link>
      </PlacesScale>
    </section>
  )
}
