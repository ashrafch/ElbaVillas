import type { ReactNode } from "react"

import { Choice } from "@/components/simulator/Choice"
import { type Inputs, assumptions as a, euro, percent } from "@/lib/simulator"

function Group({ title, items, children }: { title: string; items: [string, string][]; children?: ReactNode }) {
  return (
    <div>
      <h4 className="font-heading text-xl">{title}</h4>
      <dl className="mt-3 divide-y divide-pietra/25 border-y border-pietra/25 text-[0.9375rem]">
        {items.map(([label, value]) => <div key={label} className="flex justify-between gap-4 py-2"><dt className="text-pietra">{label}</dt><dd className="text-right">{value}</dd></div>)}
      </dl>
      {children}
    </div>
  )
}

/** Every figure the calculation takes for granted, always in sight. */
export function Assumptions({ inputs, set }: { inputs: Inputs; set: (change: Partial<Inputs>) => void }) {
  return (
    <div id="ipotesi" className="mt-12 scroll-mt-28 lg:mt-14">
      <h3 className="titolo-2">Su che cosa si basa il conto</h3>
      <div className="mt-6 grid gap-10 lg:grid-cols-3 lg:gap-8">
        <Group title="All’acquisto" items={[
          ["Imposte fisse", euro(a.registry)], ["Notaio e pratiche", euro(a.deed)],
          ["Con mutuo, imposta sulla seconda casa", percent(a.loanTax)], ["Con mutuo, banca e atto", euro(a.loanCosts)],
        ]}>
          <div className="mt-4"><Choice label="IVA sull’acquisto" value={inputs.vat} onChange={vat => set({ vat })} options={[{ value: 10, label: "IVA 10%" }, { value: 22, label: "IVA 22%" }]} /></div>
          <p className="mt-3 text-sm text-pietra">Il conto parte da una seconda casa venduta dal costruttore, senza agevolazioni prima casa. Il 22% riguarda le abitazioni accatastate come di lusso.</p>
        </Group>
        <Group title="Ogni anno" items={[
          ["Manutenzione", `${percent(a.upkeep)} del prezzo`], ["Assicurazione", `${percent(a.insurance)} del prezzo`],
          ["IMU, da ricalcolare sulla rendita", `${percent(a.imu)} del prezzo`], ["Utenze, giardino, pulizie, rifiuti", euro(a.running)],
        ]} />
        <Group title="Sugli affitti" items={[["Gestione, IVA compresa", percent(a.management)], ["Cedolare secca", percent(inputs.tax)]]}>
          <div className="mt-4"><Choice label="Cedolare secca" value={inputs.tax} onChange={tax => set({ tax })} options={[{ value: 21, label: "Al 21%" }, { value: 26, label: "Al 26%" }]} /></div>
          <p className="mt-3 text-sm text-pietra">21% su una sola casa affittata per brevi periodi, scelta nella dichiarazione; 26% se è la seconda. Dalla terza si passa all’attività d’impresa.</p>
        </Group>
      </div>
      <p className="mt-8 max-w-[95ch] text-[0.9375rem] text-pietra">
        Prezzo, tariffe, settimane e costi sono ipotesi che puoi cambiare o che trovi qui sopra. Non sono un’offerta né una previsione di
        rendimento. Arredi, eventuale agenzia e imprevisti sono esclusi. Imposte e mutuo vanno verificati con notaio, commercialista e banca.
      </p>
    </div>
  )
}
