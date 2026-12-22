"use client"

import { useLayoutEffect, useRef, useState, type RefObject } from "react"
import { PerspectiveCamera, Vector3 } from "three"

import { cycleRoutes, routePixels, studyFramesPerStop, studySheet, studySize } from "@/lib/seccheto-study"
import { filmHeightForAspect, roofPoints, sampleRoute, type Building } from "./seccheto-route"
import { createReel, type Format } from "./seccheto-reel"
import styles from "./seccheto.module.css"

export function useSecchetoReel(building: Building, position: number, stage: RefObject<HTMLDivElement | null>) {
  const [{aspect, format}, setGate] = useState<{aspect: number; format: Format}>({aspect: 0, format: "desktop"})
  useLayoutEffect(() => {
    const element = stage.current
    if (!element) return
    const resize = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect
      // Window dimensions include the scrollbar. Unlocking must not switch formats.
      if (height) setGate({aspect: width / height, format: window.innerWidth >= window.innerHeight ? "desktop" : "verticale"})
    })
    resize.observe(element)
    return () => resize.disconnect()
  }, [stage])
  if (!aspect) return
  const plate = cycleRoutes[building]
  const { width, height } = studySize(plate.name, format)
  const pixels = routePixels(plate.name, format)
  // Never below 1: the AI route's vertical gate (472) is shorter than the WebGL film it matches.
  const heightScale = Math.max(height / (20 * filmHeightForAspect(aspect)), aspect * height / width, 1)
  const frame = Math.min(plate.last-1, Math.max(0, Math.round(position * studyFramesPerStop)))
  const active = Math.floor(frame / plate.chunkSize)
  const sheet = studySheet(plate, format, active)
  return { building, format, plate, frame, heightScale, active, sheet, width, height, pixels }
}

type Study = NonNullable<ReturnType<typeof useSecchetoReel>>

// Project the pins with the optical gate of the actual bitmap, even without WebGL.
function projectPins(canvas: HTMLCanvasElement, study: Study) {
  const stage = canvas.parentElement
  if (!stage || study.frame > 26) return
  const { building, frame, height, heightScale } = study
  const camera = new PerspectiveCamera()
  const aim = new Vector3()
  const lens = sampleRoute[building](frame / studyFramesPerStop, camera.position, aim)
  camera.aspect = stage.clientWidth / stage.clientHeight
  camera.fov = 360 / Math.PI * Math.atan(height / (40 * heightScale * lens))
  camera.updateProjectionMatrix()
  camera.lookAt(aim)
  camera.updateMatrixWorld()
  for (const id of ["D","E"] as const) {
    const p = roofPoints[id].clone().project(camera)
    stage.style.setProperty("--roof-"+id+"-x", (1+p.x)*50+"%")
    stage.style.setProperty("--roof-"+id+"-y", (1-p.y)*50+"%")
  }
}

export function SecchetoReel({ study, opacity, idle, progress }: {
  study: Study; opacity: number; idle: boolean; progress: (value: number) => void
}) {
  const ref = useRef<HTMLCanvasElement>(null)
  const draw = useRef<() => void>(undefined)
  const latest = useRef(study)
  const pause = useRef<(value: boolean) => void>(undefined)
  const latestIdle = useRef(idle)
  // Past the last pose the film is covered by the flight home and by the plans.
  useLayoutEffect(() => {
    latestIdle.current = idle
    pause.current?.(idle)
  }, [idle])
  const { format, width, height, heightScale, pixels } = study
  useLayoutEffect(() => {
    latest.current = study
    draw.current?.()
  }, [study])

  useLayoutEffect(() => {
    const canvas = ref.current!
    const context = canvas.getContext("2d", { alpha: false })
    if (!context) { progress(-1); return }
    const reel = createReel(format)
    let disposed = false
    let requested = ""
    let last = -1
    let first = true
    progress(0)
    function fail() {
      if (disposed) return
      disposed = true
      draw.current = undefined
      reel.dispose()
      progress(-1)
    }
    function paint() {
      if (disposed) return
      const pose = latest.current
      if (pose.format !== format) return
      const { plate, frame, sheet } = pose
      const id = plate.name + "/" + frame
      if (requested !== id) {
        requested = id
        const dir = frame < last ? -1 : 1
        last = frame
        // Double-density poses take longer to decode: look further along the travel.
        const adjacent = [frame, frame+dir, frame+2*dir, frame+3*dir, frame+4*dir, frame-dir]
          .filter(i => i>=0 && i<plate.last)
          .map(i => plate.name + "/" + i)
        const loading = reel.focus(adjacent)
        if (!reel.get(id)) {
          loading.then(bitmap => {
            if (disposed || id !== requested) return
            if (!bitmap) requested = ""
            paint()
          }).catch(fail)
          return
        }
      }
      const bitmap = reel.get(id)
      if (!bitmap) return // retain the last painted Cycles pose
      context!.drawImage(bitmap, 0, 0, pixels.width, pixels.height)
      canvas.dataset.study = plate.name
      canvas.dataset.studySheet = sheet
      canvas.dataset.studyFrame = String(frame)
      canvas.dataset.studyReady = "true"
      projectPins(canvas, pose)
      if (first) { first = false; progress(100) }
    }
    pause.current = reel.pause
    reel.pause(latestIdle.current)
    const { plate, frame } = latest.current
    reel.load({ plate: plate.name, frame }, progress, fail).then(() => {
      if (disposed) return
      draw.current = paint
      paint()
    }).catch(fail)
    return () => {
      disposed = true
      draw.current = undefined
      pause.current = undefined
      reel.dispose()
    }
  }, [format, pixels.height, pixels.width, progress])

  return <canvas ref={ref} aria-hidden="true" width={pixels.width} height={pixels.height} className={styles.filmStudy}
    style={{ width: `${100 * width / height * heightScale}cqh`, height: `${100 * heightScale}%`,
      top: `${50 * (1 - heightScale)}%`, opacity }} />
}
