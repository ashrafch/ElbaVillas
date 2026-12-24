import { type Home, floors, roomsOf } from "@/lib/seccheto-plans"

// The two home types of the landing, read from the same surveyed plans as the explorer:
// areas and room counts follow the studio's model and stay indicative until the numbered plans.
const copy: Record<Home, { title: string; description: string }> = {
  D: {
    title: "Dal portico alla loggia",
    description: "Il soggiorno si apre sul portico. In cima alla scala ci sono due camere: la principale continua nella loggia, verso il mare.",
  },
  E: {
    title: "Due piani attorno al vuoto",
    description: "La zona giorno ha un vuoto a doppia altezza. La scala lo costeggia fino alle due camere del primo piano.",
  },
}

export function residence(home: Home) {
  const rooms = roomsOf(home)
  const count = (name: string) => rooms.filter(r => r.name === name).length
  const inside = Math.round(rooms.filter(r => !r.terrace).reduce((sum, r) => sum + r.area, 0))
  return {
    home,
    name: `Tipo ${home}`,
    facade: `/seccheto/piante/${home}-facciata.webp`,
    alt: home === "D"
      ? "Facciata del tipo D al tramonto, con portico, loggia e finestre illuminate"
      : "Facciata del tipo E al tramonto, con terrazzi e finestre illuminate su due piani",
    ...copy[home],
    inside,
    specs: [`${inside} m² interni`, `${count("Camera")} camere`, `${count("Bagno")} bagni`, `${floors.length} piani`],
  }
}

export const residences = (["D", "E"] as const).map(residence)
