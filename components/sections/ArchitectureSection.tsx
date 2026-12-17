import { FadeIn } from "@/components/motion/FadeIn"
import { Chapter } from "@/components/sections/Chapter"

// Each material carries its own tone, the same family as the page's palette.
const materials = [
  { title: "Pietra", tone: "#8e8676", description: "I basamenti in pietra seguono le quote del terreno e reggono portici e terrazze." },
  { title: "Legno", tone: "#8a6a48", description: "I pergolati filtrano la luce sulle logge e sui portici." },
  { title: "Intonaco e coppi", tone: "#a9552f", description: "Superfici chiare e calde, coperture in coppi come nei borghi della costa." },
  { title: "Lino e luce", tone: "#e4dbcc", description: "Tessuti naturali e tende leggere: gli interni restano aperti verso il mare." },
] as const

export function ArchitectureSection() {
  return (
    <section id="architettura" aria-labelledby="titolo-architettura" className="scroll-mt-18 bg-sabbia pt-18 text-macchia sm:pt-24 lg:pt-32">
      <div className="container-premium pb-12 lg:pb-16">
        <FadeIn className="grid gap-6 lg:grid-cols-[1fr_auto] lg:items-end">
          <div>
            <Chapter id="architettura" />
            <h2 id="titolo-architettura" className="mt-6 font-heading text-[clamp(3.2rem,6.4vw,6.8rem)] font-medium leading-[0.9] tracking-[-0.045em]">
              Pietra, legno <em className="font-normal text-coppo-scuro">e luce</em>
            </h2>
          </div>
          <p className="max-w-[34ch] text-sm leading-6 text-macchia/75 lg:pb-3">
            Dentro, gli stessi materiali dell’esterno. Una proposta d’arredo sobria, pensata per le stanze e gli affacci del progetto.
          </p>
        </FadeIn>
        <FadeIn delay={0.1}>
          <ul className="mt-12 grid gap-x-8 sm:grid-cols-2 lg:mt-16 lg:grid-cols-4">
            {materials.map(({ title, tone, description }) => (
              <li key={title} className="flex gap-4 border-t border-macchia/20 py-6 lg:block">
                <span aria-hidden="true" className="block size-12 shrink-0 rounded-full ring-1 ring-macchia/10 lg:size-14" style={{ background: tone }} />
                <div>
                  <h3 className="font-heading text-2xl font-semibold leading-none lg:mt-5">{title}</h3>
                  <p className="mt-2 text-sm leading-6 text-macchia/72">{description}</p>
                </div>
              </li>
            ))}
          </ul>
        </FadeIn>
      </div>
    </section>
  )
}
