import { type Home, roomsOf } from "@/lib/seccheto-plans"

// The two home types of the landing, read from the same surveyed plans as the explorer:
// areas and room counts follow the studio's model and stay indicative until the numbered plans.
const copy: Record<Home, { title: string; description: string }> = {
  D: {
    title: "Dal portico alla loggia",
    description: "Il soggiorno si apre sul portico. In cima alla scala, due camere: la principale prosegue nella loggia sotto il pergolato, verso il mare.",
  },
  E: {
    title: "Due piani attorno al vuoto",
    description: "Dalla soglia, la zona giorno si affaccia sul vuoto a doppia altezza. La scala lo costeggia fino alle due camere del primo piano.",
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
    specs: [
      { label: "Interni", value: `${inside} m²` },
      { label: "Camere", value: String(count("Camera")) },
      { label: "Bagni", value: String(count("Bagno")) },
      { label: "Piani", value: "2" },
    ],
  }
}

export const residences = (["D", "E"] as const).map(residence)
