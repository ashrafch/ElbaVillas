import Image from "next/image"

import { VillaLines } from "@/components/sections/VillaLines"

/** The slope from above dissolves into its own contour lines, and every line carries a villa. */
export function AvailabilitySection() {
  return (
    <section id="disponibilita" aria-labelledby="titolo-disponibilita" className="scroll-mt-18 overflow-hidden bg-mare pb-16 text-granito lg:pb-24">
      <div className="relative isolate flex h-[60svh] min-h-[27rem] items-end lg:h-[58svh]">
        <div className="absolute inset-0 -z-10 [mask-image:linear-gradient(to_bottom,transparent,black_14%,black_45%,transparent_100%)]">
          <Image src="/seccheto/visita/aerea-verticale.jpg" alt="Le ville viste dall’alto, in fila sul pendio tra la macchia mediterranea" fill sizes="100vw" className="object-cover sm:hidden" />
          <Image src="/seccheto/visita/aerea.jpg" alt="Le ville viste dall’alto, in fila sul pendio tra la macchia mediterranea" fill sizes="100vw" className="hidden object-cover sm:block" />
        </div>
        <div className="container-premium grid items-end gap-6 lg:grid-cols-12 lg:gap-8">
          <h2 id="titolo-disponibilita" className="titolo-scena max-w-[11ch] lg:col-span-7">Scegli la tua villa</h2>
          <p className="testo max-w-[46ch] lg:col-span-4 lg:col-start-9">
            Nove residenze sullo stesso pendio. Ogni nome porta al modulo: chiedi disponibilità, prezzo e tempi di consegna.
          </p>
        </div>
      </div>
      <div className="container-premium mt-8 lg:mt-12">
        <VillaLines />
        <p className="mt-10 max-w-[70ch] text-sm text-granito/70">Le linee seguono le quote del pendio nel modello dello studio. I nomi sono provvisori e il loro posto sul disegno non indica quello delle ville.</p>
      </div>
    </section>
  )
}
