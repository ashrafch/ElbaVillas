"use client"

import { Rotate3D } from "lucide-react"
import { useState } from "react"

import { SecchetoPov } from "@/components/masterplan/SecchetoPov"
import type { Building } from "@/components/masterplan/seccheto-route"
import { panoramaFor } from "@/lib/seccheto"

/** Opens one stop of the visit at 360°, from any picture of the page. */
export function PanoramaButton({ home, stop, label, className }: { home: Building; stop: number; label: string; className?: string }) {
  const [open, setOpen] = useState(false)
  const pano = panoramaFor(home, stop)
  if (!pano) return null
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} aria-label={`Guarda a 360°: ${label}`} className={`btn btn-foto ${className ?? ""}`}>
        <Rotate3D aria-hidden="true" className="size-5" /> Guarda a 360°
      </button>
      {open && <SecchetoPov {...pano} onClose={() => setOpen(false)} />}
    </>
  )
}
