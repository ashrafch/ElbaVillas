"use client"

import { useMemo, useState } from "react"

import { Assumptions } from "@/components/simulator/Assumptions"
import { Choice } from "@/components/simulator/Choice"
import { Seasons } from "@/components/simulator/Seasons"
import { SimulatorResult, outcome } from "@/components/simulator/SimulatorResult"
import { SimulatorSlider } from "@/components/simulator/SimulatorSlider"
import { type Inputs, euro, percent, simulate, startInputs } from "@/lib/simulator"

export function Simulator() {
  const [inputs, setInputs] = useState<Inputs>(startInputs)
  const set = (change: Partial<Inputs>) => setInputs(prior => ({ ...prior, ...change }))
  const result = useMemo(() => simulate(inputs), [inputs])
  const { left } = inputs.mortgage ? result.loan : result.cash
  return (
    <>
      <div className="grid grid-cols-[minmax(0,1fr)] overflow-clip rounded-xl xl:grid-cols-[31.5rem_minmax(0,1fr)]">
        <div className="flex flex-col bg-card">
          <div className="space-y-6 p-5 max-[22rem]:p-4 sm:p-8 basso:space-y-4 basso:py-6">
            <Choice label="Come compri" value={inputs.mortgage} onChange={mortgage => set({ mortgage })} options={[{ value: false, label: "Senza mutuo" }, { value: true, label: "Con mutuo" }]} />
            <SimulatorSlider label="Prezzo ipotizzato, IVA esclusa" value={inputs.price} min={400000} max={2500000} step={25000} format={euro} onChange={price => set({ price })} />
            {inputs.mortgage && (
              <div className="grid gap-x-5 gap-y-4 sm:grid-cols-3">
                <SimulatorSlider label="Acconto" value={inputs.deposit} min={20} max={80} step={5} format={value => `${value}%`} onChange={deposit => set({ deposit })} />
                <SimulatorSlider label="Tasso" value={inputs.interest} min={0} max={7} step={0.1} format={percent} onChange={interest => set({ interest })} />
                <SimulatorSlider label="Anni" value={inputs.years} min={10} max={30} step={5} format={String} onChange={years => set({ years })} />
              </div>
            )}
            <Seasons plan={inputs.plan} onChange={plan => set({ plan })} />
          </div>
          <p className="mt-auto hidden px-8 pb-8 text-sm text-pietra xl:block">
            Prezzi, tariffe e costi sono ipotesi per ragionare, non un’offerta né una previsione di rendimento. <a href="#ipotesi" className="link text-mare">Su che cosa si basa il conto</a>
          </p>
          {/* On a phone this is the headline of the result: it stays in sight while the numbers above change. */}
          <p className="sticky bottom-0 z-10 flex items-center justify-between gap-4 bg-mare px-5 py-3 text-granito sm:px-8 xl:hidden">
            <span className="text-balance leading-tight">{outcome(left)}</span> <span className="text-[clamp(1.5rem,7.6vw,2rem)] leading-tight font-light tracking-[-0.03em] whitespace-nowrap tabular-nums text-luce">{euro(Math.abs(left))}</span>
          </p>
        </div>
        <SimulatorResult inputs={inputs} result={result} />
      </div>
      <Assumptions inputs={inputs} set={set} />
    </>
  )
}
