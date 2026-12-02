"use client"

import { useLayoutEffect, useRef } from "react"
import styles from "./seccheto.module.css"

export function SecchetoCoast({ progress }: { progress: number }) {
  const ref = useRef<HTMLVideoElement>(null)
  const target = useRef(0)
  function seek() {
    const video = ref.current
    if (!video || !Number.isFinite(video.duration) || video.seeking) return
    const frames = Math.round(video.duration * 24)
    // A seek exactly on a presentation timestamp can select the adjacent frame
    // when the decoder changes direction. Seek inside the requested frame.
    const time = (Math.round(target.current * (frames - 1)) + .5) / 24
    if (Math.abs(video.currentTime - time) > .001) video.currentTime = time
  }
  useLayoutEffect(() => {
    target.current = Math.min(1, Math.max(0, (progress - 7.64) / .36))
    seek()
  }, [progress])
  return <video ref={ref} className={styles.coast} muted playsInline preload="metadata"
    style={{ transform: `scale(${1 + .45 * Math.min(1, Math.max(0, (8 - progress) / .36))})` }}
    aria-label="Ripresa della baia dell’Elba" src="/seccheto/costa.mp4" poster="/seccheto/costa-poster.webp"
    onLoadedData={seek} onLoadedMetadata={seek} onSeeked={seek} />
}
