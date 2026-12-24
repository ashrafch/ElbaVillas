"use client"

import Image from "next/image"
import { ArrowLeft, ArrowRight, X } from "lucide-react"
import { useEffect, useRef, useState } from "react"

import { useOverlay } from "@/components/motion/use-overlay"
import type { Room } from "@/lib/seccheto-plans"
import styles from "./plans.module.css"

// The AI panoramas hold up to about 35° above and below the horizon; past that the equirect poles smear.
const maxPitch = .6

type Props = { room: Room; rooms: Room[]; onClose: () => void; onMove: (room: Room) => void }

/** 360° view of one room in a card over the plan, with a compass that follows the gaze. */
export function PlanPanorama({ room, rooms, onClose, onMove }: Props) {
  const dialog = useRef<HTMLDialogElement>(null)
  const host = useRef<HTMLDivElement>(null)
  const needle = useRef<SVGGElement>(null)
  const degrees = useRef<HTMLSpanElement>(null)
  const [state, setState] = useState<"loading" | "ready" | "failed">("loading")
  const view = room.view!
  useOverlay(dialog, onClose)
  const index = rooms.findIndex(r => r.id === room.id)
  useEffect(() => {
    const modal = dialog.current
    if (!modal) return
    const previous = document.activeElement as HTMLElement | null
    modal.showModal()
    return () => { modal.close(); previous?.focus({ preventScroll: true }) }
  }, [])
  useEffect(() => {
    const el = host.current
    if (!el) return
    setState("loading")
    let active = true
    let cleanup = () => {}
    import("three").then(async T => {
      const texture = await new T.TextureLoader().loadAsync(view.src)
      if (!active) { texture.dispose(); return }
      const renderer = new T.WebGLRenderer({ antialias: false })
      const world = new T.Scene()
      texture.colorSpace = T.SRGBColorSpace
      texture.mapping = T.EquirectangularReflectionMapping
      world.background = texture
      const camera = new T.PerspectiveCamera(72, 1, .1, 10)
      renderer.setPixelRatio(Math.min(1.7, devicePixelRatio))
      el.appendChild(renderer.domElement)
      // Cycles puts the optical axis of the pose at u = .5, which is yaw -π/2 here.
      let yaw = -Math.PI / 2, pitch = 0, lastX = 0, lastY = 0
      const draw = () => {
        camera.rotation.order = "YXZ"
        camera.rotation.set(pitch, yaw, 0)
        renderer.render(world, camera)
        const heading = ((view.heading - T.MathUtils.radToDeg(yaw + Math.PI / 2)) % 360 + 360) % 360
        needle.current?.setAttribute("transform", `rotate(${heading} 30 30)`)
        if (degrees.current) degrees.current.textContent = `${Math.round(heading)}°`
      }
      const resize = new ResizeObserver(() => {
        renderer.setSize(el.clientWidth, el.clientHeight)
        camera.aspect = el.clientWidth / Math.max(1, el.clientHeight)
        camera.updateProjectionMatrix(); draw()
      })
      resize.observe(el)
      const down = (e: PointerEvent) => { el.setPointerCapture(e.pointerId); lastX = e.clientX; lastY = e.clientY }
      const move = (e: PointerEvent) => {
        if (!el.hasPointerCapture(e.pointerId)) return
        yaw += (e.clientX - lastX) * .004
        pitch = T.MathUtils.clamp(pitch + (e.clientY - lastY) * .004, -maxPitch, maxPitch)
        lastX = e.clientX; lastY = e.clientY; draw()
      }
      const key = (e: KeyboardEvent) => {
        if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return
        e.preventDefault(); yaw += e.key === "ArrowLeft" ? .14 : -.14; draw()
      }
      el.addEventListener("pointerdown", down); el.addEventListener("pointermove", move)
      el.addEventListener("keydown", key)
      setState("ready")
      cleanup = () => {
        el.removeEventListener("pointerdown", down); el.removeEventListener("pointermove", move)
        el.removeEventListener("keydown", key); resize.disconnect()
        texture.dispose(); renderer.dispose(); renderer.forceContextLoss(); renderer.domElement.remove()
      }
    }).catch(() => { if (active) setState("failed") })
    return () => { active = false; cleanup() }
  }, [view.src, view.heading])
  const step = (by: number) => onMove(rooms[(index + by + rooms.length) % rooms.length])
  return <dialog ref={dialog} className={styles.panorama} onCancel={onClose} aria-label={`Vista a 360°: ${room.name}`}
    onClick={e => { if (e.target === e.currentTarget) onClose() }}>
    <div className={styles.panoramaCard}>
      <div ref={host} tabIndex={0} className={styles.panoramaView}
        aria-label="Vista a 360°. Trascina o usa le frecce sinistra e destra per guardarti intorno." />
      {state !== "ready" && <Image src={view.poster} alt={view.title} fill unoptimized sizes="90vw" className={styles.panoramaPoster} />}
      <div className={styles.compass} aria-hidden="true">
        <svg viewBox="0 0 60 60"><circle cx="30" cy="30" r="27" />
          <g ref={needle}><path d="M30 30 L22 6 A26 26 0 0 1 38 6 Z" /></g><text x="30" y="11">N</text></svg>
        <span><span ref={degrees}>{Math.round(view.heading)}°</span><small>orientamento</small></span>
      </div>
      <button type="button" className={styles.close} onClick={onClose} aria-label="Chiudi la vista a 360°"><X size={18} /></button>
      <div className={styles.panoramaFoot}>
        <div><small>{room.floor === "terra" ? "Piano terra" : "Primo piano"}</small>
          <strong>{room.name}</strong>{room.area > 0 && <span>{room.area.toLocaleString("it-IT")} m²{room.indicative && ", uso indicativo"}</span>}</div>
        <p>{state === "failed" ? "Vista fissa dell’ambiente" : state === "loading" ? "Caricamento…" : "Trascina per guardarti intorno. Gli arredi sono indicativi."}</p>
        {rooms.length > 1 && <div className={styles.steps}>
          <button type="button" onClick={() => step(-1)} aria-label="Ambiente precedente"><ArrowLeft size={16} /></button>
          <button type="button" onClick={() => step(1)} aria-label="Ambiente successivo"><ArrowRight size={16} /></button>
        </div>}
      </div>
    </div>
  </dialog>
}
