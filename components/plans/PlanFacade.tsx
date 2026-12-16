"use client"

import Image from "next/image"
import { ArrowRight, Rotate3D } from "lucide-react"

import { type Floor, type Home, type Room, cutaway, summary } from "@/lib/seccheto-plans"
import styles from "./plans.module.css"

type Props = {
  home: Home; rooms: Room[]; leaving: boolean
  onHome: (home: Home) => void; onFloor: (floor: Floor) => void; onOpen: (room: Room) => void
}

/** Over the full-bleed facade: the type, its floors as cards and the rooms that open in 360°. */
export function PlanFacade({ home, rooms, leaving, onHome, onFloor, onOpen }: Props) {
  const floors = summary(home)
  const total = floors.reduce((sum, f) => sum + f.area, 0)
  const views = rooms.filter(r => r.view)
  return <div className={styles.facade} key={home} inert={leaving}>
    <div className={styles.facadeHead}>
      <p className={styles.overline}>Seccheto · Isola d’Elba</p>
      <p className={styles.facadeTitle}>Esplora la casa <em>tipo {home}</em></p>
      <p className={styles.facadeMeta}>{floors.length} piani · circa {total} m² interni · {views.length} ambienti a 360°</p>
      <div className={styles.villas} role="group" aria-label="Scegli la villa">
        {(["D", "E"] as const).map(h => <button key={h} type="button" aria-pressed={home === h}
          onClick={() => onHome(h)}>Villa tipo {h}</button>)}
      </div>
    </div>
    <ul className={styles.floorCards} aria-label="Scegli il piano">
      {floors.map((f, n) => <li key={f.id} style={{ animationDelay: `${.25 + n * .12}s` }}>
        <button type="button" onClick={() => onFloor(f.id)}>
          <span className={styles.floorThumb}>
            <Image src={cutaway(home, f.id, "giorno", true)} alt="" fill unoptimized sizes="240px" />
          </span>
          <span className={styles.floorText}>
            <small>{String(n).padStart(2, "0")} · {f.area} m²</small>
            <strong>{f.label}</strong>
            <span>{f.names.slice(0, 4).join(" · ")}</span>
          </span>
          <ArrowRight size={18} aria-hidden="true" />
        </button>
      </li>)}
    </ul>
    <ul className={styles.strip} aria-label="Ambienti con vista a 360°">
      {views.map(r => <li key={r.id}>
        <button type="button" onClick={() => onOpen(r)}>
          <span className={styles.thumb}><Image src={r.view!.poster} alt="" fill unoptimized sizes="120px" /></span>
          <span><small><Rotate3D size={11} aria-hidden="true" /> {r.floor === "terra" ? "Piano terra" : "Primo piano"}</small>{r.name}</span>
        </button>
      </li>)}
    </ul>
  </div>
}
