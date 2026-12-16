import data from "./seccheto-plans.json"
import { panoramaFor, shot, visitFor } from "./seccheto"

export type Home = "D" | "E"
export type Floor = "terra" | "primo"
export type View = "facciata" | Floor

// The hero tells the explorer which type the visitor was looking at.
export const planHomeEvent = "elba:seccheto-home"

type Survey = {
  id: string; kind: "interno" | "terrazzo"; area: number; label: number[]
  outline: string; contains: string[]; chapters: number[]
}
// heading: direction of the pose on the plan image, 0 = up, clockwise.
type Spot = { chapter: number; x: number; y: number; heading: number }

export type Room = {
  id: string; number: string; name: string; indicative: boolean; area: number
  floor: Floor; x: number; y: number; outline: string; terrace: boolean
  // heading: compass bearing of the panorama's centre, 0 = north, clockwise.
  view?: { chapter: number; src: string; poster: string; heading: number; title: string }
}

export const floors: { id: Floor; label: string }[] = [
  { id: "terra", label: "Piano terra" },
  { id: "primo", label: "Primo piano" },
]

/** Top view of the floor, 16:9, the plan square in the middle (see `square`). */
export function planImage(home: Home, floor: Floor, light: "giorno" | "sera", small = false) {
  return `/seccheto/piante/${home}-${floor}-${light}${small ? "-1000" : ""}.webp`
}

export function facade(home: Home) {
  return shot(home === "D" ? "facciata-d" : "facciata-e")
}

// One 16:9 frame for the whole journey (scripts/masterplan/volo_piante.py): the
// dusk facade, the flight, and the top view with the plan square in the middle
// 80 % of the height.
export const square = { left: .275, top: .1, size: .45, height: .8 }

export function duskFacade(home: Home, small = false) {
  return `/seccheto/piante/${home}-facciata${small ? "-1000" : ""}.webp`
}

export function flight(home: Home, floor: Floor, back = false) {
  return `/seccheto/piante/${home}-${floor}-volo${back ? "-indietro" : ""}.mp4`
}

/** Where the floor stands on the dusk facade, 0-1 of the frame from the top left. */
export function band(home: Home, floor: Floor): number[][] {
  return survey(home, floor)?.facade ?? []
}

/** Interior area and room names of each floor, for the facade preview card. */
export function summary(home: Home) {
  const rooms = roomsOf(home)
  return floors.map(({ id, label }) => {
    const own = rooms.filter(r => r.floor === id && r.area > 0)
    const inside = own.filter(r => !r.terrace)
    const names = [...new Set(own.filter(r => r.name !== "Scala").map(r => r.name))]
    return { id, label, area: Math.round(inside.reduce((sum, r) => sum + r.area, 0)), names }
  })
}

// The studio's model has walls, slabs and staged furniture but no room names.
// The studio's furniture and the visit decide a name. Other rooms carry the
// furniture proposed by scripts/masterplan/arredo_stanze.py, chosen from size
// and floor: they stay indicative until the studio sends the numbered plan.
function naming(room: Survey, floor: Floor): [string, boolean] {
  if (room.kind === "terrazzo") return [floor === "terra" ? "Portico" : "Loggia", false]
  if (room.contains.includes("letto")) return ["Camera", false]
  if (room.contains.includes("divano")) return ["Soggiorno", false]
  if (room.contains.includes("scala")) return ["Scala", false]
  if (room.contains.includes("cucina")) return ["Cucina", true]
  if (room.contains.includes("bagno")) return ["Bagno", true]
  if (room.contains.includes("camera")) return ["Camera", true]
  if (room.area < 7) return ["Bagno", true]
  if (room.area < 9) return ["Studio", true]
  return [floor === "terra" ? "Cucina" : "Camera", true]
}

type Plan = { rooms: Survey[]; spots: Spot[]; angle: number; facade?: number[][] }

function survey(home: Home, floor: Floor) {
  return (data as Record<string, Plan>)[`${home}-${floor}`]
}

export function roomsOf(home: Home): Room[] {
  const rooms: Room[] = []
  for (const { id: floor } of floors) {
    const plan = survey(home, floor)
    if (!plan) continue
    // Each room shows the last visit pose looking into it; a pose left over
    // goes to a terrace of the floor without one (the D loggia is framed from
    // past the edge of the plan), otherwise it stands on the plan by itself.
    const used = new Set<number>()
    const floorRooms = plan.rooms.map(room => {
      const chapter = [...room.chapters].reverse().find(c => !used.has(c))
      if (chapter !== undefined) used.add(chapter)
      return { room, spot: plan.spots.find(s => s.chapter === chapter) }
    })
    for (const spot of plan.spots.filter(s => !used.has(s.chapter))) {
      const terrace = floorRooms.find(r => r.room.kind === "terrazzo" && !r.spot)
      if (terrace) { terrace.spot = spot; used.add(spot.chapter) }
    }
    for (const { room, spot } of floorRooms) {
      const [name, indicative] = naming(room, floor)
      rooms.push({ id: room.id, number: "", name, indicative, area: room.area, floor,
        x: room.label[0], y: room.label[1], outline: room.outline, terrace: room.kind === "terrazzo",
        view: spot && withView(home, spot, plan.angle) })
    }
    for (const spot of plan.spots.filter(s => !used.has(s.chapter))) {
      const view = withView(home, spot, plan.angle)
      if (!view) continue
      const name = view.title.replace(/^(Il|La|Lo|L’)\s*/, "")
      rooms.push({ id: `${home}-${floor}-v${spot.chapter}`, number: "", name: name[0].toUpperCase() + name.slice(1),
        indicative: false, area: 0, floor, x: spot.x, y: spot.y, outline: "", terrace: false, view })
    }
  }
  rooms.forEach((room, i) => { room.number = String(i + 1).padStart(2, "0") })
  return rooms
}

// The plan is turned by `angle` to square its walls with the frame; the scene's +y is north.
function withView(home: Home, spot: Spot, angle: number) {
  const pano = panoramaFor(home, spot.chapter)
  if (!pano) return undefined
  const chapter = visitFor(home)[spot.chapter]
  return { chapter: spot.chapter, src: pano.src, poster: pano.poster,
    heading: ((spot.heading - angle) % 360 + 360) % 360, title: chapter?.title ?? pano.title }
}

export function spotsOf(home: Home, floor: Floor) {
  return survey(home, floor)?.spots ?? []
}
