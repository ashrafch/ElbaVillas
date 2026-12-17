import { ArrowDownRight, Check } from "lucide-react"

import { Chapter } from "@/components/sections/Chapter"

const milestones = [
  { title: "Progetto architettonico", status: "Presentato", description: "Il modello dello studio, la visita e le piante raccontano le residenze di Seccheto.", phase: "presented" },
  { title: "Disponibilità e visite", status: "Ora", description: "Indica la villa che ti interessa per ricevere il dossier e concordare un appuntamento.", phase: "current" },
  { title: "Avanzamento e consegna", status: "Nel dossier", description: "Chiedi lo stato dei lavori e le tempistiche previste per la residenza scelta.", phase: "updates" },
] as const

export function TimelineSection() {
  return (
    <section id="avanzamento" aria-labelledby="titolo-avanzamento" className="scroll-mt-24 bg-calce py-16 text-macchia sm:py-22 lg:py-28">
      <div className="container-premium">
        <div className="flex flex-wrap items-end justify-between gap-5">
          <div>
          <Chapter id="avanzamento" />
          <h2 id="titolo-avanzamento" className="mt-5 font-heading text-[clamp(3rem,5.6vw,5.9rem)] font-medium leading-[0.94] tracking-[-0.043em]">
            Stato del progetto
          </h2>
          </div>
          <a href="#disponibilita" className="inline-flex min-h-11 items-center gap-3 border-b border-macchia/35 text-sm hover:border-macchia">
            Vai alle residenze <ArrowDownRight aria-hidden="true" className="size-4" />
          </a>
        </div>
        <ol className="mt-9 grid border-l border-macchia/22 md:mt-12 md:grid-cols-3 md:border-t md:border-l-0">
          {milestones.map(({ title, status, description, phase }) => (
            <li
              key={phase}
              aria-current={phase === "current" ? "step" : undefined}
              className="relative pb-7 pl-7 last:pb-0 md:pt-8 md:pr-8 md:pb-0 md:pl-0 lg:pr-12"
            >
              <span aria-hidden="true" className={`absolute top-0 -left-2 grid size-4 place-items-center rounded-full border border-coppo-scuro md:-top-2 md:left-0 ${
                phase === "updates" ? "bg-calce" : "bg-coppo-scuro text-calce"
              } ${phase === "current" ? "ring-4 ring-coppo-scuro/15" : ""}`}>
                {phase === "presented" && <Check className="size-2.5" />}
              </span>
              <p className="text-xs font-medium uppercase tracking-[0.19em] text-coppo-scuro">{status}</p>
              <h3 className="mt-1.5 font-heading text-3xl font-semibold leading-none">{title}</h3>
              <p className="mt-2 max-w-[32ch] text-sm leading-6 text-macchia/74">{description}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
