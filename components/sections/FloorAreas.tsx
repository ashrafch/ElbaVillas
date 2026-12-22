import { type residence, residences } from "@/lib/residences"

type Residence = ReturnType<typeof residence>

const whole = (floor: Residence["floors"][number]) => floor.rooms.reduce((sum, r) => sum + r.area, 0)
// One scale for both homes, so the bars compare: the widest floor fills the row.
const widest = Math.max(...residences.flatMap(r => r.floors.map(whole)))
const metres = (area: number) => area.toLocaleString("it-IT", { maximumFractionDigits: 1 })

/** The rooms of a home drawn to scale, floor by floor. Dashed rooms are outdoors. */
export function FloorAreas({ r }: { r: Residence }) {
  return (
    <div className="space-y-4">
      {r.floors.map(floor => (
        <div key={floor.id}>
          <p className="flex justify-between text-sm">
            <span>{floor.label}</span><span className="text-pietra">{metres(Math.round(floor.area))} m² interni</span>
          </p>
          <ul className="mt-1.5 flex gap-1" style={{ width: `${(whole(floor) / widest) * 100}%` }}>
            {floor.rooms.map(room => (
              <li key={room.id} title={`${room.name}, ${metres(room.area)} m²`} style={{ flexGrow: room.area, flexBasis: 0 }}
                className={`min-w-0 overflow-hidden rounded-md py-1.5 ${room.area < 9 ? "px-1.5" : "px-2"} text-xs leading-4 ${room.terrace ? "border border-dashed border-pietra/60 text-pietra" : "bg-granito-2"}`}>
                {/* Small rooms keep their block; the name shows where it fits, and always reaches screen readers. */}
                <span className={`block truncate ${room.area < 9 ? "opacity-0" : ""} ${room.area > 4.4 ? "xl:opacity-100" : ""}`}>{room.name}</span>
                <span className={`block whitespace-nowrap text-pietra ${room.area < 9 ? "opacity-0" : ""}`}>{metres(room.area)} m²</span>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  )
}
