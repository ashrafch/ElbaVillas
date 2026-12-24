"use client"

import { Minus, Plus } from "lucide-react"
import { useState } from "react"

import { type Inputs, type SeasonId, type SeasonPlan, rentLimits, seasons } from "@/lib/simulator"

function Weeks({ label, value, room, onChange }: { label: string; value: number; room: number; onChange: (value: number) => void }) {
  const button = "grid size-11 shrink-0 place-items-center rounded-lg border border-input transition-colors hover:border-mare focus-visible:outline-2 focus-visible:outline-mare disabled:pointer-events-none disabled:opacity-30 md:size-10 xl:size-8 xl:rounded-md"
  return (
    <div role="group" aria-label={label} className="flex items-center">
      <button type="button" className={button} disabled={value === 0} onClick={() => onChange(value - 1)} aria-label={`${label}: una settimana in meno`}><Minus className="size-4" /></button>
      <output className="w-9 text-center text-lg font-medium tabular-nums md:w-8">{value}</output>
      <button type="button" className={button} disabled={room === 0} onClick={() => onChange(value + 1)} aria-label={`${label}: una settimana in più`}><Plus className="size-4" /></button>
    </div>
  )
}

function Rent({ label, value, onChange }: { label: string; value: number; onChange: (value: number) => void }) {
  const [draft, setDraft] = useState<string>()
  const { min, max } = rentLimits
  return (
    <div className="relative w-28 md:w-full">
      <input type="text" inputMode="numeric" aria-label={label} value={draft ?? value.toLocaleString("it-IT", { useGrouping: "always" })}
        onFocus={event => { setDraft(String(value)); const field = event.target; requestAnimationFrame(() => field.select()) }}
        onChange={event => {
          const digits = event.target.value.replace(/\D/g, "").slice(0, 5)
          setDraft(digits)
          if (Number(digits) >= min && Number(digits) <= max) onChange(Number(digits))
        }}
        onBlur={() => { if (draft) onChange(Math.min(max, Math.max(min, Number(draft)))); setDraft(undefined) }}
        className="h-11 w-full rounded-lg border border-input bg-white pr-7 pl-2 text-right text-base tabular-nums focus-visible:border-mare focus-visible:outline-2 focus-visible:outline-mare/30 md:h-10 xl:h-9 xl:rounded-md" />
      <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-2.5 grid place-items-center text-pietra">€</span>
    </div>
  )
}

const columns = "md:grid md:grid-cols-[minmax(0,1fr)_7.5rem_7.5rem_6.5rem] md:items-center md:gap-x-6 xl:grid-cols-[minmax(0,1fr)_6.25rem_6.25rem_5.75rem] xl:gap-x-2.5"

/** The year as weeks: how many are let, how many the owner keeps, at which weekly rent. */
export function Seasons({ plan, onChange }: { plan: Inputs["plan"]; onChange: (plan: Inputs["plan"]) => void }) {
  const set = (id: SeasonId, change: Partial<SeasonPlan>) => onChange({ ...plan, [id]: { ...plan[id], ...change } })
  return (
    <div>
      <div aria-hidden="true" className={`hidden pb-2 text-sm text-pietra ${columns}`}>
        <span>Stagione</span><span className="text-center">Affittate</span><span className="text-center">Per te</span><span className="text-right">A settimana</span>
      </div>
      {seasons.map(({ id, name, months, weeks }) => {
        const own = plan[id]
        const room = weeks - own.let - own.own
        const row = "flex items-center justify-between gap-4 md:contents"
        return (
          <div key={id} className={`space-y-2 border-t border-pietra/30 py-4 md:space-y-0 md:py-3 ${columns}`}>
            <p className="leading-tight"><span className="font-medium">{name}</span><span className="block text-sm text-pietra">{months}</span></p>
            <div className={row}><span className="md:hidden">Settimane affittate</span><Weeks label={`${name} stagione, settimane affittate`} value={own.let} room={room} onChange={value => set(id, { let: value })} /></div>
            <div className={row}><span className="md:hidden">Settimane per te</span><Weeks label={`${name} stagione, settimane per te`} value={own.own} room={room} onChange={value => set(id, { own: value })} /></div>
            <div className={row}><span className="md:hidden">Affitto a settimana</span><Rent label={`${name} stagione, affitto a settimana in euro`} value={own.rent} onChange={value => set(id, { rent: value })} /></div>
          </div>
        )
      })}
    </div>
  )
}
