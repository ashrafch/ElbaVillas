import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { PassagePlayer } from "./PassagePlayer"
import { studyComparisons } from "@/lib/seccheto-study"

export const metadata: Metadata = {
  title: "Studio di resa · Seccheto",
  robots: { index: false, follow: false },
}

export default function SecchetoStudio() {
  return <main className="min-h-screen bg-[#172522] text-[#fff9ee]">
    <div className="container-premium py-12 md:py-20">
      <Link href="/#home" className="inline-flex border-b border-[#efe7d8]/60 pb-1 text-sm">← Visita Seccheto</Link>
      <div className="max-w-3xl py-10 md:py-16">
        <h1 className="font-heading text-5xl leading-none md:text-7xl">La resa di Seccheto</h1>
        <p className="mt-5 max-w-xl text-base leading-7 text-[#efe7d8]">
          Confronta la visita interattiva con il render Blender dalla stessa camera.
          Finiture, arredi e vegetazione sono studi di presentazione.
        </p>
      </div>
      <section id="soglia-d" aria-labelledby="titolo-soglia" className="mb-14 md:mb-20">
        <h2 id="titolo-soglia" className="font-heading text-4xl text-balance">Dalla soglia al soggiorno D</h2>
        <p id="descrizione-soglia" className="mt-1 mb-5 text-sm text-[#efe7d8]">
          La camera attraversa la portafinestra, passa accanto al divano e si volta verso la terrazza.
        </p>
        <PassagePlayer />
      </section>
      <div className="grid gap-14 md:gap-20">
        {studyComparisons.map(({ file, title, detail }) => <section key={file} aria-labelledby={file}>
          <h2 id={file} className="font-heading text-4xl">{title}</h2>
          <p className="mt-1 mb-5 text-sm text-[#efe7d8]">{detail}</p>
          <div className="grid gap-4 md:grid-cols-2">
            {(["webgl", "blender"] as const).map(version => <figure key={version}>
              <Image src={`/seccheto/studio/${file}-${version}.webp`} alt={title}
                width={1152} height={720} className="aspect-8/5 w-full object-contain" unoptimized />
              <figcaption className="mt-2 text-sm text-[#efe7d8]">
                {version === "webgl" ? "Visita interattiva" : "Render Cycles"}
              </figcaption>
            </figure>)}
          </div>
        </section>)}
      </div>
    </div>
  </main>
}
