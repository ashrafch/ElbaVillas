"use client"

import Image from "next/image"
import { ArrowUpRight, X } from "lucide-react"
import { useRef, useState } from "react"

import { Dialog, DialogClose, DialogContent, DialogTitle } from "@/components/ui/dialog"
import { NextChapter } from "@/components/sections/Chapter"
import { galleryItems, type GalleryItem } from "@/lib/gallery"

const tile = ["sm:col-span-2 lg:col-span-4 lg:row-span-2", "lg:col-span-2", "lg:col-span-2", "lg:col-span-3", "lg:col-span-3"]

export function ImmersiveGallerySection() {
  const [selected, setSelected] = useState<GalleryItem | null>(null)
  const trigger = useRef<HTMLButtonElement>(null)

  return (
    <section id="gallery" aria-label="Immagini di progetto" className="scroll-mt-18 bg-[#efe7d8] pb-16 text-[#172522] sm:pb-22 lg:pb-28">
      <div className="container-premium">
        {/* A mosaic: the living room leads, the bedrooms stack beside it, the views close the row. */}
        <ul className="grid gap-3 sm:grid-cols-2 lg:auto-rows-[15.5rem] lg:grid-cols-6 lg:gap-4">
          {galleryItems.map((item, i) => (
            <li key={item.id} className={tile[i] ?? "lg:col-span-2"}>
              <button
                type="button"
                aria-label={`Ingrandisci: ${item.title}`}
                onClick={(event) => {
                  trigger.current = event.currentTarget
                  setSelected(item)
                }}
                className="group relative block aspect-[4/3] h-full w-full overflow-hidden bg-[#d8d1c5] text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#172522] lg:aspect-auto"
              >
                <Image src={item.src} alt={item.alt} fill
                  sizes={i === 0 ? "(min-width: 1024px) 780px, (min-width: 640px) 50vw, 100vw" : "(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw"}
                  className="object-cover motion-safe:transition-transform motion-safe:duration-[1.2s] motion-safe:ease-out motion-safe:group-hover:scale-[1.04]" />
                <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-[#0f1c19]/80 via-[#0f1c19]/25 to-transparent" />
                <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-4 text-[#f7f1e7] sm:p-5">
                  <span>
                    <span className={`block font-heading font-semibold leading-none ${i === 0 ? "text-3xl sm:text-4xl" : "text-2xl"}`}>{item.title}</span>
                    <span className="mt-1.5 block text-xs text-[#f7f1e7]/75">{item.caption}</span>
                  </span>
                  <ArrowUpRight aria-hidden="true" className="size-4 shrink-0 transition motion-safe:group-hover:-translate-y-0.5 motion-safe:group-hover:translate-x-0.5" />
                </span>
              </button>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-xs text-[#172522]/60">Immagini di progetto elaborate con l’AI · Arredi indicativi.</p>
        <NextChapter from="architettura" />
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
