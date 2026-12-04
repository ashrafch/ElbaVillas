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
  { title: "Verso il mare", label: "Costa", file: "costa", detail: "Ripresa del territorio" },
] as const

const eVisit = [
  exterior[0],
  { ...exterior[1], file: "facciata-e" },
  { title: "La soglia", label: "Terrazzo", file: "soglia-e", detail: "Piano terra · Accesso ipotizzato dal terrazzo." },
  { title: "Il soggiorno", label: "Living", file: "living-e", detail: "Piano terra · Proposta di soggiorno e arredo." },
  { title: "La scala", label: "Scala", file: "scala-e", detail: "Le tre rampe tra i due livelli." },
  { title: "Il pianerottolo", label: "Primo piano", file: "piano-e", detail: "Lo sbarco della scala al primo piano." },
  { title: "L’affaccio", label: "Affaccio", file: "affaccio-e", detail: "Vista dal vano al primo piano verso il terrazzo." },
] as const

export function visitFor(building: Building) {
  return building === "D" ? dVisit : eVisit
}

export function shot(file: string) {
  if (file === "costa") return projectMedia.coast.src
  return `/seccheto/${file}.jpg`
}
