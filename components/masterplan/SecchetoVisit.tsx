"use client"

import Image from "next/image"
import { ArrowDown, ArrowLeft, ArrowRight, Maximize, Minimize, Rotate3D } from "lucide-react"
import { type CSSProperties, useEffect, useRef, useState, useSyncExternalStore } from "react"

import { useMotionPreference } from "@/components/motion/use-motion-preference"
import { coastTiming, hasPortrait, panoramaFor, shot, visitFor } from "@/lib/seccheto"
import { planHomeEvent } from "@/lib/seccheto-plans"
import { SecchetoCanvas } from "./SecchetoCanvas"
import { SecchetoCoast } from "./SecchetoCoast"
import { SecchetoReel, useSecchetoReel } from "./SecchetoReel"
import { SecchetoReturn } from "./SecchetoReturn"
import { SecchetoLoader } from "./SecchetoLoader"
import { SecchetoPov } from "./SecchetoPov"
import { useSecchetoJourney } from "./use-seccheto-journey"
import styles from "./seccheto.module.css"

function watchLocation(update: () => void) {
  window.addEventListener("popstate", update)
  return () => window.removeEventListener("popstate", update)
}

function watchFullscreen(update: () => void) {
  document.addEventListener("fullscreenchange", update)
  return () => document.removeEventListener("fullscreenchange", update)
}

