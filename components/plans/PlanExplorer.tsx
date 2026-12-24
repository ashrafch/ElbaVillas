"use client"

import { ArrowLeft, Box, Moon, Rotate3D, Sun } from "lucide-react"
import { type CSSProperties, useEffect, useMemo, useRef, useState } from "react"

import { SecchetoModel } from "@/components/masterplan/SecchetoModel"
import { type Floor, type Home, type Room, flight, floors, planHomeEvent, roomsOf } from "@/lib/seccheto-plans"
import { PlanBands, PlanFacade, warm } from "./PlanFacade"
import { PlanFrame } from "./PlanFrame"
import { PlanPanorama } from "./PlanPanorama"
import { PlanStage } from "./PlanStage"
import { useHandoff } from "./use-handoff"
import styles from "./plans.module.css"

const floorLabel: Record<Floor, string> = { terra: "Piano terra", primo: "Primo piano" }
// facade → "in" (the Blender flight into a floor) → plan; "out" flies back to the facade.
type Scene = "facade" | "in" | "out" | "plan"

/** One continuous shot: dusk facade, point at a floor, fly into its plan, rooms in 360°. */
export function PlanExplorer() {
  const [home, setHome] = useState<Home>("D")
  const [floor, setFloor] = useState<Floor>("terra")
  const [scene, setScene] = useState<Scene>("facade")
  const [hover, setHover] = useState<Floor>()
  const [light, setLight] = useState(100)
  const [active, setActive] = useState<string>()
  const [open, setOpen] = useState<Room>()
  const [model, setModel] = useState(false)
  const { ref, waiting } = useHandoff<HTMLDivElement>(() => {
    setScene("facade"); setActive(undefined); setOpen(undefined)
  })
  const rooms = useMemo(() => roomsOf(home), [home])
  const withViews = rooms.filter(r => r.view)
  const shown = rooms.filter(r => r.floor === floor)
  const total = shown.filter(r => !r.terrace).reduce((sum, r) => sum + r.area, 0)
  const flying = scene === "in" || scene === "out"
  const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches
  useEffect(() => {
    // The hero names the home it visited: only another home restarts on its facade.
    const choose = (event: Event) => {
      const next = (event as CustomEvent<Home>).detail
      if ((next === "D" || next === "E") && next !== home) { setHome(next); setScene("facade"); setActive(undefined) }
    }
    window.addEventListener(planHomeEvent, choose)
    return () => window.removeEventListener(planHomeEvent, choose)
  }, [home])
  // Facade on screen: have its two flights ready before the click, one after the other.
  useEffect(() => {
    if (waiting || scene !== "facade" || calm()) return
    let left = false
    const timer = window.setTimeout(async () => {
      for (const { id } of floors) if (!left) await warm(flight(home, id))
    }, 300)
    return () => { left = true; window.clearTimeout(timer) }
  }, [waiting, scene, home])
  // The control that starts a flight goes away with it: on landing the focus moves to what replaced it.
  const travelled = useRef(false)
  useEffect(() => {
    if (!travelled.current || (scene !== "plan" && scene !== "facade")) return
    travelled.current = false
    if (document.activeElement === document.body) ref.current?.querySelector<HTMLElement>("[data-arrivo]")?.focus({ preventScroll: true })
  }, [scene, ref])
  function enter(next: Floor) {
    setActive(undefined); setHover(undefined)
    setFloor(next)
    if (scene === "plan") return  // the other floor of the same top view fades in
    setLight(100)  // the flight lands at dusk, like the facade
    travelled.current = true
    setScene(calm() ? "plan" : "in")
  }
  function back() {
    setActive(undefined)
    travelled.current = true
    setScene(calm() ? "facade" : "out")
  }
  function chooseHome(next: Home) {
    setHome(next); setActive(undefined)
    if (scene === "plan") setScene("facade")
  }
  function openRoom(room: Room) {
    if (room.view) setOpen(room)
    else setActive(room.id)
  }
  return <div ref={ref} className={styles.explorer} data-handoff={waiting ? "waiting" : "in"} data-scene={scene} data-light={light > 50 ? "sera" : "giorno"}>
    <div className={styles.stage}>
      <PlanFrame home={home} floor={floor} light={light} scene={scene}
        onLanded={() => setScene(scene === "in" ? "plan" : "facade")}>
        {scene === "facade" && <PlanBands home={home} hover={hover} onHover={setHover} onEnter={enter} />}
        {scene === "plan" && <PlanStage home={home} floor={floor} rooms={shown} active={active}
          onActive={setActive} onOpen={openRoom} />}
      </PlanFrame>
      <div className={styles.veil} />
    </div>
    <div className={styles.bar}>
      <div className={styles.crumb}>
        <h2 id="titolo-piante">Le piante</h2>
        <p>Tipo {home}, {(scene === "facade" || scene === "out" ? "Facciata" : floorLabel[floor]).toLowerCase()}
          {scene === "plan" && <span className={styles.onlySmall}>, {total.toFixed(0)} m² interni. Superfici dal modello dello studio</span>}</p>
      </div>
      <div className={styles.controls}>
        <div className={styles.segment} role="group" aria-label="Scegli la casa">
          {(["D", "E"] as const).map(h => <button key={h} type="button" aria-pressed={home === h} disabled={flying}
            onClick={() => chooseHome(h)}>Tipo {h}</button>)}
        </div>
        {scene !== "facade" && scene !== "out" && <div className={styles.segment} role="group" aria-label="Scegli il piano">
            <button type="button" onClick={back} disabled={flying}><ArrowLeft size={14} aria-hidden="true" /> Facciata</button>
            {floors.map(f => <button key={f.id} type="button" aria-pressed={floor === f.id} disabled={flying}
              onClick={() => enter(f.id)}>{f.label}</button>)}
          </div>}
        <button type="button" className={styles.pill} onClick={() => setModel(true)}><Box size={16} aria-hidden="true" /> Modello 3D</button>
      </div>
    </div>
    {scene === "facade" && <PlanFacade home={home} hover={hover} onHover={setHover} onEnter={enter} />}
    {scene === "plan" && <>
      <button type="button" className={styles.back} onClick={back}><ArrowLeft size={16} aria-hidden="true" /> Torna alla facciata</button>
      <label className={styles.light}>
        <Sun size={16} aria-hidden="true" /><span className="sr-only">Luce dal giorno alla sera</span>
        <input type="range" className="cursore" style={{ "--pct": `${light}%` } as CSSProperties} min={0} max={100} value={light} onChange={e => setLight(Number(e.target.value))}
          aria-valuetext={light < 34 ? "Giorno" : light < 67 ? "Tramonto" : "Sera"} />
        <Moon size={16} aria-hidden="true" />
      </label>
      <aside className={styles.list} key={`${home}-${floor}`} aria-label={`Ambienti del ${floorLabel[floor].toLowerCase()}`}>
        <p className={styles.overline}>{floorLabel[floor]}, {total.toFixed(0)} m² interni</p>
        <ol>
          {shown.map(r => <li key={r.id}>
            <button type="button" data-active={active === r.id} onPointerEnter={() => setActive(r.id)}
              onPointerLeave={() => setActive(undefined)} onFocus={() => setActive(r.id)} onClick={() => openRoom(r)}>
              <span className={styles.number}>{r.number}</span>
              <span className={styles.name}>{r.name}{r.indicative && <small> (indicativa)</small>}</span>
              <span className={styles.area}>{r.area ? `${r.area.toLocaleString("it-IT")} m²` : ""}</span>
              {r.view && <Rotate3D size={15} aria-label="vista a 360°" />}
            </button>
          </li>)}
        </ol>
        <p className={styles.note}>Superfici dal modello 3D dello studio, al netto dei muri. Dove leggi «indicativa», uso della stanza e arredo sono una proposta.</p>
      </aside>
    </>}
    {open && <PlanPanorama room={open} rooms={withViews} onClose={() => setOpen(undefined)} onMove={setOpen} />}
    {model && <SecchetoModel initial={home} onClose={() => setModel(false)} />}
  </div>
}
