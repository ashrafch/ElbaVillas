"use client"

import { Box, Moon, Rotate3D, Sun } from "lucide-react"
import { useEffect, useMemo, useRef, useState } from "react"

import { SecchetoModel } from "@/components/masterplan/SecchetoModel"
import { type Floor, type Home, type Room, type View, floors, planHomeEvent, roomsOf } from "@/lib/seccheto-plans"
import { PlanBackdrop } from "./PlanBackdrop"
import { PlanFacade } from "./PlanFacade"
import { PlanPanorama } from "./PlanPanorama"
import { PlanStage } from "./PlanStage"
import styles from "./plans.module.css"

const viewLabel: Record<View, string> = { facciata: "Facciata", terra: "Piano terra", primo: "Primo piano" }
// facade → cut (the camera pushes into the home cut open) → plan (it tilts down to the top view).
type Scene = "facade" | "cut" | "plan"
const beat = { toPlan: 1150, toFacade: 700 }

/** Explorer of the D and E homes: facade, a cutaway and plan per floor, 360° rooms, light. */
export function PlanExplorer() {
  const [home, setHome] = useState<Home>("D")
  const [floor, setFloor] = useState<Floor>("terra")
  const [scene, setScene] = useState<Scene>("facade")
  const [entry, setEntry] = useState<"tilt" | "swap">("tilt")
  // While the cutaway is on screen, the side the visitor comes from fades out over it.
  const [leaving, setLeaving] = useState<Scene>("facade")
  const [light, setLight] = useState(0)
  const [active, setActive] = useState<string>()
  const [open, setOpen] = useState<Room>()
  const [model, setModel] = useState(false)
  const timer = useRef(0)
  const rooms = useMemo(() => roomsOf(home), [home])
  const withViews = rooms.filter(r => r.view)
  const shown = rooms.filter(r => r.floor === floor)
  const total = shown.filter(r => !r.terrace).reduce((sum, r) => sum + r.area, 0)
  const view: View = scene === "facade" ? "facciata" : floor
  useEffect(() => {
    const choose = (event: Event) => {
      const next = (event as CustomEvent<Home>).detail
      if (next === "D" || next === "E") { setHome(next); go("facciata") }
    }
    window.addEventListener(planHomeEvent, choose)
    return () => window.removeEventListener(planHomeEvent, choose)
  })
  useEffect(() => () => window.clearTimeout(timer.current), [])
  function after(ms: number, next: Scene) {
    window.clearTimeout(timer.current)
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    timer.current = window.setTimeout(() => setScene(next), calm ? 0 : ms)
  }
  function go(next: View) {
    setActive(undefined)
    if (next === "facciata") {
      if (scene !== "facade") { setLeaving(scene); setScene("cut"); after(beat.toFacade, "facade") }
      return
    }
    setFloor(next)
    if (scene === "plan") { setEntry("swap"); return }
    setEntry("tilt"); setLeaving(scene); setScene("cut"); after(beat.toPlan, "plan")
  }
  function chooseHome(next: Home) {
    setHome(next)
    if (scene === "plan") setEntry("swap")
  }
  function openRoom(room: Room) {
    if (room.view) setOpen(room)
    else setActive(room.id)
  }
  return <div className={styles.explorer} data-scene={scene} data-light={light > 50 ? "sera" : "giorno"}>
    <PlanBackdrop home={home} floor={floor} light={scene === "facade" ? 0 : light} />
    <div className={styles.bar}>
      <div className={styles.crumb}>
        <h2 id="titolo-piante">Le piante</h2>
        <p>Seccheto · Tipo {home} · {viewLabel[view]}</p>
      </div>
      <div className={styles.controls}>
        <div className={styles.segment} role="group" aria-label="Scegli la casa">
          {(["D", "E"] as const).map(h => <button key={h} type="button" aria-pressed={home === h}
            onClick={() => chooseHome(h)}>Tipo {h}</button>)}
        </div>
        <div className={styles.segment} role="group" aria-label="Scegli la vista">
          {(["facciata", ...floors.map(f => f.id)] as View[]).map(v => <button key={v} type="button"
            aria-pressed={view === v} onClick={() => go(v)}>{viewLabel[v]}</button>)}
          <button type="button" onClick={() => setModel(true)}><Box size={14} aria-hidden="true" /> 3D</button>
        </div>
      </div>
      <a className={styles.book} href="#contatti">Prenota una visita</a>
    </div>
    <div className={styles.body} data-view={view} data-entry={entry}>
      {(scene === "facade" || leaving === "facade" && scene === "cut") && <PlanFacade home={home} rooms={rooms}
        leaving={scene !== "facade"} onHome={chooseHome} onFloor={go} onOpen={setOpen} />}
      {(scene === "plan" || leaving === "plan" && scene === "cut") && <>
        <div className={styles.canvas}>
          <PlanStage home={home} floor={floor} light={light} rooms={shown} active={active}
            onActive={setActive} onOpen={openRoom} />
          <label className={styles.light}>
            <Sun size={16} aria-hidden="true" /><span className="sr-only">Luce dal giorno alla sera</span>
            <input type="range" min={0} max={100} value={light} onChange={e => setLight(Number(e.target.value))}
              aria-valuetext={light < 34 ? "Giorno" : light < 67 ? "Tramonto" : "Sera"} />
            <Moon size={16} aria-hidden="true" />
          </label>
        </div>
        <aside className={styles.list} key={`${home}-${floor}`} aria-label={`Ambienti del ${viewLabel[floor].toLowerCase()}`}>
          <p className={styles.overline}>{viewLabel[floor]} · {total.toFixed(0)} m² interni</p>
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
        </aside>
      </>}
    </div>
    {open && <PlanPanorama room={open} rooms={withViews} onClose={() => setOpen(undefined)} onMove={setOpen} />}
    {model && <SecchetoModel initial={home} onClose={() => setModel(false)} />}
  </div>
}
