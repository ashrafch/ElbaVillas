"use client"

import Image from "next/image"
import { useLayoutEffect, useState } from "react"

import { type Plate, studyColumns, studySheet, studySize } from "@/lib/seccheto-study"
import styles from "./seccheto.module.css"

// Fallback for the independent threshold study on /studio-seccheto.
type Study = {
  format: "desktop" | "verticale"; plate: Plate; frame: number; active: number
  sheet: string; count: number; opacity: number; heightScale: number
}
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
