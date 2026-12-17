"use client"

import Image from "next/image"
import { useEffect, useRef, useState } from "react"

import { filmHeightForAspect } from "./seccheto-route"

// The AI panoramas hold up to about 35° above and below the horizon; past that the equirect poles smear.
const maxPitch = .6

/** Equirectangular Cycles render. Draw only when the view changes. */
export function SecchetoPov({ src, poster, title, lens, onClose }: {
  src: string; poster: string; title: string; lens: number; onClose: () => void
}) {
  const host = useRef<HTMLDivElement>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const close = useRef<HTMLButtonElement>(null)
  const [loaded, setLoaded] = useState(false)
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    const el = host.current
    const modal = dialog.current
    if (!el || !modal) return
    const previous = document.activeElement as HTMLElement | null
    const preventScroll = (event: Event) => event.preventDefault()
    modal.addEventListener("wheel", preventScroll, { passive: false })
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
        camera.fov = T.MathUtils.radToDeg(2 * Math.atan(filmHeightForAspect(camera.aspect) / (2 * lens)))
        camera.updateProjectionMatrix()
        draw()
        setLoaded(true)
      })
      resize.observe(el)
      function down(e: PointerEvent) { el?.setPointerCapture(e.pointerId); lastX = e.clientX; lastY = e.clientY }
      function move(e: PointerEvent) {
        if (!el?.hasPointerCapture(e.pointerId)) return
        yaw += (e.clientX-lastX)*.004
        pitch = T.MathUtils.clamp(pitch+(e.clientY-lastY)*.004, -maxPitch, maxPitch)
        lastX=e.clientX; lastY=e.clientY; draw()
      }
      function key(e: KeyboardEvent) {
        if (!e.key.startsWith("Arrow")) return
        e.preventDefault()
        yaw += e.key === "ArrowLeft" ? .13 : e.key === "ArrowRight" ? -.13 : 0
        pitch = T.MathUtils.clamp(pitch + (e.key === "ArrowUp" ? .13 : e.key === "ArrowDown" ? -.13 : 0), -maxPitch, maxPitch)
        draw()
      }
      el.addEventListener("pointerdown", down); el.addEventListener("pointermove", move)
      window.addEventListener("keydown", key)
      cleanup = () => {
        el.removeEventListener("pointerdown", down); el.removeEventListener("pointermove", move)
        window.removeEventListener("keydown", key); resize.disconnect()
        texture.dispose(); renderer.dispose(); renderer.forceContextLoss(); renderer.domElement.remove()
      }
    }).catch(() => { if (active) setFailed(true) })
    return () => {
      active = false
      modal.removeEventListener("wheel", preventScroll)
      cleanup()
      modal.close()
      previous?.focus({ preventScroll: true })
    }
  }, [src, lens])
  return <dialog ref={dialog}
    onCancel={onClose} aria-label={`Panorama a 360° · ${title}`} className="fixed inset-0 m-0 touch-none overscroll-none h-dvh max-h-none w-screen max-w-none bg-[#172522] text-white">
    <div ref={host} className="h-full w-full cursor-grab touch-none" />
    {(!loaded || failed) && <picture><source media="(orientation: portrait)" srcSet={poster.replace(".jpg", "-verticale.jpg")} />
      <Image src={poster} fill unoptimized sizes="100vw" className="object-cover" alt={title} /></picture>}
    <p className="pointer-events-none absolute bottom-8 left-1/2 w-max max-w-[90%] -translate-x-1/2 rounded bg-black/70 px-4 py-2 text-center text-sm">
      {failed ? "Vista fissa dell’ambiente" : !loaded ? "Caricamento panorama…" : "Trascina o usa le frecce per guardarti intorno"}
      {loaded && !failed && <span className="block text-xs text-white/80">Paesaggio e arredi indicativi</span>}
    </p>
    <button ref={close} type="button" onClick={onClose} className="absolute right-5 top-5 rounded-full bg-[#172522] px-5 py-3">Chiudi panorama ×</button>
  </dialog>
}
