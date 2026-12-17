import { ArrowDown } from "lucide-react"

import { type ChapterId, journey } from "@/lib/site"
import { cn } from "@/lib/utils"

type Tone = "light" | "dark"

const number = (id: ChapterId) => String(journey.findIndex(c => c.id === id) + 1).padStart(2, "0")
const accent = (tone: Tone) => (tone === "dark" ? "text-[#e2c8a9]" : "text-[#42604f]")

/** The chapter number and name above a section title: the page reads as one route. */
export function Chapter({ id, tone = "light", className }: { id: ChapterId; tone?: Tone; className?: string }) {
  const chapter = journey.find(c => c.id === id)!
  return (
    <p className={cn("flex items-center gap-3 text-xs uppercase tracking-[0.24em]", accent(tone), className)}>
      <span className="font-heading text-lg leading-none tracking-normal">{number(id)}</span>
      <span aria-hidden="true" className="h-px w-8 bg-current opacity-50" />
      {chapter.label}
    </p>
  )
}

/** A quiet signpost at the end of a section towards the next chapter. */
export function NextChapter({ from, tone = "light", className }: { from: ChapterId; tone?: Tone; className?: string }) {
  const next = journey[journey.findIndex(c => c.id === from) + 1]
  if (!next) return null
  const line = tone === "dark" ? "border-[#f7f1e7]/14 text-[#f7f1e7]/72 hover:text-[#f7f1e7]" : "border-[#172522]/14 text-[#172522]/68 hover:text-[#172522]"
  return (
    <a href={`#${next.id}`} className={cn("group mt-12 flex min-h-14 items-center justify-between gap-4 border-t pt-5 text-sm transition sm:mt-16", line, className)}>
      <span className="flex items-baseline gap-3">
        <span className={cn("text-xs uppercase tracking-[0.24em]", accent(tone))}>Prossimo</span>
        <span className="font-heading text-2xl leading-none">{number(next.id)} · {next.label}</span>
      </span>
      <ArrowDown aria-hidden="true" className="size-4 transition motion-safe:group-hover:translate-y-0.5" />
    </a>
  )
}
