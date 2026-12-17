import { type ChapterId, journey } from "@/lib/site"
import { cn } from "@/lib/utils"

type Tone = "light" | "dark"

const number = (id: ChapterId) => String(journey.findIndex(c => c.id === id) + 1).padStart(2, "0")
const accent = (tone: Tone) => (tone === "dark" ? "text-oro" : "text-coppo-scuro")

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