export function SecchetoVisit() {
  const reduced = useMotionPreference()
  const { track, stage, position, building, select, go } = useSecchetoJourney(reduced)
  const [ready, setReady] = useState(false)
  const [pano, setPano] = useState<ReturnType<typeof panoramaFor>>()
  const [showBlender, setShowBlender] = useState(true)
  const [percent, setPercent] = useState(0)
  const [attempt, setAttempt] = useState(0)
  const [staticTour, setStaticTour] = useState(false)
  const compare = useSyncExternalStore(watchLocation,
    () => new URLSearchParams(location.search).get("confronto") === "1", () => false)
  const screen = useSyncExternalStore(watchFullscreen,
    () => document.fullscreenElement ? "full" : document.fullscreenEnabled ? "available" : "off", () => "off")
  const fullscreen = screen === "full"
  const [denied, setDenied] = useState(false)
  const types = useRef<HTMLDivElement>(null)
  const visit = visitFor(building)
  const last = visit.length - 1
  const index = Math.min(last, Math.round(position))
  const chapter = visit[index]
  const panorama = panoramaFor(building, index)
  const place = index === 0 ? "Il masterplan" : chapter.file === "costa" ? "Il territorio"
    : index === last ? `Le piante · Tipo ${building}`
    : index === 1 ? `Seccheto · Tipo ${building}`
    : index < 4 ? `Tipo ${building} · Piano terra` : index === 4 ? `Tipo ${building} · Dal piano terra al primo` : `Tipo ${building} · Primo piano`
  const cinematic = !staticTour && !reduced
  const filmReady = percent === 100 && cinematic
  const webgl = compare && ready && !showBlender && cinematic
  const live = filmReady || webgl
  const loading = cinematic && !filmReady
  const photographic = useSecchetoReel(building, position, stage)
  const timing = coastTiming[building]
  const dissolve = Math.min(1, Math.max(0, (position - timing.dissolveStart) / (timing.videoStart - timing.dissolveStart)))
  const sceneOpacity = 1 - dissolve * dissolve * (3 - 2 * dissolve)
  const coastProgress = Math.min(1, Math.max(0, (position - timing.dissolveStart) / (timing.end - timing.dissolveStart)))
  // The last stop flies back from the sea to the dusk facade the plans open on.
  const home = position - (last - 1)
  const homeOpacity = Math.min(1, Math.max(0, home / .12)) ** 2
  const homeProgress = Math.min(1, Math.max(0, (home - .06) / .94))
  const arriving = position > last - .5
  const toPlans = () => window.dispatchEvent(new CustomEvent(planHomeEvent, { detail: building }))
  useEffect(() => {
    if (arriving) window.dispatchEvent(new CustomEvent(planHomeEvent, { detail: building }))
  }, [arriving, building])
  async function expand() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else await document.documentElement.requestFullscreen()
    } catch { setDenied(true) }
  }

  return <section ref={track} id="home" className={styles.track}
    style={{ "--stops": last } as CSSProperties} aria-label="Visita di Seccheto">
    <div ref={stage} className={styles.stage} data-view={chapter.file} data-motion={reduced ? "reduced" : "scroll"}
      data-renderer={webgl ? "webgl" : filmReady ? "cycles" : "poster"} data-building={building}
      style={{ "--journey-progress": `${100 * position / last}%` } as CSSProperties}>
      {!live && visit.map((item, i) => {
        if (Math.abs(position - i) > 1.65) return null
        const t = Math.min(1, Math.max(0, (position - i + .81) / .62))
        if (i > 0 && t === 0) return null
        return <div key={item.label} className={styles.layer} style={{ opacity: i === 0 ? 1 : t * t * (3 - 2 * t) }}>
          <picture>
            {hasPortrait(item.file) && <source media="(orientation: portrait)" srcSet={`/seccheto/visita/${item.file}-verticale.jpg`} />}
            <Image src={shot(item.file)} alt={item.detail} fill sizes="100vw" unoptimized
            loading={i === 0 ? "eager" : "lazy"} fetchPriority={i === 0 ? "high" : "auto"} />
          </picture>
        </div>
      })}
      {live && position > timing.preload && <SecchetoCoast progress={coastProgress} />}
      {live && position > last - 1.4 && <SecchetoReturn building={building} progress={homeProgress} opacity={homeOpacity} />}
      {compare && cinematic && <SecchetoCanvas building={building} position={position} covered={!webgl}
        onReady={setReady} opacity={webgl ? sceneOpacity : 0} />}
      {cinematic && photographic && <SecchetoReel key={attempt} study={photographic}
        opacity={filmReady && !webgl ? sceneOpacity : 0} progress={setPercent} />}
      <div className={styles.shade} />
      {!loading && position < .36 && <div className={live ? styles.projectedPins : styles.pinPlane}>
        {(["D", "E"] as const).map(value => <button key={value} className={styles.pin}
          style={{left: `var(--roof-${value}-x)`, top: `var(--roof-${value}-y)`}}
          aria-label={`Visita l’edificio di tipo ${value}`} onClick={() => {
            types.current?.querySelector<HTMLButtonElement>(`[data-type="${value}"]`)?.focus({ preventScroll: true })
            select(value)
          }}>{value}</button>)}
      </div>}
      <div className={styles.frame} inert={loading}>
        <div className={styles.meta}><span>Isola d’Elba · Toscana</span>
          {screen !== "off" && !denied && <button className={styles.fullscreen} onClick={expand} aria-pressed={fullscreen}>
            {fullscreen ? <Minimize size={15}/> : <Maximize size={15}/>} Schermo intero
          </button>}
        </div>
        <div className={styles.body}>
          <div className={styles.caption}>
            <p className={styles.eyebrow}>{place}</p>
            <h1 className={styles.title}>{chapter.title}<span>.</span></h1>
            <p>{chapter.detail}</p>
            {compare && ready && filmReady && photographic && sceneOpacity > .25 && <button className={styles.filmToggle}
              onClick={() => setShowBlender(value => !value)} aria-pressed={showBlender} aria-busy={showBlender && !filmReady}>
              Resa Blender
            </button>}
          </div>
          <div className={styles.actions}>
            <div ref={types} className={styles.types} role="group" aria-label="Scegli edificio">
              {(["D", "E"] as const).map(value => <button key={value} data-type={value} onClick={() => select(value)}
                aria-pressed={building === value}>Tipo {value}</button>)}
            </div>
            {panorama && <button className={styles.panorama} onClick={() => setPano(panorama)}
              aria-label={`Guarda a 360° · ${chapter.title}`}><Rotate3D size={18}/> <span>Guarda a</span>360°</button>}
            {index >= last - 1 ? <a className={styles.cta} href="#piante" onClick={event => {
              toPlans()
              // Fly home along the scroll: the plans settle on its last frame.
              if (!reduced && index < last) { event.preventDefault(); go(last) }
            }}>
              Entra nelle piante <ArrowDown size={16}/></a>
              : <button className={styles.cta} onClick={() => go(index + 1)}>
                <span className={index > 0 ? styles.nextInterior : undefined}>
                {index === 0 ? "Inizia la visita" : index === 1 ? "Vai al terrazzo" : index === 2 ? "Entra in soggiorno" : "Continua"}</span> <ArrowRight size={16}/>
              </button>}
          </div>
        </div>
        <div className={styles.foot}>
          <button disabled={position < .005} onClick={() => go(Math.max(0, index - 1))} aria-label="Tappa precedente"><ArrowLeft size={17}/></button>
          <nav aria-label="Tappe della visita" className={styles.stops}>
            {visit.map((item, i) => <button key={item.label} aria-current={index === i ? "step" : undefined}
              onClick={() => go(i)} aria-label={item.label}><i/><span>{item.label}</span></button>)}
          </nav>
          <select className={styles.chapterSelect} aria-label="Vai a una tappa" value={index}
            onChange={event => go(Number(event.target.value))}>
            {visit.map((item, i) => <option key={item.label} value={i}>{item.label}</option>)}
          </select>
          <a className={styles.map} href="#piante" onClick={toPlans}>Piante ↓</a>
        </div>
      </div>
      {cinematic && <SecchetoLoader key={"loader-"+attempt} percent={percent} skip={() => setStaticTour(true)}
        retry={() => { setPercent(0); setAttempt(value => value + 1) }} />}
    </div>
    {pano && <SecchetoPov {...pano} onClose={() => setPano(undefined)} />}
  </section>
}
