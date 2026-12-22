import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"

import { Footer } from "@/components/layout/Footer"
import { Header } from "@/components/layout/Header"
import { frameNote, kilometres, places } from "@/lib/places"

export const metadata: Metadata = {
  title: "I dintorni di Seccheto",
  description: "Fetovaia, il Monte Capanne, Portoferraio, Capoliveri: sette luoghi dell’Elba e la loro distanza da Seccheto.",
  alternates: { canonical: "/tour" },
}

export default function TourPage() {
  return (
    <>
      <Header solid />
      <main id="main-content" tabIndex={-1} className="bg-mare text-granito outline-none">
        <div className="container-premium pt-36 pb-14 lg:pt-44 lg:pb-20">
          <h1 className="titolo max-w-[18ch]">Che cosa c’è intorno a Seccheto</h1>
          <p className="testo mt-6 max-w-[56ch] text-granito/85">Sette luoghi, dal più vicino al più lontano. Le distanze sono in linea d’aria: in auto la strada costiera è più lunga.</p>
        </div>
        <ol className="container-premium space-y-16 pb-24 lg:space-y-28 lg:pb-36">
          {places.map(({ id, name, km, text, image, alt, credit }, i) => (
            <li key={id} className="grid items-end gap-6 lg:grid-cols-3 lg:gap-14">
              <figure className={`relative aspect-[8/5] overflow-hidden rounded-xl bg-mare-2 lg:col-span-2 ${i % 2 ? "lg:order-2" : ""}`}>
                <Image src={image} alt={alt} fill priority={i === 0} sizes="(min-width: 1024px) 850px, 100vw" className="object-cover" />
              </figure>
              <div>
                <p className="text-[clamp(2.25rem,4vw,3.5rem)] leading-none font-light tracking-[-0.02em] text-luce">{kilometres(km)}</p>
                <h2 className="titolo-2 mt-4">{name}</h2>
                <p className="testo mt-2 max-w-[40ch] text-granito/85">{text}</p>
                <p className="mt-4 text-sm text-granito/65">
                  {credit ? <>Foto: <a href={credit.source} target="_blank" rel="noopener noreferrer" className="link">{credit.author}</a>, {credit.license}, Wikimedia Commons</>
                    : frameNote}
                </p>
              </div>
            </li>
          ))}
        </ol>
        <div className="bg-granito text-mare">
          <div className="container-premium flex flex-wrap items-center justify-between gap-8 py-16 lg:py-20">
            <h2 className="titolo max-w-[16ch]">Vieni a vederli di persona</h2>
            <Link href="/#contatti" className="btn btn-luce">Richiedi il dossier</Link>
          </div>
        </div>
      </main>
      <Footer />
    </>
  )
}
