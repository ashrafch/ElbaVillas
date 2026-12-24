import type { Building } from "@/components/masterplan/seccheto-route"

// pose: where the route ends on the sea and the return flight takes over (same frame).
// The WebGL comparison scene fades its coastal backdrop in before that and stops at videoStart.
export const coastTiming = {
  D: { pose: 8.4, backdropStart: 7.79, backdropEnd: 8.08, videoStart: 8.44 },
  E: { pose: 6, backdropStart: 5.7, backdropEnd: 5.97, videoStart: 6.04 },
} as const

const exterior = [
  { title: "Seccheto", label: "Il complesso", file: "aerea", detail: "Nove ville sul pendio, davanti al mare dell’Elba. Scegli un edificio per avvicinarti." },
  { title: "La facciata", label: "Facciata", file: "facciata-d", detail: "Coppi, pergole e logge su due livelli." },
] as const
// The route ends on the sea; from that very frame the camera flies back to the facade at dusk, where the plans begin.
const plans = { title: "Le piante", label: "Piante", detail: "Al tramonto, scegli un piano sulla villa." } as const

const dVisit = [
  ...exterior,
  { title: "Sul terrazzo", label: "Accesso", file: "soglia-d", detail: "Dal terrazzo si entra in soggiorno. L’accesso è un’ipotesi." },
  { title: "Il soggiorno", label: "Soggiorno", file: "living", detail: "Piano terra, aperto sul portico. L’arredo è una proposta." },
  { title: "La scala", label: "Scala", file: "scala", detail: "Dal soggiorno al primo piano." },
  { title: "Il pianerottolo", label: "Primo piano", file: "piano-d", detail: "In cima alla scala, la porta della seconda camera." },
  { title: "La seconda camera", label: "Camera 2", file: "seconda-camera", detail: "Primo piano. L’arredo è una proposta." },
  { title: "La camera", label: "Camera", file: "camera", detail: "Primo piano, accanto alla loggia. L’arredo è una proposta." },
  { title: "La loggia", label: "Loggia", file: "loggia", detail: "Primo piano, verso il mare. L’affaccio è indicativo." },
  { ...plans, file: "ritorno-d" },
] as const

const eVisit = [
  exterior[0],
  { ...exterior[1], file: "facciata-e" },
  { title: "La soglia", label: "Terrazzo", file: "soglia-e", detail: "Dal terrazzo si entra in casa. L’accesso è un’ipotesi." },
  { title: "Il soggiorno", label: "Soggiorno", file: "living-e", detail: "Piano terra. Soggiorno e arredo sono una proposta." },
  { title: "La scala", label: "Scala", file: "scala-e", detail: "Le tre rampe tra i due livelli." },
  { title: "Il pianerottolo", label: "Primo piano", file: "piano-e", detail: "Lo sbarco della scala al primo piano." },
  { title: "L’affaccio", label: "Affaccio", file: "affaccio-e", detail: "Vista dal vano al primo piano verso il terrazzo." },
  { ...plans, file: "ritorno-e" },
] as const

export function visitFor(building: Building) {
  return building === "D" ? dVisit : eVisit
}

export function shot(file: string) {
  if (file.startsWith("ritorno-")) return `/seccheto/piante/${file.slice(-1).toUpperCase()}-facciata.webp`
  return `/seccheto/visita/${file}.jpg`
}

/** Studio stills have a portrait render; the dusk facade is cropped. */
export function hasPortrait(file: string) {
  return !file.startsWith("ritorno-")
}

/** The flight back to the dusk facade, scrubbed by the last stop. */
export function returnFlight(building: Building) {
  return `/seccheto/piante/${building}-ritorno.mp4`
}

const lenses = { D: [39,39,24,22,18,19,18,22,24], E: [39,39,22,21,18,20,23] }

export function panoramaFor(building: Building, index: number) {
  const view = visitFor(building)[index]
  if (!view || !hasPortrait(view.file)) return
  const src = `/seccheto/visita/${index === 0 ? "D" : building}-${index}-360.jpg`
  return { src, poster: shot(view.file), lens: lenses[building][index], title: view.title }
}
