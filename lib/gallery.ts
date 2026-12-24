import type { Building } from "@/components/masterplan/seccheto-route"

export type GalleryItem = {
  src: string
  alt: string
  title: string
  place: string
  // The stop of the visit this picture comes from: it opens the same room at 360°.
  home: Building
  stop: number
}

// The rooms of the visit: the stop poses of the hero, retouched and furnished as a proposal.
// The loggia opens the project section instead (ProjectSection).
export const galleryItems: GalleryItem[] = [
  {
    src: "/seccheto/visita/living.jpg", home: "D", stop: 3,
    alt: "Soggiorno con divano in lino, tende chiare e la vetrata aperta sul portico e sul mare",
    title: "Il soggiorno sul portico", place: "Tipo D, piano terra",
  },
  {
    src: "/seccheto/visita/living-e.jpg", home: "E", stop: 3,
    alt: "Zona giorno con divano, tavolino in pietra e affaccio sul mare",
    title: "La zona giorno", place: "Tipo E, piano terra",
  },
  {
    src: "/seccheto/visita/camera.jpg", home: "D", stop: 7,
    alt: "Camera principale con letto in lino verde, tende chiare e pavimento in legno",
    title: "La camera principale", place: "Tipo D, primo piano",
  },
  {
    src: "/seccheto/visita/seconda-camera.jpg", home: "D", stop: 6,
    alt: "Seconda camera con letto, comodino in legno e porta-finestra verso il mare",
    title: "La seconda camera", place: "Tipo D, primo piano",
  },
]

export const materials = [
  { title: "Pietra", text: "Nei basamenti e nei muri che reggono portici e terrazze." },
  { title: "Coppi", text: "Sui tetti, come nei borghi della costa." },
  { title: "Legno", text: "Nei pavimenti e nei pergolati che filtrano la luce." },
  { title: "Lino", text: "Alle finestre: tende leggere, il mare resta in vista." },
]
