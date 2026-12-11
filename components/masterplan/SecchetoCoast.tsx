"use client"

import { useEffect, useLayoutEffect, useRef, useState } from "react"
import styles from "./seccheto.module.css"

const coastVideo = "/seccheto/costa.mp4"

export function SecchetoCoast({ progress }: { progress: number }) {
  const ref = useRef<HTMLVideoElement>(null)
  const target = useRef(0)
  const [recover, setRecover] = useState(false)
  const [localVideo, setLocalVideo] = useState<string>()

  useEffect(() => {
    if (!recover) return
    // Retry through the page's network session if the media loader rejects byte-range playback.
    const request = new AbortController()
    let url: string | undefined
    async function recoverVideo() {
      try {
        const response = await fetch(coastVideo, { signal: request.signal })
        if (!response.ok || !response.headers.get("content-type")?.startsWith("video/")) return
        const bytes = await response.blob()
        if (request.signal.aborted) return
        url = URL.createObjectURL(bytes)
        setLocalVideo(url)
      } catch {
        // The coastal poster remains visible if the retry fails.
      }
    }
    void recoverVideo()
    return () => {
      request.abort()
      if (url) URL.revokeObjectURL(url)
    }
  }, [recover])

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
    target.current = progress
    seek()
  }, [progress])
  return <video ref={ref} className={styles.coast} muted playsInline preload="metadata"
    style={{ transform: `scale(${1 + .45 * (1 - progress)})` }}
    aria-label="Ripresa del territorio" src={localVideo ?? coastVideo} poster="/seccheto/costa-poster.webp"
    onError={() => setRecover(true)} onLoadedData={seek} onLoadedMetadata={seek} onSeeked={seek} />
}
