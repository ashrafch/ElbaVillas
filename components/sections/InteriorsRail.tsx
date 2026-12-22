"use client"

import Image from "next/image"
import { ChevronLeft, ChevronRight, Rotate3D } from "lucide-react"
import { type ReactNode, useEffect, useRef, useState } from "react"

import { useMotionPreference } from "@/components/motion/use-motion-preference"
import { SecchetoPov } from "@/components/masterplan/SecchetoPov"
import { galleryItems } from "@/lib/gallery"
import { panoramaFor } from "@/lib/seccheto"

/** The rooms in a row that runs off the screen. Swipe, scroll sideways or use the two buttons. */
export function InteriorsRail({ children }: { children: ReactNode }) {
  const calm = useMotionPreference()
  const rail = useRef<HTMLUListElement>(null)
  const [edge, setEdge] = useState({ start: true, end: false })
  const [pano, setPano] = useState<ReturnType<typeof panoramaFor>>()

  useEffect(() => {
    const el = rail.current
    if (!el) return
    const check = () => setEdge({ start: el.scrollLeft < 8, end: el.scrollLeft + el.clientWidth > el.scrollWidth - 8 })
    check()
    el.addEventListener("scroll", check, { passive: true })
    window.addEventListener("resize", check)
    return () => { el.removeEventListener("scroll", check); window.removeEventListener("resize", check) }
  }, [])

  function step(by: 1 | -1) {
    const el = rail.current
    const [first, second] = el?.children ?? []
    if (!el || !(first instanceof HTMLElement) || !(second instanceof HTMLElement)) return
    el.scrollBy({ left: by * (second.offsetLeft - first.offsetLeft), behavior: calm ? "instant" : "smooth" })
  }

  const arrow = "btn btn-linea size-12 px-0 disabled:pointer-events-none disabled:opacity-35"
  return (
    <div id="gallery" className="scroll-mt-18">
      <div className="container-premium flex items-end justify-between gap-8">
        <div>{children}</div>
        <div className="hidden shrink-0 gap-2 sm:flex">
          <button type="button" className={arrow} disabled={edge.start} onClick={() => step(-1)} aria-label="Ambiente precedente"><ChevronLeft className="size-5" /></button>
          <button type="button" className={arrow} disabled={edge.end} onClick={() => step(1)} aria-label="Ambiente successivo"><ChevronRight className="size-5" /></button>
        </div>
      </div>
      <ul ref={rail} className="rotaia mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto lg:mt-14 lg:gap-6">
        {galleryItems.map((item) => (
          <li key={item.src} className="w-[86vw] shrink-0 snap-start sm:w-[min(70vw,58rem)]">
            <div className="relative aspect-[4/5] overflow-hidden rounded-xl bg-granito sm:aspect-[16/8.57] sm:max-h-[64svh] sm:w-full">
              <Image src={item.src} alt={item.alt} fill sizes="(min-width: 640px) 70vw, 160vw" className="object-cover" />
              <button type="button" onClick={() => setPano(panoramaFor(item.home, item.stop))} aria-label={`Guarda a 360°: ${item.title}, ${item.place}`}
                className="btn btn-luce absolute bottom-4 left-4">
                <Rotate3D aria-hidden="true" className="size-5" /> Guarda a 360°
              </button>
            </div>
            <h3 className="titolo-2 mt-4">{item.title}</h3>
            <p className="text-pietra">{item.place}</p>
          </li>
        ))}
      </ul>
      <p className="container-premium mt-6 text-sm text-pietra">Immagini di progetto elaborate con l’intelligenza artificiale. Gli arredi sono una proposta.</p>
      {pano && <SecchetoPov {...pano} onClose={() => setPano(undefined)} />}
    </div>
  )
}
