import { cn } from "@/lib/utils"

// Contour lines of a slope: the motif of "Abitare il pendio". Nested curves drawn once on the
// server from a few sine waves whose phase drifts line by line, so they bunch and open like a hillside.
const width = 1200
const height = 600

function contour(i: number, lines: number) {
  const t = i / lines
  const points: string[] = []
  for (let x = 0; x <= width; x += 24) {
    const u = x / width
    const y = height * (0.04 + t * 0.98)
      + 46 * Math.sin(u * 5.2 + t * 2.4)
      + 22 * Math.sin(u * 11.7 - t * 3.1 + 1.3)
      + 70 * Math.sin(u * 2.1 + 0.6) * (1 - t)
    points.push(`${x === 0 ? "M" : "L"}${x} ${y.toFixed(1)}`)
  }
  return points.join(" ")
}

export function ContourLines({ lines = 18, className }: { lines?: number; className?: string }) {
  return (
    <svg aria-hidden="true" viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none"
      className={cn("pointer-events-none absolute inset-0 h-full w-full", className)}>
      <g fill="none" stroke="currentColor" strokeWidth="1" vectorEffect="non-scaling-stroke">
        {Array.from({ length: lines }, (_, i) => (
          <path key={i} d={contour(i, lines)} strokeOpacity={i % 5 === 0 ? 1 : 0.55} vectorEffect="non-scaling-stroke" />
        ))}
      </g>
    </svg>
  )
}
