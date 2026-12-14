"use client"

import Image from "next/image"
import { useState, useSyncExternalStore } from "react"

import { filmStudies, studyColumns, studyFormats, studyFramesPerStop } from "@/lib/seccheto-study"
import styles from "./seccheto.module.css"
import type { Building } from "./seccheto-route"

const formatQueries = {
  verticale: "(max-aspect-ratio: 1/2)",
  desktop: "(min-aspect-ratio: 1/1) and (max-aspect-ratio: 28/15)",
}
type Format = keyof typeof studyFormats

function watchFormat(update: () => void) {
  const queries = Object.values(formatQueries).map(query => matchMedia(query))
  for (const query of queries) query.addEventListener("change", update)
  return () => { for (const query of queries) query.removeEventListener("change", update) }
}

function readFormat(): Format | undefined {
  if (matchMedia(formatQueries.verticale).matches) return "verticale"
  if (matchMedia(formatQueries.desktop).matches) return "desktop"
}

const readServerFormat = () => undefined

function fade(value: number) {
  const t = Math.max(0, Math.min(1, value))
  return t * t * (3 - 2 * t)
}

export function useSecchetoFilmStudy(building: Building, position: number) {
  const format = useSyncExternalStore(watchFormat, readFormat, readServerFormat)
  const plate = filmStudies[building]
  const start = (plate.first - 1) / studyFramesPerStop
  const end = (plate.last - 1) / studyFramesPerStop
  const opacity = fade((position - start) / .064) * fade((end - position) / .064)
  const count = (plate.last - plate.first) / plate.step + 1
  const frame = Math.min(count - 1, Math.max(0, Math.round((position * studyFramesPerStop + 1 - plate.first) / plate.step)))
  if (!format || position < start - .4 || position > end + .25) return undefined
  return { format, name: plate.name, frame, count, opacity }
}

export function SecchetoFilmStudy({ format, name, frame, count, opacity, onReady }:
  NonNullable<ReturnType<typeof useSecchetoFilmStudy>> & { onReady: () => void }) {
  const [ready, setReady] = useState(false)
  const { width, height } = studyFormats[format]
  const rows = Math.ceil(count / studyColumns)
  const column = frame % studyColumns
  const row = Math.floor(frame / studyColumns)
  return <div className={styles.filmStudy} aria-hidden="true" style={{
    width: `${100 * width / height}cqh`, opacity: ready ? opacity : 0,
  }}
    data-study={name} data-study-frame={frame} data-study-ready={ready}>
    <Image alt="" src={`/seccheto/studio/${name}-${format}.webp`} unoptimized
      width={width * studyColumns} height={height * rows} loading="eager" onLoad={() => { setReady(true); onReady() }}
      className={styles.filmTiles} style={{
        width: `${100 * studyColumns}%`, height: `${100 * rows}%`,
        left: `${-100 * column}%`, top: `${-100 * row}%`,
      }} />
  </div>
}
