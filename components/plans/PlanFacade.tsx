"use client"

import Image from "next/image"

import { type Floor, type Home, band, floors, flight, planImage, summary } from "@/lib/seccheto-plans"
import styles from "./plans.module.css"

type Props = { home: Home; hover?: Floor; onHover: (floor?: Floor) => void; onEnter: (floor: Floor) => void }

// The flights are fetched while the visitor looks at the facade, the floor pointed at first.
const warmed = new Set<string>()
export async function warm(src: string) {
  if (warmed.has(src)) return
  warmed.add(src)
  await fetch(src).then(response => response.arrayBuffer()).catch(() => warmed.delete(src))
}

/** The floors drawn on the dusk facade: pointing lights one up, a click flies into it. */
export function PlanBands({ home, hover, onHover, onEnter }: Props) {
  // The same floors are buttons in the caption for keyboards and screen readers.
  return <svg className={styles.bands} viewBox="0 0 1 1" preserveAspectRatio="none" aria-hidden="true">
    {floors.map(({ id, label }) => {
      const points = band(home, id).map(p => p.join(",")).join(" ")
      const point = () => { onHover(id); void warm(flight(home, id)) }
      return <polygon key={`${home}-${id}`} points={points} className={styles.band} data-on={hover === id}
        onPointerEnter={point} onPointerLeave={() => onHover(undefined)} onClick={() => onEnter(id)}>
        <title>{label}</title>
      </polygon>
    })}
  </svg>
}

/** Over the facade: where you are, and the floor you point at as a card, like the reference. */
export function PlanFacade({ home, hover, onHover, onEnter }: Props) {
  const all = summary(home)
  const total = all.reduce((sum, f) => sum + f.area, 0)
  const shown = all.find(f => f.id === hover)
  return <>
    <div className={styles.caption}>
      <p className={styles.captionTitle}>Esplora la villa di tipo{"\u00a0"}{home}</p>
      <p className={styles.captionMeta}>Tocca un piano per entrare: sono {total} m² interni in tutto.</p>
      <div className={styles.floorKeys} tabIndex={-1} data-arrivo role="group" aria-label="Scegli il piano">
        {all.map(f => <button key={f.id} type="button" data-on={hover === f.id}
          onPointerEnter={() => { onHover(f.id); void warm(flight(home, f.id)) }} onPointerLeave={() => onHover(undefined)}
          onClick={() => onEnter(f.id)}>{f.label}</button>)}
      </div>
    </div>
    {shown && <button type="button" className={styles.card} key={shown.id} onClick={() => onEnter(shown.id)}
      onPointerEnter={() => onHover(shown.id)} onPointerLeave={() => onHover(undefined)}>
      <span className={styles.cardThumb}>
        <Image src={planImage(home, shown.id, "sera", true)} alt="" fill unoptimized sizes="260px" />
      </span>
      <span className={styles.cardText}>
        <strong>{shown.label}</strong>
        <small>{shown.names.slice(0, 4).join(", ")}. {shown.area} m² interni</small>
      </span>
    </button>}
  </>
}
