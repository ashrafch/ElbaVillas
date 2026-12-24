"use client"

import { usePathname } from "next/navigation"
import { useEffect, useState } from "react"

import { secondaryNav, siteConfig } from "@/lib/site"

// The nine villas belong to "Ville" in the header, so their own anchor never lights a different entry.
const anchors = [...siteConfig.navItems, ...secondaryNav].map(({ href }) => href).filter(href => href !== "#disponibilita")

/** The anchor of the section that crosses the upper part of the screen, if any. */
export function useSection() {
  const [current, setCurrent] = useState<string>()
  useEffect(() => {
    let frame = 0
    const pick = () => {
      frame = 0
      const line = window.innerHeight * 0.4
      let found: string | undefined
      for (const href of anchors) {
        const el = document.getElementById(href.slice(1))
        if (el && el.getBoundingClientRect().top <= line) found = href
      }
      setCurrent(found)
    }
    const queue = () => { if (!frame) frame = requestAnimationFrame(pick) }
    pick()
    window.addEventListener("scroll", queue, { passive: true })
    window.addEventListener("resize", queue)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener("scroll", queue)
      window.removeEventListener("resize", queue)
    }
  }, [])
  return current
}

/** Section links work from every page: outside the landing they lead back to it. */
export function useAnchor() {
  const base = usePathname() === "/" ? "" : "/"
  return (href: string) => base + href
}
