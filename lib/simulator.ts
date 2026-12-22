// The rental scenario: every share below is an assumption shown to the visitor, not a forecast.
export const shares = {
  management: 0.22,  // property manager and booking platforms, on the rent
  tax: 0.21,         // flat tax on short lets, on the rent
  upkeep: 0.012,     // yearly maintenance, on the price
  insurance: 0.004,  // on the price
  localTax: 0.002,   // on the price
  running: 5200,     // utilities, garden, cleaning, euros a year
}

export type Mode = "diretto" | "mutuo"

export type Inputs = {
  price: number
  nights: number      // let in a year
  rate: number        // euros a night
  deposit: number     // % of the price
  interest: number    // % a year
  years: number
}

// A summer season at a middle rate: cautious on purpose.
export const startInputs: Inputs = { price: 850000, nights: 110, rate: 600, deposit: 30, interest: 4.5, years: 20 }

function instalment(principal: number, interest: number, years: number) {
  const months = years * 12
  if (interest === 0) return principal / months
  const r = interest / 100 / 12
  return (principal * r * (1 + r) ** months) / ((1 + r) ** months - 1)
}

export function scenario({ price, nights, rate, deposit, interest, years }: Inputs, mode: Mode) {
  const income = nights * rate
  const costs = [
    { label: "Gestione e portali", note: "22% dei ricavi", value: income * shares.management },
    { label: "Imposta sugli affitti", note: "21% dei ricavi", value: income * shares.tax },
    { label: "Manutenzione", note: "1,2% del prezzo", value: price * shares.upkeep },
    { label: "Assicurazione e imposte locali", note: "0,6% del prezzo", value: price * (shares.insurance + shares.localTax) },
    { label: "Utenze, giardino, pulizie", note: "importo fisso", value: shares.running },
  ]
  const total = costs.reduce((sum, { value }) => sum + value, 0)
  const own = price * (deposit / 100)
  const monthly = mode === "mutuo" ? instalment(price - own, interest, years) : 0
  const net = income - total
  return { income, costs, total, net, netYield: (net / price) * 100, own, monthly, left: net - monthly * 12 }
}

export const euro = (value: number) =>
  new Intl.NumberFormat("it-IT", { style: "currency", currency: "EUR", maximumFractionDigits: 0, useGrouping: "always" }).format(Math.round(value))

export const percent = (value: number) => `${value.toLocaleString("it-IT", { minimumFractionDigits: 1, maximumFractionDigits: 1 })}%`
