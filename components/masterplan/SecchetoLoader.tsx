"use client"

import { useEffect, useState } from "react"
import styles from "./seccheto.module.css"

export function SecchetoLoader({ percent, skip, retry }: {
  percent: number; skip: () => void; retry: () => void
}) {
  const [complete, setComplete] = useState(false)
  useEffect(() => {
    if (percent !== 100) return
    const id = setTimeout(() => setComplete(true), 170)
    return () => clearTimeout(id)
  }, [percent])
  if (percent === 100 && complete) return null
  return <div className={styles.loader} data-visit-loading="">
    {percent < 0 ? <>
      <p role="alert">Caricamento della visita interrotto</p>
      <button onClick={retry}>Riprova</button>
    </> : <>
      <div role="progressbar" aria-label="Caricamento della visita" aria-valuenow={percent}
        aria-valuemin={0} aria-valuemax={100} className={styles.dial}>
        <svg aria-hidden="true" viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="48" strokeOpacity=".24" />
          <circle cx="50" cy="50" r="48" pathLength="100" strokeDasharray="100" strokeDashoffset={100-percent}/>
        </svg>
        <span>{percent}<small>%</small></span>
      </div>
      <p>Prepariamo la visita</p>
    </>}
    <button onClick={skip}>Visita per immagini</button>
    <a onClick={skip} href="#manifesto">Vai al progetto ↓</a>
  </div>
}
