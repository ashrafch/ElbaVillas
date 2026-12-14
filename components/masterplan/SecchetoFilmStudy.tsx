"use client"

import Image from "next/image"
import { useLayoutEffect, useState, type RefObject } from "react"

import { cycleRoutes, type Plate, studyColumns, studyFramesPerStop, studySheet, studySize } from "@/lib/seccheto-study"
import { filmHeightForAspect, type Building } from "./seccheto-route"
import styles from "./seccheto.module.css"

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
  if (!aspect) return
  const plate: Plate = cycleRoutes[building]
  const format = aspect >= 1 ? "desktop" : "verticale"
  const { width, height } = studySize(plate.name, format)
  // 20 pixels per mm in both crops. Match WebGL on phones, tablets and wide screens.
  const heightScale = Math.max(height / (20 * filmHeightForAspect(aspect)), aspect * height / width)
  const count = plate.last
  const frame = Math.min(count-1, Math.max(0, Math.round(position * studyFramesPerStop)))
  const active = Math.floor(frame / plate.chunkSize)
  const sheet = studySheet(plate, format, active)
  return { format, plate, frame, count, opacity: 1, heightScale, active, sheet } as const
}

type Study = Omit<NonNullable<ReturnType<typeof useSecchetoFilmStudy>>, "plate" | "count" | "opacity"> &
  { plate: Plate; count: number; opacity: number }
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
    width={width * studyColumns} height={height * rows} loading="eager" fetchPriority={visible ? "high" : "low"}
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
    {[active, active + 1, active - 1].map(chunk => chunk >= 0 && chunk < chunks &&
      <FilmSheet key={studySheet(plate, format, chunk)} study={study} chunk={chunk} onReady={onReady} />)}
  </div>
}
