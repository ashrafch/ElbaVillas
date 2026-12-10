const materials = [
  { title: "Pietra", description: "I basamenti in pietra seguono le quote del terreno." },
  { title: "Legno", description: "I pergolati filtrano la luce sulle terrazze." },
  { title: "Intonaco e coppi", description: "Le superfici chiare si accostano ai toni caldi delle coperture." },
] as const

export function ArchitectureSection() {
  return (
    <section id="architettura" aria-labelledby="titolo-architettura" className="scroll-mt-18 bg-[#efe7d8] pt-16 text-[#172522] sm:pt-22 lg:pt-24">
      <div className="container-premium grid gap-8 pb-8 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16 lg:pb-10">
        <div>
          <h2 id="titolo-architettura" className="max-w-[13ch] text-balance font-heading text-[clamp(3rem,5.3vw,5.75rem)] font-medium leading-[0.94] tracking-[-0.043em]">
            Pietra, legno e luce
          </h2>
          <p className="mt-4 max-w-[34ch] text-sm leading-6 text-[#172522]/75">
            Le soglie tra interno ed esterno prendono forma nei basamenti, negli aggetti e nelle logge.
          </p>
        </div>
        <dl className="border-t border-[#172522]/20">
          {materials.map(({ title, description }) => (
            <div key={title} className="grid gap-1 border-b border-[#172522]/20 py-3.5 sm:grid-cols-[9rem_1fr] sm:items-baseline sm:gap-4">
              <dt className="font-heading text-2xl font-semibold leading-none">{title}</dt>
              <dd className="text-sm leading-6 text-[#172522]/75">{description}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
