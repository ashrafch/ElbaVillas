"use client"

import Image from "next/image"
import { useLayoutEffect, useState, type RefObject } from "react"

import { filmStudies, studyColumns, studyFramesPerStop, studySheet, studySize } from "@/lib/seccheto-study"
import { filmHeightForAspect, type Building } from "./seccheto-route"
import styles from "./seccheto.module.css"

function fade(value: number) {
  const t = Math.max(0, Math.min(1, value))
  return t * t * (3 - 2 * t)
}

export function useSecchetoFilmStudy(building: Building, position: number, stage: RefObject<HTMLDivElement | null>) {
  const [aspect, setAspect] = useState(0)
  useLayoutEffect(() => {
    const element = stage.current
    if (!element) return
    const resize = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect
      if (height) setAspect(width / height)
    })
    resize.observe(element)
    return () => resize.disconnect()
  }, [stage])
  const plate = filmStudies[building]
  const start = (plate.first - 1) / studyFramesPerStop
  const end = (plate.last - 1) / studyFramesPerStop
  if (!aspect || aspect > 28 / 15 || position < start - .4 || position > end + .25) return
  const format = aspect >= 1 ? "desktop" : "verticale"
  if (building === "E" && format === "verticale" && aspect > .5) return
  const heightScale = format === "verticale" ? 31 / filmHeightForAspect(aspect) : 1
  const { width, height } = studySize(plate.name, format)
  if (width / height * heightScale < aspect) return
  const opacity = fade((position - start) / .064) * fade((end - position) / .064)
  const count = (plate.last - plate.first) / plate.step + 1
  const frame = Math.min(count - 1, Math.max(0, Math.round((position * studyFramesPerStop + 1 - plate.first) / plate.step)))
  const active = Math.floor(frame / plate.chunkSize)
  const sheet = studySheet(plate, format, active)
  return { format, plate, frame, count, opacity, heightScale, active, sheet } as const
}

type Study = NonNullable<ReturnType<typeof useSecchetoFilmStudy>>
type Ready = (sheet: string | undefined) => void

function FilmSheet({ study, chunk, onReady }: { study: Study; chunk: number; onReady: Ready }) {
  const [decoded, setDecoded] = useState(false)
  const { active, plate, frame, format, count } = study
  const { width, height } = studySize(plate.name, format)
  const local = frame % plate.chunkSize
  const rows = Math.ceil(Math.min(plate.chunkSize, count - chunk * plate.chunkSize) / studyColumns)
  const sheet = studySheet(plate, format, chunk)
  const visible = active === chunk
  useLayoutEffect(() => {
    if (!visible || !decoded) return
    onReady(sheet)
    return () => onReady(undefined)
  }, [decoded, visible, sheet, onReady])

  return <Image alt="" src={`/seccheto/studio/${sheet}`} unoptimized
    width={width * studyColumns} height={height * rows} loading="eager"
    onLoad={() => setDecoded(true)} onError={() => setDecoded(false)}
    className={styles.filmTiles} style={{
      visibility: visible ? "visible" : "hidden",
      width: `${100 * studyColumns}%`, height: `${100 * rows}%`,
      left: visible ? `${-100 * (local % studyColumns)}%` : 0,
      top: visible ? `${-100 * Math.floor(local / studyColumns)}%` : 0,
    }} />
}

export function SecchetoFilmStudy({ study, ready, enabled, onReady }: {
  study: Study; ready: boolean; enabled: boolean; onReady: Ready
}) {
  const { format, plate, heightScale, active, count } = study
  const { width, height } = studySize(plate.name, format)
  const chunks = Math.ceil(count / plate.chunkSize)
  return <div className={styles.filmStudy} aria-hidden="true" style={{
    width: `${100 * width / height * heightScale}cqh`, height: `${100 * heightScale}%`,
    top: `${50 * (1 - heightScale)}%`, opacity: ready && enabled ? study.opacity : 0,
  }} data-study={plate.name} data-study-frame={study.frame} data-study-ready={ready}>
    {[active - 1, active, active + 1].map(chunk => chunk >= 0 && chunk < chunks &&
      <FilmSheet key={studySheet(plate, format, chunk)} study={study} chunk={chunk} onReady={onReady} />)}
  </div>
}
