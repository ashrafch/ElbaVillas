"use client"

import { ArrowUpRight } from "lucide-react"

import { ContourLines } from "@/components/motion/ContourLines"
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
    <section id="disponibilita" aria-labelledby="titolo-disponibilita" className="relative isolate scroll-mt-18 overflow-hidden bg-macchia py-18 text-calce sm:py-24 lg:py-32">
      <ContourLines className="-z-10 text-oro opacity-[0.07]" lines={16} />
      <div className="container-premium grid gap-8 lg:grid-cols-[0.72fr_1.28fr] lg:gap-14">
        <div>
          <Chapter id="disponibilita" tone="dark" />
          <h2 id="titolo-disponibilita" className="mt-5 max-w-[11ch] text-balance font-heading text-[clamp(3rem,5.3vw,5.85rem)] font-medium leading-[0.92] tracking-[-0.045em]">
            Una collezione limitata
          </h2>
          <p className="mt-5 max-w-[31ch] text-sm leading-6 text-calce/76">
            Hai già una preferita? Richiedi ora la disponibilità e le planimetrie della residenza.
          </p>
          <a href="#contatti" className="mt-7 inline-flex min-h-12 items-center gap-3 rounded-full bg-coppo px-5 text-sm text-calce transition hover:bg-coppo-scuro">
            Richiedi disponibilità <ArrowUpRight aria-hidden="true" className="size-4" />
          </a>
        </div>
        <div>
          <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 xl:gap-3">
            {villas.map(({ id, name, confirmedStatus }) => {
              const card = (
                <>
                  <span className="font-heading text-[1.43rem] font-semibold leading-none xl:text-[1.65rem]">{name}</span>
                  <span className="mt-2 flex items-center justify-between gap-2 text-xs text-calce/70">
                    {confirmedStatus ? statusLabel[confirmedStatus] : "Su richiesta"}
                    {confirmedStatus !== "sold" && <ArrowUpRight className="size-4 shrink-0 text-oro" aria-hidden="true" />}
                  </span>
                </>
              )
              const tile = "block h-full min-h-[76px] border border-calce/20 px-3 py-3.5 xl:px-4"
              return (
                <li key={id}>
                  {confirmedStatus === "sold" ? (
                    <div className={tile}>{card}</div>
                  ) : (
                    <a href="#contatti"
                      aria-label={`Chiedi informazioni per ${name}`}
                      className={`${tile} transition hover:border-oro hover:bg-white/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-oro`}
                      onClick={() => window.dispatchEvent(new CustomEvent(villaInquiryEvent, { detail: id }))}
                    >
                      {card}
                    </a>
                  )}
                </li>
              )
            })}
          </ul>
          <p className="mt-4 text-xs text-calce/68">Denominazioni di progetto · Disponibilità aggiornata su richiesta.</p>
        </div>
      </div>
    </section>
  )
}
