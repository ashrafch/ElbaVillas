"use client"

import { useEffect, useLayoutEffect, useRef } from "react"
import type { Building } from "./seccheto-route"
import type { createVisitScene } from "./seccheto-scene"
import styles from "./seccheto.module.css"

export function SecchetoCanvas({ position, building, covered, onReady, opacity }: {
  position: number; building: Building; covered: boolean; onReady: (ready: boolean) => void; opacity: number
}) {
  const host = useRef<HTMLDivElement>(null)
  const scene = useRef<ReturnType<typeof createVisitScene> | null>(null)
  const latest = useRef({ position, building })
  useLayoutEffect(() => {
    latest.current = { position, building }
    // Keep the live camera for blends, missing sheets and the comparison control.
    if (!covered || position < .36) scene.current?.follow(position, building, covered)
  }, [position, building, covered])
  useEffect(() => {
    let active = true
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return
    import("./seccheto-scene").then(({ createVisitScene }) => {
      if (!active || !host.current) return
      scene.current = createVisitScene(host.current, onReady)
      scene.current.follow(latest.current.position, latest.current.building)
    }).catch(() => { if (active) onReady(false) })
    return () => {
      active = false
      scene.current?.dispose()
      scene.current = null
      onReady(false)
    }
  }, [onReady])
  return <div ref={host} aria-hidden="true" className={styles.canvas} style={{ opacity }} />
}
