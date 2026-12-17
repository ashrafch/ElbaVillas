"use client"

import { ArrowUpRight } from "lucide-react"

import { Chapter } from "@/components/sections/Chapter"
import { villaInquiryEvent, villas } from "@/lib/villas"
import type { VillaStatus } from "@/types/villa"

const statusLabel: Record<VillaStatus, string> = {
  available: "Disponibile",
  reserved: "Riservata",
  "coming-soon": "In arrivo",
  sold: "Venduta",
}

export function AvailabilitySection() {
  return (
    <section id="disponibilita" aria-labelledby="titolo-disponibilita" className="scroll-mt-18 bg-[#172522] py-16 text-[#f7f1e7] sm:py-22 lg:py-28">
      <div className="container-premium grid gap-8 lg:grid-cols-[0.72fr_1.28fr] lg:gap-14">
        <div>
          <Chapter id="disponibilita" tone="dark" />
          <h2 id="titolo-disponibilita" className="mt-5 max-w-[11ch] text-balance font-heading text-[clamp(3rem,5.3vw,5.85rem)] font-medium leading-[0.92] tracking-[-0.045em]">
            Una collezione limitata
          </h2>
          <p className="mt-5 max-w-[31ch] text-sm leading-6 text-[#f7f1e7]/76">
            Hai già una preferita? Richiedi ora la disponibilità e le planimetrie della residenza.
          </p>
          <a href="#contatti" className="mt-5 inline-flex min-h-11 items-center gap-3 border-b border-[#e2c8a9]/50 text-sm hover:border-[#f7f1e7]">
            Richiedi disponibilità <ArrowUpRight aria-hidden="true" className="size-4" />
          </a>
        </div>
        <div>
          <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 xl:gap-3">
            {villas.map(({ id, name, confirmedStatus }) => {
              const card = (
                <>
                  <span className="font-heading text-[1.43rem] font-semibold leading-none xl:text-[1.65rem]">{name}</span>
                  <span className="mt-2 flex items-center justify-between gap-2 text-xs text-[#f7f1e7]/70">
                    {confirmedStatus ? statusLabel[confirmedStatus] : "Su richiesta"}
                    {confirmedStatus !== "sold" && <ArrowUpRight className="size-4 shrink-0 text-[#e2c8a9]" aria-hidden="true" />}
                  </span>
                </>
              )
              const tile = "block h-full min-h-[76px] border border-[#f7f1e7]/20 px-3 py-3.5 xl:px-4"
              return (
                <li key={id}>
                  {confirmedStatus === "sold" ? (
                    <div className={tile}>{card}</div>
                  ) : (
                    <a href="#contatti"
                      aria-label={`Chiedi informazioni per ${name}`}
                      className={`${tile} transition hover:border-[#e2c8a9] hover:bg-white/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e2c8a9]`}
                      onClick={() => window.dispatchEvent(new CustomEvent(villaInquiryEvent, { detail: id }))}
                    >
                      {card}
                    </a>
                  )}
                </li>
              )
            })}
          </ul>
          <p className="mt-4 text-xs text-[#f7f1e7]/68">Denominazioni di progetto · Disponibilità aggiornata su richiesta.</p>
        </div>
      </div>
    </section>
  )
}
