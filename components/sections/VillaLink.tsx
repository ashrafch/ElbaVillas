"use client"

import type { ReactNode } from "react"

import { villaInquiryEvent } from "@/lib/villas"

/** Goes to the form with this villa already chosen: on a phone straight to its first line. */
export function VillaLink({ id, className, children }: { id: string; className?: string; children: ReactNode }) {
  return (
    <a href="#modulo" className={className} onClick={() => window.dispatchEvent(new CustomEvent(villaInquiryEvent, { detail: id }))}>
      {children}
    </a>
  )
}
