"use client"

import type { ReactNode } from "react"

import { type Home, planHomeEvent } from "@/lib/seccheto-plans"

/** Jumps back to the plans with the chosen home already on its facade. */
export function ExplorePlansLink({ home, className, children }: { home: Home; className?: string; children: ReactNode }) {
  return (
    <a href="#piante" className={className}
      onClick={() => window.dispatchEvent(new CustomEvent(planHomeEvent, { detail: home }))}>
      {children}
    </a>
  )
}
