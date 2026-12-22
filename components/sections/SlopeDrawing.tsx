import slope from "@/lib/pendio.json"
import { cn } from "@/lib/utils"

const top = 58 // the flat ground north of the parcel has no lines: leave it out

/** The real contour lines under the villas, every two metres, from the terrain of the studio's scene
 *  (scripts/masterplan/curve_pendio.py). The two lit points are the homes of the visit. */
export function SlopeDrawing({ className }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox={`0 ${top} ${slope.width} ${slope.height - top}`} preserveAspectRatio="xMidYMid slice"
      className={cn("curve-pendio pointer-events-none", className)}>
      <g fill="none" stroke="currentColor">
        {slope.curves.map(({ level, d }) => (
          <path key={level} d={d} vectorEffect="non-scaling-stroke" strokeWidth={level % 10 === 0 ? 1.6 : 0.8} strokeOpacity={level % 10 === 0 ? 0.55 : 0.32} />
        ))}
      </g>
    </svg>
  )
}
