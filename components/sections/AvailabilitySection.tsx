"use client"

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
    <section id="disponibilita" aria-labelledby="titolo-disponibilita" className="scroll-mt-18 bg-granito py-20 text-mare lg:py-32">
      <div className="container-premium grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)] lg:gap-20">
        <div>
          <h2 id="titolo-disponibilita" className="titolo">Nove ville, scegli la tua</h2>
          <p className="testo mt-5 max-w-[42ch] text-pietra">
            Tocca un nome per chiedere disponibilità, prezzo e tempi di consegna: li confermiamo uno per uno nel dossier. Le visite a
            Seccheto sono su appuntamento.
          </p>
          <a href="#contatti" className="btn btn-luce mt-7">Richiedi il dossier</a>
        </div>
        <div>
          {/* The nine names, set large: each one opens the form with that residence chosen. */}
          <ul className="flex flex-wrap gap-x-8 gap-y-3 font-heading text-[clamp(2rem,4vw,3.5rem)] leading-[1.2] tracking-[-0.02em] lg:gap-x-12 lg:gap-y-5">
            {villas.map(({ id, name, confirmedStatus }) => {
              const status = confirmedStatus && <span className="ml-3 font-sans text-base tracking-normal text-pietra">{statusLabel[confirmedStatus]}</span>
              const short = name.replace("Villa ", "")
              return (
                <li key={id}>
                  {confirmedStatus === "sold" ? <span className="text-pietra line-through decoration-1">{short}</span> : (
                    <a href="#contatti" aria-label={`Chiedi informazioni su ${name}`}
                      onClick={() => window.dispatchEvent(new CustomEvent(villaInquiryEvent, { detail: id }))}
                      className="rounded-md underline decoration-pietra/40 decoration-1 underline-offset-[0.2em] transition-colors hover:bg-luce hover:decoration-transparent focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-mare">
                      {short}
                    </a>
                  )}
                  {status}
                </li>
              )
            })}
          </ul>
          <p className="mt-8 text-sm text-pietra">I nomi delle residenze sono provvisori.</p>
        </div>
      </div>
    </section>
  )
}
