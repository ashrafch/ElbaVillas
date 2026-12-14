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
    function update() {
      frame = 0
      if (!track.current || !stage.current) return
      const length = Math.max(1, track.current.clientHeight - stage.current.clientHeight)
      setPosition(Math.min(1, Math.max(0, -track.current.getBoundingClientRect().top / length)) * last)
    }
    const queue = () => { if (!frame) frame = requestAnimationFrame(update) }
    queue()
    addEventListener("scroll", queue, { passive: true })
    addEventListener("resize", queue)
    return () => {
      cancelAnimationFrame(frame)
      removeEventListener("scroll", queue)
      removeEventListener("resize", queue)
    }
  }, [reduced, last])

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
    const throughLiving = route === "D" && ((to === 3 && position >= 1.95 && position < 3)
      || (to === 2 && position > 2 && position <= 3.05))
    const duration = throughLiving ? Math.min(3100, 3300 * distance) : Math.min(1150, 1100 * distance)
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
