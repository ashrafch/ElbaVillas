"use client"

import Image from "next/image"

import { type Floor, type Home, cutaway, facade } from "@/lib/seccheto-plans"
import styles from "./plans.module.css"

type Props = { home: Home; floor: Floor; light: number }

/**
 * The full-bleed layers behind the explorer: the facade, then the home cut open
 * at the floor, seen from the same side. The scene on the explorer moves them:
 * facade → the camera pushes in and the cutaway takes its place → the cutaway
 * blurs into the backdrop while the plan tilts down from it to the top view.
 */
export function PlanBackdrop({ home, floor, light }: Props) {
  return <div className={styles.backdrop} aria-hidden="true">
    {(["D", "E"] as const).map(h => <div key={h} className={styles.facadeLayer} data-shown={h === home}>
      <picture>
        <source media="(orientation: portrait)" srcSet={facade(h).replace(".jpg", "-verticale.jpg")} />
        <Image src={facade(h)} alt="" fill unoptimized sizes="100vw" />
      </picture>
    </div>)}
    {(["terra", "primo"] as const).map(f => <div key={`${home}-${f}`} className={styles.cutLayer} data-shown={f === floor}>
      <picture>
        <source media="(max-width: 760px)" srcSet={cutaway(home, f, "giorno", true)} />
        <Image src={cutaway(home, f, "giorno")} alt="" fill unoptimized sizes="100vw" />
      </picture>
      {light > 0 && f === floor && <picture className={styles.evening} style={{ opacity: light / 100 }}>
        <source media="(max-width: 760px)" srcSet={cutaway(home, f, "sera", true)} />
        <Image src={cutaway(home, f, "sera")} alt="" fill unoptimized sizes="100vw" />
      </picture>}
    </div>)}
    <div className={styles.veil} />
  </div>
}
