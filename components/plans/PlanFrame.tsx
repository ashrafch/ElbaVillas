"use client"

import Image from "next/image"
import { type ReactNode, useEffect, useRef, useState } from "react"

import { type Floor, type Home, duskFacade, flight, floors, planImage } from "@/lib/seccheto-plans"
import styles from "./plans.module.css"

// On a slow line nobody waits in front of a still facade: past this the plan opens in a dissolve.
const patience = 1800

type Props = {
  home: Home; floor: Floor; light: number
  // "in" flies from the facade to the floor, "out" back; both end with onLanded.
  scene: "facade" | "in" | "out" | "plan"; onLanded: () => void; children: ReactNode
}

function Still({ src, small, shown, style }: { src: string; small: string; shown: boolean; style?: object }) {
  return <picture className={styles.still} data-shown={shown} style={style}>
    <source media="(max-width: 760px)" srcSet={small} />
    <Image src={src} alt="" fill unoptimized sizes="100vw" />
  </picture>
}

/**
 * One 16:9 frame for the whole journey, the same box at every step: the dusk
 * facade, the Blender flight, the top view of each floor (day and dusk). The
 * plan's rooms and the facade's floors are drawn in the same box as children.
 */
export function PlanFrame({ home, floor, light, scene, onLanded, children }: Props) {
  // The film that last started playing. It stays on its last frame after landing
  // and fades over the still it ends on, which is the same view.
  const [rolling, setRolling] = useState("")
  const film = scene === "in" || scene === "out" ? flight(home, floor, scene === "out") : ""
  const playing = film !== "" && rolling === film
  const landed = useRef(onLanded)
  useEffect(() => { landed.current = onLanded })
  useEffect(() => {
    if (!film || playing) return
    const timer = window.setTimeout(() => landed.current(), patience)
    return () => window.clearTimeout(timer)
  }, [film, playing])
  const facadeOn = scene === "facade" || scene === "out" || (scene === "in" && !playing)
  const topOn = scene === "plan" || (scene === "out" && !playing)
  const video = film || rolling
  return <div className={styles.frame} data-scene={scene} aria-hidden={scene === "in" || scene === "out" ? true : undefined}>
    {(["D", "E"] as const).map(h => <Still key={h} src={duskFacade(h)} small={duskFacade(h, true)}
      shown={h === home && facadeOn} />)}
    {floors.map(({ id }) => <div key={`${home}-${id}`} className={styles.top} data-shown={id === floor && topOn}>
      <Still src={planImage(home, id, "giorno")} small={planImage(home, id, "giorno", true)} shown />
      <Still src={planImage(home, id, "sera")} small={planImage(home, id, "sera", true)} shown style={{ opacity: light / 100 }} />
    </div>)}
    {video && <video key={video} className={styles.flight} data-rolling={playing} data-leaving={!film} src={video}
      muted playsInline autoPlay preload="metadata" onPlaying={() => setRolling(video)}
      onEnded={() => { if (film) onLanded() }} onError={onLanded}
      onTransitionEnd={() => { if (!film) setRolling("") }} />}
    {children}
  </div>
}
