// What a home costs to buy, and how much of its yearly costs a few weeks of rent can cover.
// Every figure below is an assumption stated on the page, never a forecast.

export const seasons = [
  { id: "alta", name: "Alta", months: "luglio e agosto", weeks: 9 },
  { id: "media", name: "Media", months: "giugno e settembre", weeks: 8 },
  { id: "bassa", name: "Bassa", months: "aprile, maggio e ottobre", weeks: 13 },
] as const

export type SeasonId = (typeof seasons)[number]["id"]
export type SeasonPlan = { let: number; own: number; rent: number } // weeks, weeks, euros a week

export type Inputs = {
  price: number      // without VAT
  plan: Record<SeasonId, SeasonPlan>
  mortgage: boolean
  deposit: number    // % of the price
  interest: number   // % a year
  years: number
  vat: 10 | 22       // sale by the builder; 22 for the luxury land-registry categories
  tax: 21 | 26       // flat tax on short lets: 21 on one home of choice, 26 on the second
}

export const startInputs: Inputs = {
  price: 850000,
  plan: { alta: { let: 7, own: 1, rent: 5600 }, media: { let: 5, own: 1, rent: 3500 }, bassa: { let: 2, own: 0, rent: 2100 } },
  mortgage: false, deposit: 40, interest: 4, years: 20, vat: 10, tax: 21,
}

export const rentLimits = { min: 700, max: 14000, step: 100 }

export const assumptions = {
  management: 27,      // % of the rent: 22% and the VAT on it
  upkeep: 1.2,         // % of the price, a year
  insurance: 0.4,      // % of the price, a year
  imu: 0.3,            // % of the price, a year, until the cadastral income is known
  running: 8000,       // utilities, garden, pool, cleaning, waste tax
  deed: 6000,          // notary and paperwork
  registry: 600,       // the three fixed taxes of a sale with VAT
  loanTax: 2,          // % of a loan for a second home
  loanCosts: 4000,     // bank and loan deed
}

// The season from April to October, week by week, as it falls on the calendar.
const calendar: SeasonId[] = [
  ...Array<SeasonId>(9).fill("bassa"), ...Array<SeasonId>(4).fill("media"), ...Array<SeasonId>(9).fill("alta"),
  ...Array<SeasonId>(4).fill("media"), ...Array<SeasonId>(4).fill("bassa"),
]
export const months = [
  { name: "Aprile", from: 0, weeks: 4.5 }, { name: "Maggio", from: 4.5, weeks: 4.5 }, { name: "Giugno", from: 9, weeks: 4 },
  { name: "Luglio", from: 13, weeks: 4.5 }, { name: "Agosto", from: 17.5, weeks: 4.5 }, { name: "Settembre", from: 22, weeks: 4 },
  { name: "Ottobre", from: 26, weeks: 4 },
]
const peak = 17.5

function instalment(loan: number, interest: number, years: number) {
  if (loan <= 0) return 0
  const n = years * 12
  if (interest === 0) return loan / n
  const r = interest / 1200
  return (loan * r * (1 + r) ** n) / ((1 + r) ** n - 1)
}

export type Week = { season: SeasonId; use: "let" | "own" | "free"; total: number }

export function simulate(inputs: Inputs) {
  const { price, plan, deposit, interest, years, vat, tax } = inputs
  const a = assumptions
  const net = 1 - (a.management + tax) / 100
  const all = seasons.map(s => ({ ...s, ...plan[s.id] }))
  const income = all.reduce((sum, s) => sum + s.let * s.rent, 0)
  const letWeeks = all.reduce((sum, s) => sum + s.let, 0)
  const ownWeeks = all.reduce((sum, s) => sum + s.own, 0)
  const kept = income * net
  const most = all.reduce((sum, s) => sum + (s.weeks - s.own) * s.rent, 0) * net
  const fixed = price * (a.upkeep + a.insurance + a.imu) / 100 + a.running

  // Within each season the weeks nearest the peak are let first, then come the owner's.
  const weeks: Week[] = calendar.map(season => ({ season, use: "free", total: 0 }))
  for (const s of all) {
    calendar.map((season, i) => ({ season, i })).filter(w => w.season === s.id)
      .sort((x, y) => Math.abs(x.i + .5 - peak) - Math.abs(y.i + .5 - peak))
      .forEach(({ i }, rank) => { weeks[i].use = rank < s.let ? "let" : rank < s.let + s.own ? "own" : "free" })
  }
  let total = 0
  for (const week of weeks) {
    if (week.use === "let") total += plan[week.season].rent * net
    week.total = total
  }

  function buy(mortgage: boolean) {
    const loan = mortgage ? price * (1 - deposit / 100) : 0
    const monthly = instalment(loan, interest, years)
    const due = fixed + 12 * monthly
    // The week that takes the rent past the costs, on the calendar: the dot on the chart.
    const crossing = kept >= due ? weeks.findIndex(({ total }) => total >= due - .5) : -1
    const cash = price - loan + price * vat / 100 + a.registry + a.deed + (loan > 0 ? loan * a.loanTax / 100 + a.loanCosts : 0)
    return {
      mortgage, cash, monthly, due,
      left: Math.round(kept - due) || 0,
      // Never "100%" while something is still missing.
      coverage: kept >= due ? Math.round((kept / due) * 100) : Math.min(99, Math.round((kept / due) * 100)),
      crossing,
      weeksNeeded: crossing < 0 ? 0 : weeks.slice(0, crossing + 1).filter(({ use }) => use === "let").length,
      reachable: most >= due,
    }
  }
  return { income, kept, fixed, letWeeks, ownWeeks, weeks, cash: buy(false), loan: buy(true) }
}

