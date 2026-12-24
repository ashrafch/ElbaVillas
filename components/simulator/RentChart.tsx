"use client"

import { type PointerEvent, useState } from "react"

import { type Purchase, type Simulation, euro, months } from "@/lib/simulator"

const use = {
  let: { name: "affittata", swatch: "bg-luce" },
  own: { name: "per te", swatch: "ring-1 ring-inset ring-granito" },
  free: { name: "libera", swatch: "bg-granito/20" },
}

/** The rent that stays, week after week, climbing towards the costs of the year. */
export function RentChart({ result, buy }: { result: Simulation; buy: Purchase }) {
  const [at, setAt] = useState<number>()
  const { weeks, kept } = result
  const { crossing } = buy
  const count = weeks.length
  const top = Math.max(kept, buy.due) * 1.16
  const y = (value: number) => 100 - (value / top) * 100
  let line = "M0 100"
  weeks.forEach(({ total }, i) => { line += `V${y(total).toFixed(2)}H${i + 1}` })
  const month = at === undefined ? undefined : months.findLast(({ from }) => at + .5 >= from)
  const point = (event: PointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect()
    setAt(Math.min(count - 1, Math.max(0, Math.floor(((event.clientX - box.left) / box.width) * count))))
  }
  return (
    <figure>
      <figcaption className="flex flex-wrap justify-between gap-x-6 text-[0.9375rem]">
        <span>Gli affitti, settimana dopo settimana</span>
        <span className="text-granito/75 tabular-nums">
          {at === undefined ? `A fine ottobre: ${euro(kept)}` : `${month?.name}, settimana ${use[weeks[at].use].name}: ${euro(weeks[at].total)}`}
        </span>
      </figcaption>
      <div aria-hidden="true" onPointerMove={point} onPointerDown={point} onPointerLeave={() => setAt(undefined)} className="mt-2 touch-pan-y">
        <div className="relative h-40 border-b basso:h-24 border-granito/30">
          <svg viewBox={`0 0 ${count} 100`} preserveAspectRatio="none" className="absolute inset-0 h-full w-full overflow-visible">
            <path d={`${line}V100Z`} className="fill-luce/15" />
            <path d={line} className="fill-none stroke-luce [stroke-width:2px]" vectorEffect="non-scaling-stroke" />
            <path d={`M0 ${y(buy.due)}H${count}`} className="fill-none stroke-granito [stroke-dasharray:5_5] [stroke-width:1.5px]" vectorEffect="non-scaling-stroke" />
          </svg>
          <span className="absolute left-0 -translate-y-full pb-1 text-sm" style={{ top: `${y(buy.due)}%` }}>{buy.mortgage ? "Spese e rate" : "Spese dell’anno"}: {euro(buy.due)}</span>
          {crossing >= 0 && (
            <span className="absolute size-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-luce ring-2 ring-mare" style={{ left: `${((crossing + .5) / count) * 100}%`, top: `${y(buy.due)}%` }} />
          )}
          {at !== undefined && <span className="absolute inset-y-0 w-px bg-granito/60" style={{ left: `${((at + .5) / count) * 100}%` }} />}
        </div>
        <div className="mt-2 flex gap-0.5">
          {weeks.map((week, i) => <span key={i} className={`h-3 flex-1 rounded-[2px] transition-colors ${use[week.use].swatch}`} />)}
        </div>
        <div className="mt-1.5 flex text-[0.8125rem] text-granito/75">
          {months.map(({ name, weeks: span }) => <span key={name} style={{ flex: span }}><span className="sm:hidden">{name.slice(0, 3)}</span><span className="hidden sm:inline">{name}</span></span>)}
        </div>
      </div>
      <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm text-granito/75">
        {Object.values(use).map(({ name, swatch }) => <li key={name} className="flex items-center gap-2"><span aria-hidden="true" className={`size-3 rounded-[2px] ${swatch}`} />Settimana {name}</li>)}
      </ul>
    </figure>
  )
}
