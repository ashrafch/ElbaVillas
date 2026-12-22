"use client"

import { useState } from "react"

import { type Inputs, type Mode, euro, percent, scenario, startInputs } from "@/lib/simulator"
import { SimulatorResult } from "./SimulatorResult"
import { SimulatorSlider } from "./SimulatorSlider"

const modes: { id: Mode; label: string }[] = [{ id: "diretto", label: "Senza mutuo" }, { id: "mutuo", label: "Con mutuo" }]

export function Simulator() {
  const [mode, setMode] = useState<Mode>("diretto")
  const [inputs, setInputs] = useState<Inputs>(startInputs)
  const set = (key: keyof Inputs) => (value: number) => setInputs(prior => ({ ...prior, [key]: value }))
  return (
    <div className="grid items-start gap-8 lg:grid-cols-2 lg:gap-16">
      <div className="space-y-6">
        <div role="group" aria-label="Come compri" className="flex w-fit rounded-lg bg-granito p-1">
          {modes.map(({ id, label }) => (
            <button key={id} type="button" aria-pressed={mode === id} onClick={() => setMode(id)}
              className="min-h-10 rounded-md px-4 transition-colors focus-visible:outline-2 focus-visible:outline-mare aria-pressed:bg-mare aria-pressed:text-granito">
              {label}
            </button>
          ))}
        </div>
        <SimulatorSlider label="Prezzo ipotizzato" value={inputs.price} min={400000} max={2500000} step={50000} format={euro} onChange={set("price")} />
        <SimulatorSlider label="Notti affittate in un anno" value={inputs.nights} min={30} max={250} step={5} format={String} onChange={set("nights")} />
        <SimulatorSlider label="Tariffa media a notte" value={inputs.rate} min={200} max={2000} step={50} format={euro} onChange={set("rate")} />
        {mode === "mutuo" && <>
          <SimulatorSlider label="Acconto" value={inputs.deposit} min={20} max={80} step={5} format={value => `${value}%`} onChange={set("deposit")} />
          <SimulatorSlider label="Tasso annuo" value={inputs.interest} min={2} max={7} step={0.1} format={percent} onChange={set("interest")} />
          <SimulatorSlider label="Durata" value={inputs.years} min={10} max={30} step={5} format={value => `${value} anni`} onChange={set("years")} />
        </>}
      </div>
      <SimulatorResult result={scenario(inputs, mode)} mode={mode} />
    </div>
  )
}
