"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { flushSync } from "react-dom"
import { visitFor } from "@/lib/seccheto"
import type { Building } from "./seccheto-route"

export function useSecchetoJourney(reduced: boolean) {
  const track = useRef<HTMLElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const animation = useRef(0)
  const [position, setPosition] = useState(0)
  const [building, setBuilding] = useState<Building>("D")
  const last = visitFor(building).length - 1
  const stop = useCallback(() => cancelAnimationFrame(animation.current), [])

  useEffect(() => {
    if (reduced) return
    let frame = 0
    let glide = 0
    let then = 0
    let shown: number | undefined
    let target = 0
    let fraction: number | undefined
    // A wheel tick or a fling moves the page by many poses at once. Ease the
    // film towards the scroll position so it passes through the poses between.
    function animate(now: number) {
      glide = 0
      // A frame can carry a time from before the scroll that asked for it: never step backwards.
      const elapsed = Math.min(64, Math.max(0, now - then))
      then = now
      shown! += (target - shown!) * (1 - Math.exp(-elapsed / 110))
      if (Math.abs(target - shown!) < 1 / 576) shown = target // an eighth of a pose
      setPosition(shown!)
      if (shown !== target) glide = requestAnimationFrame(animate)
    }
    function update() {
      frame = 0
      if (!track.current || !stage.current) return
      const length = Math.max(1, track.current.clientHeight - stage.current.clientHeight)
      fraction = Math.min(1, Math.max(0, -track.current.getBoundingClientRect().top / length))
      target = fraction * last
      if (shown === undefined) {
        shown = target
        setPosition(target)
      } else if (!glide) {
        then = performance.now()
        glide = requestAnimationFrame(animate)
      }
    }
    const queue = () => { if (!frame) frame = requestAnimationFrame(update) }
    function resize() {
      if (fraction !== undefined && fraction < 1 && track.current && stage.current) {
        stop()
        const top = window.scrollY + track.current.getBoundingClientRect().top
        const range = track.current.clientHeight - stage.current.clientHeight
        window.scrollTo({ top: top + fraction * range, behavior: "instant" })
      }
      queue()
    }
    queue()
    addEventListener("scroll", queue, { passive: true })
    addEventListener("resize", resize)
    return () => {
      cancelAnimationFrame(frame)
      cancelAnimationFrame(glide)
      removeEventListener("scroll", queue)
      removeEventListener("resize", resize)
    }
  }, [reduced, last, stop])

  useEffect(() => {
    const events = ["wheel", "touchstart", "pointerdown", "keydown"] as const
    for (const event of events) addEventListener(event, stop, { passive: true })
    return () => {
      stop()
      for (const event of events) removeEventListener(event, stop)
    }
  }, [stop, reduced])

  function seek(to: number, route: Building, after?: () => void) {
    stop()
    if (!track.current || !stage.current) return
    if (reduced) { setPosition(to); after?.(); return }
    const start = window.scrollY
    const length = track.current.clientHeight - stage.current.clientHeight
    const end = start + track.current.getBoundingClientRect().top + length * to / (visitFor(route).length - 1)
    const distance = Math.abs(end - start) / stage.current.clientHeight
    // Allow the guided entrance to follow the 24 fps camera rail. Wheel and touch stay native.
    // Adjacent chapters span 72 poses (three seconds). Keep long jumps bounded.
    const duration = Math.min(5200, 3300 * distance)
    const began = performance.now()
    function step(now: number) {
      const t = duration < 1 ? 1 : Math.min(1, (now - began) / duration)
      window.scrollTo({ top: start + (end - start) * t * t * (3 - 2 * t), behavior: "instant" })
      if (t < 1) animation.current = requestAnimationFrame(step)
      else after?.()
    }
    animation.current = requestAnimationFrame(step)
  }

  function select(next: Building) {
    if (next === building) { seek(1, building); return }
    // Both rails share the aerial pose. Retrace the current rail before taking the fork.
    seek(0, building, () => {
      flushSync(() => { setPosition(0); setBuilding(next) })
      seek(1, next)
    })
  }
  return { track, stage, position, building, select, go: (to: number) => seek(to, building) }
}
