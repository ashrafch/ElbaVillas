"use client"

import Image from "next/image"
import { type ReactNode, useState } from "react"

import { frameNote, kilometres, places } from "@/lib/places"
import { cn } from "@/lib/utils"

const reach = Math.max(...places.map(({ km }) => km))

/** One scene for the surroundings: the picture fills the screen and the line below it, drawn to scale, changes the place. */
export function PlacesScale({ children }: { children: ReactNode }) {
  const [chosen, setChosen] = useState(places[0].id)
  const place = places.find(({ id }) => id === chosen)!
  return (
    <div className="relative isolate lg:flex lg:h-[calc(100svh-4.5rem)] lg:max-h-[62rem] lg:min-h-[42rem] lg:flex-col lg:justify-between">
      <figure className="relative h-[58svh] min-h-96 overflow-hidden bg-mare-2 lg:absolute lg:inset-0 lg:-z-10 lg:h-auto">
        {places.map(({ id, image, alt }) => (
          <Image key={id} src={image} alt={id === chosen ? alt : ""} aria-hidden={id !== chosen} fill sizes="100vw"
            className={cn("object-cover transition-opacity duration-700", id === chosen ? "opacity-100" : "opacity-0")} />
        ))}
        <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(to_bottom,var(--color-mare),rgb(8_31_39/.6)_12%,rgb(8_31_39/.12)_42%,transparent_60%,rgb(8_31_39/.5))] lg:bg-[linear-gradient(to_right,rgb(8_31_39/.62),transparent_62%),linear-gradient(to_bottom,var(--color-mare),rgb(8_31_39/.45)_12%,rgb(8_31_39/.08)_40%,rgb(8_31_39/.2)_54%,rgb(8_31_39/.94))]" />
      </figure>
      <div className="container-premium absolute inset-x-0 top-0 pt-10 lg:static lg:pt-14">{children}</div>
      <div className="lg:mx-auto lg:w-[min(100%-7rem,1280px)] lg:pb-10">
        <div aria-live="polite" className="px-5 pt-6 lg:px-0 lg:pt-0">
          <h3 className="font-heading text-[clamp(1.75rem,2.6vw,2.5rem)] leading-tight">{place.heading ?? place.name}</h3>
          <p className="testo mt-1 max-w-[56ch]">{place.km ? `A ${kilometres(place.km)} in linea d’aria. ` : ""}{place.text}</p>
        </div>
        <ul className="luoghi mt-5 flex snap-x scroll-px-5 gap-2 overflow-x-auto px-5 pb-2 lg:relative lg:mx-0 lg:mt-22 lg:mb-18 lg:block lg:h-px lg:overflow-visible lg:bg-granito/50 lg:p-0">
          {places.map(({ id, name, km }, i) => {
            const on = id === chosen
            // On the line the names alternate above and below, so near places do not collide.
            const above = i % 2 === 1
            return (
              <li key={id} className="shrink-0 snap-start lg:absolute" style={{ left: `${(km / reach) * 100}%` }}>
                <button type="button" aria-pressed={on}
                  onClick={event => { setChosen(id); if (window.innerWidth < 1024) event.currentTarget.scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" }) }}
                  className={cn("group min-h-14 rounded-lg border px-4 py-2 text-left whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-luce lg:absolute lg:flex lg:min-h-0 lg:w-max lg:flex-col lg:gap-2 lg:border-0 lg:p-0",
                    above ? "lg:bottom-0 lg:translate-y-2 lg:flex-col-reverse" : "lg:top-0 lg:-translate-y-2",
                    i === 0 ? "lg:left-0 lg:items-start" : i === places.length - 1 ? "lg:right-0 lg:items-end" : "lg:left-0 lg:-translate-x-1/2 lg:items-center",
                    on ? "border-luce text-luce" : "border-granito/30 text-granito hover:text-luce")}>
                  <span aria-hidden="true" className={cn("hidden size-4 shrink-0 rounded-full border-3 border-fondale ring-1 transition-colors lg:block", on ? "bg-luce ring-luce" : "bg-granito ring-granito/60 group-hover:bg-luce")} />
                  <span className={i === 0 ? "" : i === places.length - 1 ? "lg:text-right" : "lg:text-center"}>
                    <span className="block">{name}</span>
                    <span className="block text-sm opacity-80">{kilometres(km)}</span>
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
        <p className="mt-4 px-5 text-sm text-granito/75 lg:mt-0 lg:px-0">
          {place.credit
            ? <>Foto: <a href={place.credit.source} target="_blank" rel="noopener noreferrer" className="link">{place.credit.author}</a>, {place.credit.license}, Wikimedia Commons</>
            : frameNote}
        </p>
      </div>
    </div>
  )
}
