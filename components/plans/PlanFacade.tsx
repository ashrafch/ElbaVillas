"use client"

import Image from "next/image"
import { ArrowRight } from "lucide-react"

import { type Floor, type Home, band, floors, flight, planImage, summary } from "@/lib/seccheto-plans"
import styles from "./plans.module.css"

type Props = { home: Home; hover?: Floor; onHover: (floor?: Floor) => void; onEnter: (floor: Floor) => void }

// The flight is fetched once the visitor points at a floor, so it starts at once on click.
const warmed = new Set<string>()
function warm(src: string) {
  if (warmed.has(src)) return
  warmed.add(src)
  fetch(src).catch(() => warmed.delete(src))
}

/** The floors drawn on the dusk facade: pointing lights one up, a click flies into it. */
export function PlanBands({ home, hover, onHover, onEnter }: Props) {
  // The same floors are buttons in the caption for keyboards and screen readers.
  return <svg className={styles.bands} viewBox="0 0 1 1" preserveAspectRatio="none" aria-hidden="true">
    {floors.map(({ id, label }) => {
      const points = band(home, id).map(p => p.join(",")).join(" ")
      const point = () => { onHover(id); warm(flight(home, id)) }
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
      <p className={styles.overline}>Seccheto · Isola d’Elba</p>
      <p className={styles.captionTitle}>Esplora la villa <em>tipo {home}</em></p>
      <p className={styles.captionMeta}>{all.length} piani · circa {total} m² interni</p>
      <div className={styles.floorKeys} role="group" aria-label="Scegli il piano">
        {all.map(f => <button key={f.id} type="button" data-on={hover === f.id}
          onPointerEnter={() => { onHover(f.id); warm(flight(home, f.id)) }} onPointerLeave={() => onHover(undefined)}
          onClick={() => onEnter(f.id)}>{f.label} <ArrowRight size={13} aria-hidden="true" /></button>)}
      </div>
    </div>
    {shown && <button type="button" className={styles.card} key={shown.id} onClick={() => onEnter(shown.id)}
      onPointerEnter={() => onHover(shown.id)} onPointerLeave={() => onHover(undefined)}>
      <span className={styles.cardThumb}>
        <Image src={planImage(home, shown.id, "sera", true)} alt="" fill unoptimized sizes="260px" />
      </span>
      <span className={styles.cardText}>
        <strong>{shown.label}</strong>
        <small>{shown.names.slice(0, 4).join(" · ")} · {shown.area} m²</small>
      </span>
      <ArrowRight size={16} aria-hidden="true" />
    </button>}
  </>
}
