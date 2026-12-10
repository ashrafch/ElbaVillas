import { ArrowUpRight } from "lucide-react"

export function AvailabilitySection() {
  return (
    <section id="disponibilita" aria-labelledby="titolo-disponibilita" className="scroll-mt-24">
      <p className="text-xs uppercase tracking-[0.2em] text-[#42604f]">Disponibilità</p>
      <h2 id="titolo-disponibilita" className="mt-3 text-balance font-heading text-[clamp(2.6rem,4.4vw,4.7rem)] font-medium leading-[0.94] tracking-[-0.04em]">
        Una collezione limitata
      </h2>
      <p className="mt-4 max-w-[39ch] text-sm leading-6 text-[#172522]/75">
        Richiedi la disponibilità aggiornata delle residenze, le planimetrie e un appuntamento per approfondire il progetto.
      </p>
      <a href="#contatti" className="mt-5 inline-flex min-h-11 items-center gap-3 border-b border-[#172522]/35 text-sm hover:border-[#172522]">
        Richiedi disponibilità <ArrowUpRight aria-hidden="true" className="size-4" />
      </a>
    </section>
  )
}
