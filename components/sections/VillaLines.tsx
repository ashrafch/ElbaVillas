import type { CSSProperties } from "react"

import { VillaLink } from "@/components/sections/VillaLink"
import { quietLines, slopeLines, view } from "@/lib/slope-lines"
import { villas } from "@/lib/villas"
import type { VillaStatus } from "@/types/villa"

const status: Record<VillaStatus, string> = { available: "Disponibile", reserved: "Riservata", "coming-soon": "In arrivo", sold: "Venduta" }
// Each name takes the next of three places across the slope, like the labels on a map.
const places = [0, .38, .74]
const phonePlaces = [0, .22, .45]

/** The nine names, each resting on a contour line of the real slope. Pointing at one lights its line. */
export function VillaLines() {
  return (
    <div className="linee-ville relative h-[40rem] md:h-[38rem]">
      <svg aria-hidden="true" viewBox={`${view.left} ${view.top} ${view.width} ${view.height}`} preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 h-full w-full overflow-visible fill-none stroke-granito/15 max-md:hidden">
        {quietLines.map(d => <path key={d} d={d} vectorEffect="non-scaling-stroke" />)}
      </svg>
      <ul>
      {villas.map(({ id, name, confirmedStatus }, i) => {
        const line = slopeLines[i]
        const at = places[i % 3]
        const phone = phonePlaces[i % 3]
        // On a phone the drawing is 2.1 times as wide as the column, so the slope stays gentle.
        const place = { "--x": `${phone * 100}%`, "--y": `${line.rest(phone / 2.1, .2)}%`, "--xl": `${at * 100}%`, "--yl": `${line.rest(at, .11)}%` } as CSSProperties
        const sold = confirmedStatus === "sold"
        return (
          <li key={id} className="group">
            <svg aria-hidden="true" viewBox={`${view.left} ${view.top} ${view.width} ${view.height}`} preserveAspectRatio="none"
              className="pointer-events-none absolute inset-0 h-full w-full max-w-none overflow-visible max-md:w-[210%]">
              <path d={line.d} vectorEffect="non-scaling-stroke"
                className="fill-none stroke-granito/40 [stroke-width:1px] transition-[stroke,stroke-width] duration-300 group-has-[a:focus-visible]:stroke-luce group-has-[a:focus-visible]:[stroke-width:2.5px] group-has-[a:hover]:stroke-luce group-has-[a:hover]:[stroke-width:2.5px]" />
            </svg>
            <div style={place} className="absolute top-(--y) left-(--x) z-10 -translate-y-full md:top-(--yl) md:left-(--xl)">
              {sold ? <span className="nome-carta block py-2.5 font-heading text-[1.375rem] text-granito/50">{name}, venduta</span> : (
                <VillaLink id={id} className="flex min-h-11 items-end gap-3 rounded-md pt-2 pr-3 pb-1.5 whitespace-nowrap transition-colors hover:text-luce focus-visible:outline-2 focus-visible:outline-luce">
                  <span className="nome-carta font-heading text-[1.375rem] leading-tight lg:text-2xl">{name}</span>
                  {confirmedStatus && <span className="text-sm text-granito/75">{status[confirmedStatus]}</span>}
                  <span className="hidden rounded-sm bg-mare px-1.5 text-[0.9375rem] opacity-0 transition-opacity duration-300 group-has-[a:focus-visible]:opacity-100 group-has-[a:hover]:opacity-100 lg:inline">Chiedi disponibilità</span>
                </VillaLink>
              )}
            </div>
          </li>
        )
      })}
      </ul>
    </div>
  )
}
