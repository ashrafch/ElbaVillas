"use client"

import { useEffect, useState } from "react"

import { journey } from "@/lib/site"

/** Index in `journey` of the chapter that crosses the upper part of the screen, -1 before the first. */
export function useChapter() {
  const [index, setIndex] = useState(-1)
  useEffect(() => {
    const pick = () => {
      const line = window.innerHeight * 0.4
      let current = -1
      journey.forEach(({ id }, i) => {
        const el = document.getElementById(id)
        if (el && el.getBoundingClientRect().top <= line) current = i
      })
      setIndex(current)
    }
    pick()
    window.addEventListener("scroll", pick, { passive: true })
    window.addEventListener("resize", pick)
    return () => { window.removeEventListener("scroll", pick); window.removeEventListener("resize", pick) }
  }, [])
  return index
}
