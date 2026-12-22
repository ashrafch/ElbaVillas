"use client"

import styles from "./seccheto.module.css"

/** Tells that the film is on its way. The visit already works on its stills, so nothing waits for it. */
export function SecchetoLoader({ percent, retry }: { percent: number; retry: () => void }) {
  if (percent === 100) return null
  if (percent < 0) return <p className={styles.loader} data-visit-loading="" role="alert">
    Visita non caricata.
    <button type="button" onClick={retry}>Riprova</button>
  </p>
  return <p className={styles.loader} data-visit-loading="">
    <span role="progressbar" aria-label="Caricamento della visita animata" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100}>
      <i style={{ width: `${percent}%` }} />
    </span>
    Carico la visita
  </p>
}
