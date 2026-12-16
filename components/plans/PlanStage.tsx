"use client"

import Image from "next/image"
import { Rotate3D } from "lucide-react"

import { type Floor, type Home, type Room, planImage } from "@/lib/seccheto-plans"
import styles from "./plans.module.css"

type Props = {
  home: Home; floor: Floor; light: number; rooms: Room[]; active?: string
  onActive: (id?: string) => void; onOpen: (room: Room) => void
}

/** Rendered plan seen from above, with the surveyed rooms and their numbers. */
export function PlanStage({ home, floor, light, rooms, active, onActive, onOpen }: Props) {
  const current = rooms.find(r => r.id === active)
  const mask = `piano-${home}-${floor}`
  return <div className={styles.plan} key={`${home}-${floor}`} data-floor={floor}>
    <picture>
      <source media="(max-width: 760px)" srcSet={planImage(home, floor, "giorno", true)} />
      <Image src={planImage(home, floor, "giorno")} alt={`Pianta del ${floor === "terra" ? "piano terra" : "primo piano"}, casa tipo ${home}, vista dall’alto con gli arredi`}
        fill unoptimized sizes="(min-width: 1100px) 900px, 100vw" priority={floor === "terra"} />
    </picture>
    {light > 0 && <picture className={styles.evening} style={{ opacity: light / 100 }}>
      <source media="(max-width: 760px)" srcSet={planImage(home, floor, "sera", true)} />
      <Image src={planImage(home, floor, "sera")} alt="" fill unoptimized sizes="(min-width: 1100px) 900px, 100vw" />
    </picture>}
    <svg className={styles.rooms} viewBox="0 0 1000 1000" aria-hidden="true">
      <defs>
        <mask id={mask}>
          <rect width="1000" height="1000" fill="white" />
          {rooms.map(r => r.outline && <path key={r.id} d={r.outline} fill="black" />)}
        </mask>
      </defs>
      <rect width="1000" height="1000" className={styles.surround} mask={`url(#${mask})`} />
      {rooms.map(r => r.outline && <path key={r.id} d={r.outline} className={styles.room}
        data-active={active === r.id} data-terrace={r.terrace}
        onPointerEnter={() => onActive(r.id)} onPointerLeave={() => onActive(undefined)}
        onClick={() => onOpen(r)} />)}
    </svg>
    {rooms.map(r => <button key={r.id} type="button" className={styles.spot} data-view={Boolean(r.view)}
      data-active={active === r.id} style={{ left: `${r.x * 100}%`, top: `${r.y * 100}%` }}
      aria-label={`${r.number} · ${r.name}${r.area ? `, ${r.area} metri quadri` : ""}${r.view ? ", apri la vista a 360°" : ""}`}
      onPointerEnter={() => onActive(r.id)} onPointerLeave={() => onActive(undefined)}
      onFocus={() => onActive(r.id)} onBlur={() => onActive(undefined)} onClick={() => onOpen(r)}>
      {r.view ? <Rotate3D size={14} aria-hidden="true" /> : null}<span>{r.number}</span>
    </button>)}
    {current && <div className={styles.preview} role="status"
      style={{ left: `${current.x * 100}%`, top: `${current.y * 100}%` }} data-side={current.y < .35 ? "below" : "above"}>
      {current.view && <span className={styles.thumb}><Image src={current.view.poster} alt="" fill unoptimized sizes="180px" /></span>}
      <span className={styles.previewText}>
        <strong>{current.number} · {current.name}</strong>
        <small>{current.area ? `${current.area} m²` : "Punto di vista"}{current.indicative ? " · destinazione indicativa" : ""}</small>
        <em>{current.view ? "360° · trascina per esplorare" : "Vista immersiva in preparazione"}</em>
      </span>
    </div>}
  </div>
}
