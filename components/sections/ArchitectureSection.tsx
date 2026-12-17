import { FadeIn } from "@/components/motion/FadeIn"
import { Chapter } from "@/components/sections/Chapter"

const materials = [
  { title: "Pietra", description: "I basamenti in pietra seguono le quote del terreno e reggono portici e terrazze." },
  { title: "Legno", description: "I pergolati filtrano la luce sulle logge e sui portici." },
  { title: "Intonaco e coppi", description: "Superfici chiare e calde, coperture in coppi come nei borghi della costa." },
  { title: "Lino e luce", description: "Tessuti naturali e tende leggere: gli interni restano aperti verso il mare." },
] as const

export function ArchitectureSection() {
  return (
    <section id="architettura" aria-labelledby="titolo-architettura" className="scroll-mt-18 bg-[#efe7d8] pt-16 text-[#172522] sm:pt-22 lg:pt-28">
      <div className="container-premium grid gap-8 pb-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16 lg:pb-14">
        <FadeIn>
          <Chapter id="architettura" />
          <h2 id="titolo-architettura" className="mt-5 max-w-[13ch] text-balance font-heading text-[clamp(3rem,5.3vw,5.75rem)] font-medium leading-[0.94] tracking-[-0.043em]">
            Pietra, legno e luce
          </h2>
          <p className="mt-5 max-w-[36ch] text-sm leading-6 text-[#172522]/75 sm:text-base sm:leading-7">
            Dentro, gli stessi materiali dell’esterno. Una proposta d’arredo sobria, pensata per le stanze e gli affacci del progetto.
          </p>
        </FadeIn>
        <FadeIn delay={0.1}>
          <dl className="border-t border-[#172522]/20">
            {materials.map(({ title, description }) => (
              <div key={title} className="grid gap-1 border-b border-[#172522]/20 py-4 sm:grid-cols-[10rem_1fr] sm:items-baseline sm:gap-4">
                <dt className="font-heading text-2xl font-semibold leading-none">{title}</dt>
                <dd className="text-sm leading-6 text-[#172522]/75">{description}</dd>
              </div>
            ))}
          </dl>
        </FadeIn>
      </div>
    </section>
  )
}
