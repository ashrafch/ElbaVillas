import Image from "next/image"

import { InteriorsRail } from "@/components/sections/InteriorsRail"
import { materials } from "@/lib/gallery"

export function InteriorsSection() {
  return (
    <section id="architettura" aria-labelledby="titolo-interni" className="scroll-mt-18 overflow-hidden bg-granito-2 py-20 text-mare lg:py-32">
      <InteriorsRail>
        <h2 id="titolo-interni" className="titolo">Dentro, gli stessi materiali di fuori</h2>
        <p className="testo mt-5 max-w-[52ch] text-pietra">Cinque ambienti con una proposta di arredo. Aprili a 360° e guardati intorno.</p>
      </InteriorsRail>
      <ul className="container-premium mt-16 grid gap-x-10 gap-y-7 sm:grid-cols-2 lg:mt-24 lg:grid-cols-4">
        {materials.map(({ title, src, text }) => (
          <li key={title} className="flex items-center gap-5 lg:block">
            <Image src={src} alt="" width={480} height={480} sizes="180px" className="size-24 shrink-0 rounded-xl object-cover lg:size-44" />
            <div>
              <h3 className="titolo-2 lg:mt-5">{title}</h3>
              <p className="mt-1 max-w-[28ch] text-pietra">{text}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}
