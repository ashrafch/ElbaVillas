"use client"

import { useEffect, useRef, useState } from "react"

/**
 * With motion the plans lie over the last screen of the hero visit (PlansSection pulls
 * itself up by one screen), hidden until the hero has landed on the same dusk facade.
 * Then they fade in over it, and only the controls change.
 */
export function useHandoff<T extends HTMLElement>(onHide: () => void) {
  const ref = useRef<T>(null)
  const hide = useRef(onHide)
  const [waiting, setWaiting] = useState(false)
  useEffect(() => { hide.current = onHide })
  useEffect(() => {
    const section = ref.current?.closest("section")
    if (!section) return
    const reduced = matchMedia("(prefers-reduced-motion: reduce)")
    let frame = 0
    let hidden: boolean | undefined
    const update = () => {
      frame = 0
      const top = section.getBoundingClientRect().top
      // Show once the hero has landed; hide again only well back in the hero, so a
      // nudge of the wheel (or a focus scroll) moves the plans like any section.
      const next = reduced.matches ? false : top <= 1 ? false
        : hidden === undefined || top > innerHeight / 2 ? true : hidden
      // Back in the hero: reappear on the facade its last frame shows.
      if (next && hidden === false) hide.current()
      hidden = next
      setWaiting(next)
    }
    // Stopping on the way down within the last stretch of the flight back finishes the
    // landing, so the plans are never left half off screen. Going up is never pulled back.
    let settle = 0
    let lastY = scrollY
    let down = false
    const land = () => {
      const top = section.getBoundingClientRect().top
      if (!reduced.matches && down && top > 1 && top <= innerHeight * .3) scrollBy({ top, behavior: "smooth" })
    }
    const queue = () => {
      if (!frame) frame = requestAnimationFrame(update)
      if (scrollY !== lastY) down = scrollY > lastY
      lastY = scrollY
      clearTimeout(settle)
      settle = window.setTimeout(land, 180)
    }
    update()
    addEventListener("scroll", queue, { passive: true })
    addEventListener("resize", queue)
    reduced.addEventListener("change", queue)
    return () => {
      cancelAnimationFrame(frame)
      clearTimeout(settle)
      removeEventListener("scroll", queue)
      removeEventListener("resize", queue)
      reduced.removeEventListener("change", queue)
    }
  }, [])
  return { ref, waiting }
}
