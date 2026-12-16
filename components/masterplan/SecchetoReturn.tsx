"use client"

import { useLayoutEffect, useRef, useState } from "react"
import type { Building } from "./seccheto-route"
import { returnFlight, shot } from "@/lib/seccheto"
import styles from "./seccheto.module.css"

const frameRate = 24
export const returnFrames = 72

// The last stop: from the sea back to the facade at dusk. Scroll picks the frame,
// forwards and backwards, like the coast clip. Its last frame is the plans' facade.
export function SecchetoReturn({ building, progress, opacity }: {
  building: Building; progress: number; opacity: number
}) {
  const ref = useRef<HTMLVideoElement>(null)
  const target = useRef(0)
  const [still, setStill] = useState(false)
  const frame = Math.round(progress * (returnFrames - 1))

  function seek() {
    const video = ref.current
    if (!video || !Number.isFinite(video.duration) || video.seeking) return
    const time = (target.current + .5) / frameRate
    if (Math.abs(video.currentTime - time) > .001) video.currentTime = time
  }
  useLayoutEffect(() => {
    target.current = frame
    seek()
  }, [frame])

  // Without the clip, the plans' facade dissolves in over the sea.
  // eslint-disable-next-line @next/next/no-img-element
  if (still) return <img className={styles.coast} style={{ opacity: opacity * progress }} alt=""
    src={shot(`ritorno-${building.toLowerCase()}`)} />
  return <video ref={ref} className={styles.coast} muted playsInline preload="metadata" style={{ opacity }}
    aria-label="Ritorno alla facciata al tramonto" data-return-frame={frame} src={returnFlight(building)}
    onError={() => setStill(true)} onLoadedData={seek} onLoadedMetadata={seek} onSeeked={seek} />
}
