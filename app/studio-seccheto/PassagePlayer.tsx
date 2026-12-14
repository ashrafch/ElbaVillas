"use client"

import { useEffect, useRef, useState, useSyncExternalStore } from "react"
import { SecchetoFilmStudy } from "@/components/masterplan/SecchetoFilmStudy"
import { filmStudies, studySheet } from "@/lib/seccheto-study"

const portrait = "(orientation: portrait)"
const isVertical = () => matchMedia(portrait).matches
const plate = filmStudies.D
const count = plate.last - plate.first + 1
type Format = "desktop" | "verticale"

function listen(change: () => void) {
  const media = matchMedia(portrait)
  media.addEventListener("change", change)
  return () => media.removeEventListener("change", change)
}

function FramePlayer({ format }: { format: Format }) {
  const [frame, setFrame] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [decoded, setDecoded] = useState<string>()
  const active = Math.floor(frame / plate.chunkSize)
  const sheet = studySheet(plate, format, active)
  const ready = decoded === sheet
  const ended = frame === count - 1
  useEffect(() => {
    if (!playing || !ready || ended) return
    const timer = window.setTimeout(() => setFrame(frame + 1), 1000 / 24)
    return () => clearTimeout(timer)
  }, [playing, ready, frame, ended])

  return <>
    <SecchetoFilmStudy study={{ format, plate, frame, active, sheet, count, opacity: 1, heightScale: 1 }}
      enabled ready={ready} onReady={setDecoded} />
    <div className="absolute inset-x-0 bottom-0 flex items-center gap-4 bg-black/60 p-4 text-sm">
      <button type="button" className="min-w-16" onClick={() => {
        if (ended) setFrame(0)
        setPlaying(ended || !playing)
      }}>{ended ? "Rivedi" : playing ? "Pausa" : "Riproduci"}</button>
      <input type="range" min={0} max={count - 1} value={frame} aria-label="Fotogramma del soggiorno D"
        className="min-w-0 flex-1 accent-[#efe7d8]" onChange={event => {
          setPlaying(false)
          setFrame(event.target.valueAsNumber)
        }} />
    </div>
  </>
}

export function PassagePlayer() {
  const vertical = useSyncExternalStore<boolean | undefined>(listen, isVertical, () => undefined)
  const format = vertical ? "verticale" : "desktop"
  const [fallback, setFallback] = useState(false)
  const video = useRef<HTMLVideoElement>(null)
  useEffect(() => {
    const element = video.current
    if (!element || vertical === undefined || fallback) return
    const timer = window.setTimeout(() => {
      if (element.readyState === 0) setFallback(true)
    }, 6500)
    return () => clearTimeout(timer)
  }, [vertical, fallback])

  return <div className="relative mx-auto aspect-[28/15] w-full max-w-[141svh] overflow-hidden portrait:aspect-[32/69] portrait:max-w-[35svh]"
    style={{ containerType: "size", background: `center / cover url(/seccheto/living${vertical ? "-verticale" : ""}.jpg)` }}>
    {vertical !== undefined && (fallback ? <FramePlayer format={format} /> :
      <video ref={video} aria-labelledby="titolo-soglia" aria-describedby="descrizione-soglia" controls muted playsInline
        className="absolute inset-0 h-full w-full" preload="metadata" onError={() => setFallback(true)}
        poster={`/seccheto/living${vertical ? "-verticale" : ""}.jpg`}
        src={`/seccheto/studio/soglia-d-${format}.mp4`} />)}
  </div>
}
