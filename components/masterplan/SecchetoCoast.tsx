"use client"

import { useLayoutEffect, useRef, useState } from "react"
import styles from "./seccheto.module.css"

const frameRate = 24
const frameCount = 58
const atlasGridSize = 8

export function SecchetoCoast({ progress }: { progress: number }) {
  const ref = useRef<HTMLVideoElement>(null)
  const target = useRef(0)
  const [useFrames, setUseFrames] = useState(false)
  const frame = Math.round(progress * (frameCount - 1))
  const zoom = 1 + .45 * (1 - progress)

  function seek() {
    const video = ref.current
    if (!video || !Number.isFinite(video.duration) || video.seeking) return
    // A seek exactly on a presentation timestamp can select the adjacent frame
    // when the decoder changes direction. Seek inside the requested frame.
    const time = (target.current + .5) / frameRate
    if (Math.abs(video.currentTime - time) > .001) video.currentTime = time
  }
  useLayoutEffect(() => {
    target.current = frame
    seek()
  }, [frame])

  if (useFrames) {
    const column = frame % atlasGridSize
    const row = Math.floor(frame / atlasGridSize)
    const percent = 100 / (atlasGridSize - 1)
    return <div className={styles.coastFallback} role="img" aria-label="Ripresa del territorio"
      style={{ transform: `scale(${zoom})` }}>
      <div className={styles.coastFrames} data-coast-frame={frame} style={{
        backgroundPosition: `${column * percent}% ${row * percent}%`,
        backgroundSize: `${atlasGridSize * 100}% ${atlasGridSize * 100}%`,
      }} />
    </div>
  }
  return <video ref={ref} className={styles.coast} muted playsInline preload="metadata"
    style={{ transform: `scale(${zoom})` }}
    aria-label="Ripresa del territorio" src="/seccheto/costa.mp4" poster="/seccheto/costa-poster.webp"
    onError={() => setUseFrames(true)} onLoadedData={seek} onLoadedMetadata={seek} onSeeked={seek} />
}
