"use client"

import Image from "next/image"
import { Rotate3D } from "lucide-react"

import { type Floor, type Home, type Room } from "@/lib/seccheto-plans"
import styles from "./plans.module.css"

type Props = {
  home: Home; floor: Floor; rooms: Room[]; active?: string
  onActive: (id?: string) => void; onOpen: (room: Room) => void
}

/** Over the plan square of the top view: the surveyed rooms, their numbers and previews. */
export function PlanStage({ home, floor, rooms, active, onActive, onOpen }: Props) {
  const current = rooms.find(r => r.id === active)
  const mask = `piano-${home}-${floor}`
  return <div className={styles.plan} tabIndex={-1} role="group" data-arrivo aria-label={`Ambienti del ${floor === "terra" ? "piano terra" : "primo piano"}`} key={`${home}-${floor}`} data-floor={floor}>
    <svg className={styles.rooms} viewBox="0 0 1000 1000" aria-hidden="true">
      <defs>
        <mask id={mask}>
          <rect x="-1500" y="-200" width="4000" height="1400" fill="white" />
          {rooms.map(r => r.outline && <path key={r.id} d={r.outline} fill="black" />)}
        </mask>
      </defs>
      <rect x="-1500" y="-200" width="4000" height="1400" className={styles.surround} mask={`url(#${mask})`} />
      {rooms.map(r => r.outline && <path key={r.id} d={r.outline} className={styles.room}
        data-active={active === r.id} data-terrace={r.terrace}
        onPointerEnter={() => onActive(r.id)} onPointerLeave={() => onActive(undefined)}
        onClick={() => onOpen(r)} />)}
    </svg>
    {rooms.map(r => <button key={r.id} type="button" className={styles.spot} data-view={Boolean(r.view)}
      data-active={active === r.id} style={{ left: `${r.x * 100}%`, top: `${r.y * 100}%` }}
      aria-label={`${r.number}, ${r.name}${r.area ? `, ${r.area.toLocaleString("it-IT")} metri quadri` : ""}${r.view ? ", apri la vista a 360°" : ""}`}
      onPointerEnter={() => onActive(r.id)} onPointerLeave={() => onActive(undefined)}
      onFocus={() => onActive(r.id)} onBlur={() => onActive(undefined)} onClick={() => onOpen(r)}>
      {r.view ? <Rotate3D size={14} aria-hidden="true" /> : null}<span>{r.number}</span>
    </button>)}
    {current && <div className={styles.preview} role="status"
      style={{ left: `${current.x * 100}%`, top: `${current.y * 100}%` }} data-side={current.y < .35 ? "below" : "above"}>
      {current.view && <span className={styles.thumb}><Image src={current.view.poster} alt="" fill unoptimized sizes="180px" /></span>}
      <span className={styles.previewText}>
        <strong>{current.name}</strong>
        <small>{current.area ? `${current.area.toLocaleString("it-IT")} m²` : "Punto di vista"}{current.indicative ? ", destinazione indicativa" : ""}</small>
        <em>{current.view ? "Aprila a 360°" : "Senza vista a 360°"}</em>
      </span>
    </div>}
  </div>
}
