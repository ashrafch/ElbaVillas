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

// The interiors of the visit: the stop poses of the hero, retouched and furnished as a proposal.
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
  {
    src: "/seccheto/visita/loggia.jpg", home: "D", stop: 8,
    alt: "Il mare al tramonto visto dalla loggia, oltre gli alberi e le coperture in coppi",
    title: "La vista dalla loggia", place: "Tipo D, primo piano",
  },
]

// Details cut from the pictures of the project.
export const materials = [
  { title: "Pietra", src: "/images/materiali/pietra.webp", text: "Nei basamenti e nei muri che reggono portici e terrazze." },
  { title: "Coppi", src: "/images/materiali/coppi.webp", text: "Sui tetti, come nei borghi della costa." },
  { title: "Legno", src: "/images/materiali/legno.webp", text: "Nei pavimenti e nei pergolati che filtrano la luce." },
  { title: "Lino", src: "/images/materiali/lino.webp", text: "Alle finestre: tende leggere, il mare resta in vista." },
]
