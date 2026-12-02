import { projectMedia } from "./project-media"
import type { Building } from "@/components/masterplan/seccheto-route"

const exterior = [
  { title: "Seccheto", label: "Il complesso", file: "aerea", detail: "Scegli un edificio per avvicinarti alla facciata." },
  { title: "La facciata", label: "Facciata", file: "facciata-d", detail: "Coppi, pergole e logge su due livelli." },
] as const

const dVisit = [
  ...exterior,
  { title: "Sul terrazzo", label: "Accesso", file: "facciata-d", detail: "Piano terra · Accesso al soggiorno ipotizzato dal terrazzo." },
  { title: "Il soggiorno", label: "Living", file: "living", detail: "Piano terra · Proposta di arredo" },
  { title: "La scala", label: "Scala", file: "scala", detail: "Dal soggiorno al primo piano." },
  { title: "Il pianerottolo", label: "Primo piano", file: "pianta", detail: "In cima alla scala, la porta della camera." },
  { title: "La camera", label: "Camera", file: "camera", detail: "Primo piano · Proposta di arredo" },
  { title: "La loggia", label: "Loggia", file: "loggia", detail: "Primo piano · Affaccio indicativo" },
  { title: "Verso il mare", label: "Costa", file: "costa", detail: "Una ripresa della costa elbana." },
] as const

export function visitFor(building: Building) {
  return building === "D" ? dVisit : exterior
}

export function shot(file: string, building: Building) {
  if (file === "costa") return projectMedia.coast.src
  return `/seccheto/${file === "facciata-d" && building === "E" ? "facciata-e" : file}.jpg`
}
