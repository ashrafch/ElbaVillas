"use client"

import Image from "next/image"
import { useEffect, useRef, useState } from "react"

import { filmHeightForAspect } from "./seccheto-route"

/** Equirectangular Cycles render. Draw only when the view changes. */
export function SecchetoPov({ src, onClose }: { src: string; onClose: () => void }) {
  const host = useRef<HTMLDivElement>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const close = useRef<HTMLButtonElement>(null)
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    const el = host.current
    const modal = dialog.current
    if (!el || !modal) return
    const previous = document.activeElement as HTMLElement | null
    modal.showModal()
    close.current?.focus()
    let active = true
    let cleanup = () => {}
    import("three").then(async T => {
      if (!active) return
      const texture = await new T.TextureLoader().loadAsync(src)
      if (!active) { texture.dispose(); return }
      let renderer: import("three").WebGLRenderer
      try { renderer = new T.WebGLRenderer({ antialias: false }) }
      catch (error) { texture.dispose(); throw error }
      const world = new T.Scene()
      texture.colorSpace = T.SRGBColorSpace
      texture.mapping = T.EquirectangularReflectionMapping
      world.background = texture
      const camera = new T.PerspectiveCamera(70, 1, .1, 10)
      el.appendChild(renderer.domElement)
      renderer.setPixelRatio(Math.min(1.7, devicePixelRatio))
      // Cycles places the optical axis at the equirectangular midpoint (u = .5).
      let yaw = -Math.PI / 2, pitch = 0, lastX = 0, lastY = 0
      function draw() {
        camera.rotation.order = "YXZ"
        camera.rotation.set(pitch, yaw, 0)
        renderer.render(world, camera)
      }
      const resize = new ResizeObserver(() => {
        renderer.setSize(el.clientWidth, el.clientHeight)
        camera.aspect = el.clientWidth / Math.max(1, el.clientHeight)
        camera.fov = T.MathUtils.radToDeg(2 * Math.atan(filmHeightForAspect(camera.aspect) / (2 * 22)))
        camera.updateProjectionMatrix()
        draw()
      })
      resize.observe(el)
      function down(e: PointerEvent) { el?.setPointerCapture(e.pointerId); lastX = e.clientX; lastY = e.clientY }
      function move(e: PointerEvent) {
        if (!el?.hasPointerCapture(e.pointerId)) return
        yaw += (e.clientX-lastX)*.004
        pitch = T.MathUtils.clamp(pitch+(e.clientY-lastY)*.004, -1.3, 1.3)
        lastX=e.clientX; lastY=e.clientY; draw()
      }
      function key(e: KeyboardEvent) {
        if (!e.key.startsWith("Arrow")) return
        e.preventDefault()
        yaw += e.key === "ArrowLeft" ? .13 : e.key === "ArrowRight" ? -.13 : 0
        pitch = T.MathUtils.clamp(pitch + (e.key === "ArrowUp" ? .13 : e.key === "ArrowDown" ? -.13 : 0), -1.3, 1.3)
        draw()
      }
      el.addEventListener("pointerdown", down); el.addEventListener("pointermove", move)
      window.addEventListener("keydown", key)
      cleanup = () => {
        el.removeEventListener("pointerdown", down); el.removeEventListener("pointermove", move)
        window.removeEventListener("keydown", key); resize.disconnect()
        texture.dispose(); renderer.dispose(); renderer.domElement.remove()
      }
    }).catch(() => { if (active) setFailed(true) })
    return () => { active = false; cleanup(); modal.close(); previous?.focus({ preventScroll: true }) }
  }, [src])
  return <dialog ref={dialog}
    onCancel={onClose} aria-label="Panorama interno" className="fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none bg-[#172522] text-white">
    <div ref={host} className="h-full w-full cursor-grab touch-none" />
    {failed && <picture><source media="(orientation: portrait)" srcSet={src.replace("-360.jpg", "-verticale.jpg")} /><Image src={src.replace("-360.jpg", ".jpg")} fill unoptimized sizes="100vw"
      className="object-cover" alt={src.includes("living") ? "Render del soggiorno D" : "Render della camera D"} /></picture>}
    <p className="absolute bottom-8 left-1/2 -translate-x-1/2 rounded bg-black/70 px-4 py-2 text-center text-sm">
      {failed ? "Vista fissa dell’ambiente" : "Trascina o usa le frecce per guardarti intorno"}
    </p>
    <button ref={close} type="button" onClick={onClose} className="absolute right-5 top-5 rounded-full bg-[#172522] px-5 py-3">Chiudi panorama ×</button>
  </dialog>
}
