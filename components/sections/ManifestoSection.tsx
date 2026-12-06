import Image from "next/image"
import { ArrowDownRight } from "lucide-react"

import { projectMedia } from "@/lib/project-media"

export function ManifestoSection() {
  return (
    <section id="manifesto" tabIndex={-1} aria-labelledby="titolo-progetto" className="scroll-mt-18 bg-[#172522] text-[#f7f1e7]">
      <div id="progetto" className="container-premium grid scroll-mt-18 items-center gap-9 border-t border-white/12 py-16 sm:gap-12 sm:py-22 lg:grid-cols-[0.82fr_1.18fr] lg:gap-16 lg:py-26">
        <div>
          <p className="text-xs uppercase tracking-[0.24em] text-[#e2c8a9]">Il progetto</p>
          <h2 id="titolo-progetto" className="mt-4 max-w-[10ch] font-heading text-[clamp(3.35rem,6.3vw,6.6rem)] font-medium leading-[0.9] tracking-[-0.045em]">
            Abitare il pendio
          </h2>
          <p className="mt-6 max-w-[32ch] text-base leading-7 text-[#f7f1e7]/74">
            A Seccheto, le ville seguono le quote del terreno. Basamenti in pietra, terrazze e pergolati disegnano il passaggio tra casa e paesaggio.
          </p>
          <a href="#gallery" className="mt-7 inline-flex min-h-11 items-center gap-3 border-b border-[#e2c8a9]/50 text-sm text-[#f7f1e7] transition hover:border-[#f7f1e7]">
            Guarda i dettagli <ArrowDownRight className="size-4" aria-hidden="true" />
          </a>
        </div>
        <figure>
          <div className="relative aspect-[4/3] overflow-hidden bg-[#2c3b32] sm:aspect-[16/10]">
            <Image src={projectMedia.villas.src} alt={projectMedia.villas.alt} fill className="object-cover"
              sizes="(min-width: 1280px) 650px, (min-width: 1024px) 56vw, 100vw" />
          </div>
          <figcaption className="mt-3 text-xs text-[#f7f1e7]/62">Render di progetto · Le ville sul pendio</figcaption>
        </figure>
      </div>
    </section>
  )
}
