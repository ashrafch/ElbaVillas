"use client"

import { type CSSProperties, useEffect, useRef, useState } from "react"
import { useOverlay } from "@/components/motion/use-overlay"

type Building = "D" | "E"

export function SecchetoModel({ initial, onClose }: { initial: Building; onClose: () => void }) {
  const host = useRef<HTMLDivElement>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  useOverlay(dialog, onClose)
  const [selected, select] = useState(initial)
  const [openRoof, setRoof] = useState(false)
  const [state, setState] = useState("loading")
  const [approach, setApproach] = useState(0)
  const update = useRef<(value: Building, open: boolean) => void>(undefined)
  const travel = useRef<(value: number, building: Building) => void>(undefined)
  useEffect(() => { update.current?.(selected, openRoof) }, [selected, openRoof])
  useEffect(() => {
    const element = host.current
    const modal = dialog.current
    if (!element || !modal) return
    const previous = document.activeElement as HTMLElement | null
    modal.showModal()
    let active = true
    let dispose = () => {}
    Promise.all([import("three"), import("three/addons/loaders/GLTFLoader.js"),
      import("three/addons/controls/OrbitControls.js"), import("three/addons/libs/meshopt_decoder.module.js")])
      .then(async ([T, { GLTFLoader }, { OrbitControls }, { MeshoptDecoder }]) => {
        if (!active) return
        const renderer = new T.WebGLRenderer({ antialias: true })
        renderer.setPixelRatio(Math.min(1.7, devicePixelRatio))
        renderer.outputColorSpace = T.SRGBColorSpace
        const scene = new T.Scene()
        scene.background = new T.Color("#cdd4c6")
        scene.add(new T.HemisphereLight("#fff5df", "#758783", 2.2))
        const sun = new T.DirectionalLight("#ffe5bd", 2.5)
        sun.position.set(-45,80,40)
        scene.add(sun)
        const camera = new T.PerspectiveCamera(42,1,.1,600)
        const controls = new OrbitControls(camera, renderer.domElement)
        controls.minDistance=2; controls.maxDistance=280; controls.maxPolarAngle=Math.PI*.49
        element.appendChild(renderer.domElement)
        const draw = () => renderer.render(scene,camera)
        controls.addEventListener("change",draw)
        const resize = new ResizeObserver(() => {
          renderer.setSize(element.clientWidth,element.clientHeight)
          camera.aspect = element.clientWidth/Math.max(1,element.clientHeight)
          camera.updateProjectionMatrix(); draw()
        })
        resize.observe(element)
        const release = (node: import("three").Object3D) => node.traverse(obj => {
          if (obj instanceof T.Mesh) { obj.geometry.dispose(); for (const m of [obj.material].flat()) m.dispose() }
        })
        let frame = 0
        const stopFlight = () => cancelAnimationFrame(frame)
        controls.addEventListener("start",stopFlight)
        function orbitKey(e: KeyboardEvent) {
          if (!["ArrowLeft","ArrowRight","ArrowUp","ArrowDown","+","-"].includes(e.key)) return
          e.preventDefault()
          stopFlight()
          const offset = new T.Spherical().setFromVector3(camera.position.clone().sub(controls.target))
          if (e.key === "ArrowLeft") offset.theta -= .12
          if (e.key === "ArrowRight") offset.theta += .12
          if (e.key === "ArrowUp") offset.phi -= .09
          if (e.key === "ArrowDown") offset.phi += .09
          if (e.key === "+") offset.radius *= .88
          if (e.key === "-") offset.radius /= .88
          camera.position.setFromSpherical(offset.makeSafe()).add(controls.target)
          controls.update()
        }
        element.addEventListener("keydown",orbitKey)
        dispose = () => { stopFlight(); element.removeEventListener("keydown",orbitKey); resize.disconnect(); controls.dispose(); release(scene); renderer.dispose(); renderer.domElement.remove() }
        const gltf = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync("/seccheto/modello.glb")
        if (!active) { release(gltf.scene); return }
        scene.add(gltf.scene)
        function poses(value: Building) {
          const portrait = Math.max(1, 1/camera.aspect)
          const target = new T.Vector3(value === "D" ? -11 : 15, 8, value === "D" ? 31 : 29)
          return {
            target, wide: new T.Vector3(-65,45,59).sub(new T.Vector3(1,6,29)).multiplyScalar(portrait).add(new T.Vector3(1,6,29)),
            facade: new T.Vector3(value === "D" ? -13 : 14,3,33).multiplyScalar(portrait).add(target),
          }
        }
        travel.current = (progress, value) => {
          stopFlight()
          const p = progress/100
          const { wide, facade, target } = poses(value)
          controls.target.lerpVectors(new T.Vector3(1,6,29), target, p)
          camera.position.lerpVectors(wide,facade,p)
          camera.position.y += 6 * Math.sin(p * Math.PI)
          controls.update(); draw()
        }
        update.current = (value, open) => {
          stopFlight()
          for (const id of ["D","E"]) {
            const roof = gltf.scene.getObjectByName(id+"-tetto")
            if (roof) roof.visible = !(open && value === id)
          }
          const { target, facade } = poses(value)
          const end = open ? new T.Vector3(0,36,5).multiplyScalar(Math.max(1,1/camera.aspect)).add(target) : facade
          const start = camera.position.clone(), origin = controls.target.clone()
          const began = performance.now(), reduced = matchMedia("(prefers-reduced-motion: reduce)").matches
          const step = (now: number) => {
            const t = reduced ? 1 : Math.max(0,Math.min(1,(now-began)/900)), eased = t*t*(3-2*t)
            controls.target.lerpVectors(origin,target,eased)
            camera.position.lerpVectors(start,end,eased)
            controls.update(); draw()
            if (t<1) frame = requestAnimationFrame(step)
          }
          frame=requestAnimationFrame(step)
        }
        travel.current(0, initial)
        setState("ready")
      }).catch(() => { if (active) setState("failed") })
    return () => { active=false; dispose(); update.current=undefined; travel.current=undefined; modal.close(); previous?.focus({preventScroll:true}) }
  }, [initial])
  return <dialog ref={dialog} onCancel={onClose} aria-label="Modello 3D di Seccheto"
    className="fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none bg-granito-2">
    <div tabIndex={0} role="group" aria-label="Vista 3D. Frecce per ruotare, più e meno per lo zoom." className="h-full w-full touch-none" ref={host} />
    <button className="btn btn-luce absolute top-4 right-4" onClick={onClose}>Chiudi</button>
    <div className="absolute inset-x-0 bottom-5 mx-auto w-fit max-w-[95vw] rounded-xl bg-mare p-4 text-center text-sm text-granito">
      {state === "ready" ? <><div className="mb-1">Trascina per ruotare. Pizzica o usa la rotella per avvicinarti.</div>
        <label className="mb-2 flex items-center justify-center gap-3 text-sm">Vista aerea
          <input type="range" className="cursore" style={{ "--pct": `${approach}%` } as CSSProperties} min="0" max="100" value={approach} disabled={openRoof} aria-label="Avvicinamento alla facciata"
            onChange={e=>{ const next=Number(e.target.value); setApproach(next); travel.current?.(next,selected) }} /> Facciata
        </label>
        {(["D","E"] as const).map(v=><button key={v} onClick={()=>{ select(v); setApproach(100); if(v===selected) update.current?.(v, openRoof) }} aria-pressed={selected === v}
          className="mr-1 min-h-11 rounded-lg border border-granito/40 px-4 aria-pressed:bg-granito aria-pressed:text-mare">Tipo {v}</button>)}
        <button onClick={()=>{setApproach(100); setRoof(!openRoof)}} className="min-h-11 rounded-lg border border-granito/40 px-4">{openRoof ? "Rimetti il tetto" : "Apri il tetto"}</button></>
        : state === "loading" ? "Caricamento del modello…" : "Modello 3D non disponibile. Puoi proseguire con le viste della visita."}
    </div>
  </dialog>
}
