"use client"

import Image from "next/image"
import { ArrowUpRight, X } from "lucide-react"
import { useRef, useState } from "react"

import { Dialog, DialogClose, DialogContent, DialogTitle } from "@/components/ui/dialog"
import { galleryItems, type GalleryItem } from "@/lib/gallery"

export function ImmersiveGallerySection() {
  const [selected, setSelected] = useState<GalleryItem | null>(null)
  const trigger = useRef<HTMLButtonElement>(null)

  return (
    <section id="gallery" aria-labelledby="titolo-architettura" className="scroll-mt-18 bg-[#efe7d8] py-16 text-[#172522] sm:py-22 lg:py-26">
      <div className="container-premium">
        <h2 id="titolo-architettura" className="mb-8 text-balance font-heading text-[clamp(3rem,5.4vw,5.75rem)] font-medium leading-[0.94] tracking-[-0.043em] lg:mb-12">
          L’architettura, da vicino
        </h2>
        <ul className="grid gap-8 md:grid-cols-3 md:gap-5 lg:gap-7">
          {galleryItems.map((item) => (
            <li key={item.id}>
              <button
                type="button"
                aria-label={`Ingrandisci: ${item.title}`}
                onClick={(event) => {
                  trigger.current = event.currentTarget
                  setSelected(item)
                }}
                className="group block w-full text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#172522]"
              >
                <div className="relative aspect-[5/4] overflow-hidden bg-[#d8d1c5] md:aspect-[4/3]">
                  <Image src={item.src} alt={item.alt} fill sizes="(min-width: 1280px) 390px, (min-width: 768px) 33vw, 100vw"
                    className={`${item.fit === "contain" ? "object-contain" : "object-cover"} motion-safe:transition-transform motion-safe:duration-700 motion-safe:group-hover:scale-[1.035]`} />
                </div>
                <span className="mt-3 flex min-h-12 items-center justify-between gap-4 border-b border-[#172522]/18 pb-3">
                  <span>
                    <span className="block font-heading text-[1.75rem] font-semibold leading-none">{item.title}</span>
                    <span className="mt-1.5 block text-xs text-[#172522]/68">{item.caption}</span>
                  </span>
                  <ArrowUpRight aria-hidden="true" className="size-4 shrink-0" />
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>
      <Dialog open={selected !== null} onOpenChange={(open) => { if (!open) setSelected(null) }}>
        <DialogContent
          className="z-[70] gap-0 rounded-none bg-[#172522] p-0 text-[#f7f1e7] sm:max-w-[min(70rem,92vw)]"
          showCloseButton={false}
          finalFocus={() => trigger.current}
        >
          {selected && (
            <>
              <div className="flex items-center justify-between gap-4 px-4 py-2">
                <DialogTitle className="font-heading text-2xl">{selected.title}</DialogTitle>
                <DialogClose aria-label="Chiudi immagine" className="grid size-11 shrink-0 place-items-center focus-visible:outline-2 focus-visible:outline-[#f7f1e7]">
                  <X aria-hidden="true" className="size-5" />
                </DialogClose>
              </div>
              <div className="relative h-[min(65svh,640px)] bg-[#0f1c19]">
                <Image src={selected.src} alt={selected.alt} fill sizes="92vw" className="object-contain" />
              </div>
              <p className="px-4 py-3 text-xs text-[#f7f1e7]/72">{selected.caption}</p>
            </>
          )}
        </DialogContent>
      </Dialog>
    </section>
  )
}
