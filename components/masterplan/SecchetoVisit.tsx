"use client"

import Image from "next/image"
import { ArrowDown, ArrowLeft, ArrowRight, Maximize, Minimize, Rotate3D } from "lucide-react"
import { type CSSProperties, useRef, useState, useSyncExternalStore } from "react"

import { useMotionPreference } from "@/components/motion/use-motion-preference"
import { coastTiming, shot, visitFor } from "@/lib/seccheto"
import { SecchetoCanvas } from "./SecchetoCanvas"
import { SecchetoCoast } from "./SecchetoCoast"
import { SecchetoFilmStudy, useSecchetoFilmStudy } from "./SecchetoFilmStudy"
import { SecchetoModel } from "./SecchetoModel"
import { SecchetoPov } from "./SecchetoPov"
import { useSecchetoJourney } from "./use-seccheto-journey"
import styles from "./seccheto.module.css"

function watchFullscreen(update: () => void) {
  document.addEventListener("fullscreenchange", update)
  return () => document.removeEventListener("fullscreenchange", update)
}

export function SecchetoVisit() {
  const reduced = useMotionPreference()
  const { track, stage, position, building, select, go } = useSecchetoJourney(reduced)
  const [ready, setReady] = useState(false)
  const [pano, setPano] = useState<string>()
  const [model, setModel] = useState(false)
  const [showBlender, setShowBlender] = useState(true)
  const [readyBlender, setReadyBlender] = useState<string>()
  const screen = useSyncExternalStore(watchFullscreen,
    () => document.fullscreenElement ? "full" : document.fullscreenEnabled ? "available" : "off", () => "off")
  const fullscreen = screen === "full"
  const [denied, setDenied] = useState(false)
  const types = useRef<HTMLDivElement>(null)
  const visit = visitFor(building)
  const last = visit.length - 1
  const index = Math.min(last, Math.round(position))
  const chapter = visit[index]
  const place = index === 0 ? "Il masterplan" : chapter.file === "costa" ? "Il territorio"
    : index === 1 ? `Seccheto · Tipo ${building}`
    : index < 4 ? `Tipo ${building} · Piano terra` : index === 4 ? `Tipo ${building} · Dal piano terra al primo` : `Tipo ${building} · Primo piano`
  const live = ready && !reduced
  const photographic = useSecchetoFilmStudy(building, position, stage)
  const filmReady = !!photographic && readyBlender === photographic.sheet
  const covered = live && filmReady && showBlender && photographic.opacity === 1
  const timing = coastTiming[building]
  const dissolve = Math.min(1, Math.max(0, (position - timing.dissolveStart) / (timing.videoStart - timing.dissolveStart)))
  const sceneOpacity = live ? 1 - dissolve * dissolve * (3 - 2 * dissolve) : 0
  const coastProgress = Math.min(1, Math.max(0, (position - timing.videoStart) / (timing.end - timing.videoStart)))
  async function expand() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else await document.documentElement.requestFullscreen()
    } catch { setDenied(true) }
  }

  return <section ref={track} id="home" className={styles.track}
    style={{ "--stops": last } as CSSProperties} aria-label="Visita di Seccheto">
    <div ref={stage} className={styles.stage} data-view={chapter.file} data-motion={reduced ? "reduced" : "scroll"}
      data-renderer={live ? "webgl" : "poster"} data-building={building}
      style={{ "--journey-progress": `${100 * position / last}%` } as CSSProperties}>
      {!live && visit.map((item, i) => {
        if (Math.abs(position - i) > 1.65) return null
        const t = Math.min(1, Math.max(0, (position - i + .81) / .62))
        if (i > 0 && t === 0) return null
        return <div key={item.label} className={styles.layer} style={{ opacity: i === 0 ? 1 : t * t * (3 - 2 * t) }}>
          <picture>
            {(item.file === "aerea" || item.file.startsWith("facciata-") || item.file === "living" || item.file === "camera" || (building === "E" && i >= 2 && item.file !== "costa")) &&
              <source media="(orientation: portrait)" srcSet={`/seccheto/${item.file}-verticale.jpg`} />}
            <Image src={shot(item.file)} alt={item.detail} fill sizes="100vw" unoptimized
            loading={i === 0 ? "eager" : "lazy"} fetchPriority={i === 0 ? "high" : "auto"} />
          </picture>
        </div>
      })}
      {live && position > timing.preload && <SecchetoCoast progress={coastProgress} />}
      {!reduced && <SecchetoCanvas building={building} position={position} covered={covered} onReady={setReady} opacity={sceneOpacity} />}
      {live && photographic && <SecchetoFilmStudy study={photographic}
        ready={filmReady} enabled={showBlender} onReady={setReadyBlender} />}
      <div className={styles.shade} />
      {position < .36 && <div className={live ? styles.projectedPins : styles.pinPlane}>
        {(["D", "E"] as const).map(value => <button key={value} className={styles.pin}
          style={{left: `var(--roof-${value}-x)`, top: `var(--roof-${value}-y)`}}
          aria-label={`Visita l’edificio di tipo ${value}`} onClick={() => {
            types.current?.querySelector<HTMLButtonElement>(`[data-type="${value}"]`)?.focus({ preventScroll: true })
            select(value)
          }}>{value}</button>)}
      </div>}
      <div className={styles.frame}>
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
            {live && photographic && filmReady && photographic.opacity > .25 && <button className={styles.filmToggle}
              onClick={() => setShowBlender(value => !value)} aria-pressed={showBlender}>
              Resa Blender
            </button>}
          </div>
          <div className={styles.actions}>
            <div ref={types} className={styles.types} role="group" aria-label="Scegli edificio">
              {(["D", "E"] as const).map(value => <button key={value} data-type={value} onClick={() => select(value)}
                aria-pressed={building === value}>Tipo {value}</button>)}
            </div>
            {(chapter.file === "living" || chapter.file === "camera") &&
              <button className={styles.cta} onClick={() => setPano(chapter.file)}><Rotate3D size={18}/> Guarda a 360°</button>}
            {index === last ? <a className={styles.cta} href="#manifesto">
              Scopri il progetto <ArrowDown size={16}/></a>
              : <button className={styles.cta} onClick={() => go(index + 1)}>
                <span className={chapter.file === "living" || chapter.file === "camera" ? styles.nextInterior : undefined}>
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
          <button className={styles.map} onClick={() => setModel(true)}>Modello 3D ↗</button>
        </div>
      </div>
    </div>
    {pano && <SecchetoPov src={`/seccheto/${pano}-360.jpg`} onClose={() => setPano(undefined)} />}
    {model && <SecchetoModel initial={building} onClose={() => setModel(false)} />}
  </section>
}
