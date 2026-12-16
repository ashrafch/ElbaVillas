"use client"

import Image from "next/image"
import { ArrowRight } from "lucide-react"

import { type Floor, type Home, type Room, facade } from "@/lib/seccheto-plans"
import styles from "./plans.module.css"

type Props = { home: Home; rooms: Room[]; onOpen: (room: Room) => void; onFloor: (floor: Floor) => void }

/** The arrival: the facade of the type, then the rooms that open in 360°. */
export function PlanArrival({ home, rooms, onOpen, onFloor }: Props) {
  const views = rooms.filter(r => r.view)
  return <div className={styles.arrival} key={home}>
    <picture>
      <source media="(orientation: portrait)" srcSet={facade(home).replace(".jpg", "-verticale.jpg")} />
      <Image src={facade(home)} alt={`Facciata della casa tipo ${home} a Seccheto`} fill unoptimized sizes="100vw" />
    </picture>
    <div className={styles.arrivalShade} />
    <div className={styles.arrivalBody}>
      <p className={styles.overline}>Arrivo · Tipo {home}</p>
      <p className={styles.arrivalTitle}>Esplora la casa</p>
      <button type="button" className={styles.enter} onClick={() => onFloor("terra")}>
        Entra al piano terra <ArrowRight size={16} aria-hidden="true" />
      </button>
      <ul className={styles.strip} aria-label="Ambienti con vista a 360°">
        {views.map(r => <li key={r.id}>
          <button type="button" onClick={() => onOpen(r)}>
            <span className={styles.thumb}><Image src={r.view!.poster} alt="" fill unoptimized sizes="160px" /></span>
            <span><small>{r.number} · {r.floor === "terra" ? "Piano terra" : "Primo piano"}</small>{r.name}</span>
          </button>
        </li>)}
      </ul>
    </div>
  </div>
}