export type Simulation = ReturnType<typeof simulate>
export type Purchase = Simulation["cash"]

export const euro = (value: number) =>
  new Intl.NumberFormat("it-IT", { style: "currency", currency: "EUR", maximumFractionDigits: 0, useGrouping: "always" }).format(Math.round(value) || 0)

export const percent = (value: number) => `${value.toLocaleString("it-IT", { maximumFractionDigits: 1 })}%`

/** "il 52%", but "l’8%", "l’11%", "l’80%" and "lo 0%". */
const share = (value: number) => `${value === 0 ? "lo " : [1, 8, 11].includes(value) || (value >= 80 && value < 90) ? "l’" : "il "}${value}%`

export function verdict(buy: Purchase, letWeeks: number) {
  if (letWeeks === 0) return "Senza settimane affittate, tutte le spese dell’anno restano da coprire."
  if (buy.weeksNeeded) return `Le spese dell’anno sono coperte dopo ${buy.weeksNeeded === 1 ? "una settimana affittata" : `${buy.weeksNeeded} settimane affittate`} su ${letWeeks}.`
  if (buy.reachable) return `Gli affitti coprono ${share(buy.coverage)} delle spese. Per arrivare al totale servono più settimane o tariffe più alte.`
  return `Gli affitti coprono ${share(buy.coverage)} delle spese. A queste tariffe non basterebbero neanche tutte le settimane libere.`
}

export const scenarioEvent = "elba:scenario"
export const scenarioOpening = "Vorrei ricevere il dossier e verificare questo scenario."
const scenarioClosing = "Potete dirmi quali ipotesi correggere?"

/** The message without an earlier scenario, even one the visitor has touched up. Everything else stays. */
export function withoutScenario(message: string) {
  return message.split(/\n{2,}/).map(part => {
    const from = part.indexOf(scenarioOpening), to = part.indexOf(scenarioClosing)
    if (from >= 0 && to > from) return (part.slice(0, from) + part.slice(to + scenarioClosing.length)).trim()
    return from >= 0 || to >= 0 ? "" : part.trim()
  }).filter(Boolean).join("\n\n")
}

/** The scenario in words, for the message of the lead form. */
export function scenarioMessage(inputs: Inputs, result: Simulation) {
  const { price, plan, mortgage, deposit, interest, years, vat, tax } = inputs
  const buy = mortgage ? result.loan : result.cash
  return [
    scenarioOpening,
    `Prezzo ipotizzato: ${euro(price)}, più IVA al ${vat}%.`,
    mortgage ? `Acquisto con mutuo: acconto ${deposit}%, tasso ${percent(interest)}, ${years} anni.` : "Acquisto senza mutuo.",
    `Settimane affittate: ${seasons.map(({ id }) => `${plan[id].let} in ${id === "alta" ? "alta stagione" : id} a ${euro(plan[id].rent)}`).join(", ")}. Settimane per me: ${result.ownWeeks}.`,
    `Affitti ipotizzati: ${euro(result.income)} l’anno, cedolare al ${tax}%. Capitale per l’acquisto: ${euro(buy.cash)}.`,
    buy.left < 0 ? `Dovrei aggiungere ${euro(-buy.left)} l’anno.` : `Resterebbero ${euro(buy.left)} l’anno.`,
    scenarioClosing,
  ].join(" ")
}
