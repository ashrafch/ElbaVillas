"use client"

import { Box, Moon, Rotate3D, Sun } from "lucide-react"
import { useEffect, useMemo, useState } from "react"

import { SecchetoModel } from "@/components/masterplan/SecchetoModel"
import { type Floor, type Home, type Room, type View, floors, planHomeEvent, roomsOf } from "@/lib/seccheto-plans"
import { PlanArrival } from "./PlanArrival"
import { PlanPanorama } from "./PlanPanorama"
import { PlanStage } from "./PlanStage"
import styles from "./plans.module.css"

const viewLabel: Record<View, string> = { arrivo: "Arrivo", terra: "Piano terra", primo: "Primo piano" }

/** Explorer of the D and E homes: arrival, a plan per floor, 360° rooms, light. */
export function PlanExplorer() {
  const [home, setHome] = useState<Home>("D")
  const [view, setView] = useState<View>("terra")
  const [light, setLight] = useState(0)
  const [active, setActive] = useState<string>()
  const [open, setOpen] = useState<Room>()
  const [model, setModel] = useState(false)
  const rooms = useMemo(() => roomsOf(home), [home])
  const withViews = rooms.filter(r => r.view)
  const shown = view === "arrivo" ? [] : rooms.filter(r => r.floor === view)
  const total = shown.filter(r => !r.terrace).reduce((sum, r) => sum + r.area, 0)
  useEffect(() => {
    const choose = (event: Event) => {
      const next = (event as CustomEvent<Home>).detail
      if (next === "D" || next === "E") setHome(next)
    }
    window.addEventListener(planHomeEvent, choose)
    return () => window.removeEventListener(planHomeEvent, choose)
  }, [])
  function openRoom(room: Room) {
    if (room.view) setOpen(room)
    else setActive(room.id)
  }
  return <div className={styles.explorer} data-light={light > 50 ? "sera" : "giorno"}>
    <div className={styles.bar}>
      <div className={styles.crumb}>
        <h2 id="titolo-piante">Le piante</h2>
        <p>Seccheto · Tipo {home} · {viewLabel[view]}</p>
      </div>
      <div className={styles.controls}>
        <div className={styles.segment} role="group" aria-label="Scegli la casa">
          {(["D", "E"] as const).map(h => <button key={h} type="button" aria-pressed={home === h}
            onClick={() => { setHome(h); setActive(undefined) }}>Tipo {h}</button>)}
        </div>
        <div className={styles.segment} role="group" aria-label="Scegli la vista">
          {(["arrivo", ...floors.map(f => f.id)] as View[]).map(v => <button key={v} type="button"
            aria-pressed={view === v} onClick={() => { setView(v); setActive(undefined) }}>{viewLabel[v]}</button>)}
          <button type="button" onClick={() => setModel(true)}><Box size={14} aria-hidden="true" /> 3D</button>
        </div>
      </div>
      <a className={styles.book} href="#contatti">Prenota una visita</a>
    </div>
    <div className={styles.body} data-view={view}>
      <div className={styles.canvas}>
        {view === "arrivo"
          ? <PlanArrival home={home} rooms={rooms} onOpen={setOpen} onFloor={(f: Floor) => setView(f)} />
          : <PlanStage home={home} floor={view} light={light} rooms={shown} active={active}
            onActive={setActive} onOpen={openRoom} />}
        {view !== "arrivo" && <label className={styles.light}>
          <Sun size={16} aria-hidden="true" /><span className="sr-only">Luce dal giorno alla sera</span>
          <input type="range" min={0} max={100} value={light} onChange={e => setLight(Number(e.target.value))}
            aria-valuetext={light < 34 ? "Giorno" : light < 67 ? "Tramonto" : "Sera"} />
          <Moon size={16} aria-hidden="true" />
        </label>}
      </div>
      {view !== "arrivo" && <aside className={styles.list} aria-label={`Ambienti del ${viewLabel[view].toLowerCase()}`}>
        <p className={styles.overline}>{viewLabel[view]} · {total.toFixed(0)} m² interni</p>
        <ol>
          {shown.map(r => <li key={r.id}>
            <button type="button" data-active={active === r.id} onPointerEnter={() => setActive(r.id)}
              onPointerLeave={() => setActive(undefined)} onFocus={() => setActive(r.id)} onClick={() => openRoom(r)}>
              <span className={styles.number}>{r.number}</span>
              <span className={styles.name}>{r.name}{r.indicative && <small> · indicativa</small>}</span>
              <span className={styles.area}>{r.area ? `${r.area} m²` : ""}</span>
              {r.view && <Rotate3D size={15} aria-label="vista a 360°" />}
            </button>
          </li>)}
        </ol>
        <p className={styles.note}>Superfici rilevate dal modello 3D dello studio, al netto dei muri. Negli ambienti «indicativa» arredo e destinazione sono una proposta, da confermare con lo studio.</p>
      </aside>}
    </div>
    {open && <PlanPanorama room={open} rooms={withViews} onClose={() => setOpen(undefined)} onMove={setOpen} />}
    {model && <SecchetoModel initial={home} onClose={() => setModel(false)} />}
  </div>
}
