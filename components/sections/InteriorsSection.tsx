import Image from "next/image"

import { InteriorsRail } from "@/components/sections/InteriorsRail"
import { materials } from "@/lib/gallery"

export function InteriorsSection() {
  return (
    <section id="architettura" aria-labelledby="titolo-interni" className="scroll-mt-18 overflow-hidden bg-granito pt-4 pb-20 text-mare lg:pt-8 lg:pb-28">
      <InteriorsRail>
        <h2 id="titolo-interni" className="titolo max-w-[18ch]">Dentro, gli stessi materiali di fuori</h2>
      </InteriorsRail>
      <div className="container-premium mt-16 grid items-end gap-10 lg:mt-24 lg:grid-cols-12 lg:gap-8">
        <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-granito-2 lg:col-span-7 lg:aspect-[3/2]">
          <Image src="/seccheto/visita/scala.jpg" alt="La scala interna: gradini in pietra chiara e pareti in intonaco" fill sizes="(min-width: 1024px) 740px, 100vw" className="object-cover" />
        </div>
        <dl className="divide-y divide-pietra/30 border-y border-pietra/30 lg:col-span-4 lg:col-start-9">
          {materials.map(({ title, text }) => (
            <div key={title} className="py-5">
              <dt className="titolo-2">{title}</dt>
              <dd className="mt-1 text-pietra">{text}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
