"use client"

import Image from "next/image"
import { type ReactNode, useState } from "react"

import { frameNote, kilometres, places } from "@/lib/places"
import { cn } from "@/lib/utils"

const reach = Math.max(...places.map(({ km }) => km))

/** The surroundings on a line drawn to scale: each place stands at its distance from Seccheto. */
export function PlacesScale({ children }: { children: ReactNode }) {
  const [chosen, setChosen] = useState(places[0].id)
  const place = places.find(({ id }) => id === chosen)!
  return (
    <>
      <div className="grid lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)]">
        <figure className="relative h-[54svh] min-h-80 overflow-hidden bg-mare-2 lg:h-[min(60svh,38rem)]">
          {places.map(({ id, image, alt }) => (
            <Image key={id} src={image} alt={id === chosen ? alt : ""} aria-hidden={id !== chosen} fill sizes="(min-width: 1024px) 60vw, 100vw"
              className={cn("object-cover transition-opacity duration-700", id === chosen ? "opacity-100" : "opacity-0")} />
          ))}
        </figure>
        <div className="flex flex-col justify-center px-5 pt-12 lg:px-16 lg:py-14">{children}</div>
      </div>
      <div className="container-premium pt-12 lg:pt-16">
        <div aria-live="polite" className="min-h-18">
          <h3 className="titolo-2">{place.name} <span className="font-sans text-base tracking-normal text-luce">{place.km ? `${kilometres(place.km)} in linea d’aria` : "il borgo e la spiaggia"}</span></h3>
          <p className="testo mt-1 max-w-[62ch] text-granito/80">{place.text}</p>
        </div>
        <ul className="mt-6 flex flex-col lg:relative lg:mt-24 lg:mb-20 lg:block lg:h-px lg:bg-granito/40">
          {places.map(({ id, name, km }, i) => {
            const on = id === chosen
            // On the line the names alternate above and below, so near places do not collide.
            const above = i % 2 === 1
            return (
              <li key={id} className="lg:absolute" style={{ left: `${(km / reach) * 100}%` }}>
                <button type="button" aria-pressed={on} onClick={() => setChosen(id)}
                  className={cn("group flex w-full items-center gap-4 rounded-lg py-2.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-luce lg:absolute lg:w-max lg:flex-col lg:gap-2 lg:p-0",
                    above ? "lg:bottom-0 lg:translate-y-2 lg:flex-col-reverse" : "lg:top-0 lg:-translate-y-2",
                    i === 0 ? "lg:left-0 lg:items-start" : i === places.length - 1 ? "lg:right-0 lg:items-end" : "lg:left-0 lg:-translate-x-1/2",
                    on ? "text-luce" : "text-granito/80 hover:text-granito")}>
                  <span aria-hidden="true" className={cn("size-4 shrink-0 rounded-full border-3 border-mare ring-1 transition-colors", on ? "bg-luce ring-luce" : "bg-granito ring-granito/60 group-hover:bg-luce")} />
                  <span className="flex flex-1 justify-between gap-4 lg:block lg:text-center">
                    <span className="block">{name}</span>
                    <span className="block text-sm opacity-75">{kilometres(km)}</span>
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
        {place.credit && (
          <p className="mt-6 text-sm text-granito/60 lg:mt-0">
            Foto: <a href={place.credit.source} target="_blank" rel="noopener noreferrer" className="link">{place.credit.author}</a>, {place.credit.license}, Wikimedia Commons
          </p>
        )}
        {!place.credit && <p className="mt-6 text-sm text-granito/60 lg:mt-0">{frameNote}</p>}
      </div>
    </>
  )
}
