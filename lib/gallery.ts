export type GalleryItem = {
  id: string
  src: string
  alt: string
  title: string
  caption: string
  fit?: "contain"
}

// The interiors of the visit: the stop poses of the hero, retouched and furnished as a proposal.
export const galleryItems: GalleryItem[] = [
  {
    id: "soggiorno-d",
    src: "/seccheto/visita/living.jpg",
    alt: "Soggiorno del tipo D con divano in lino, tende chiare e la vetrata aperta sul portico e sul mare",
    title: "Il soggiorno sul portico",
    caption: "Tipo D · Piano terra · Proposta di arredo",
  },
  {
    id: "seconda-camera",
    src: "/seccheto/visita/seconda-camera.jpg",
    alt: "Seconda camera del tipo D con letto, comodino in legno e porta-finestra verso il mare",
    title: "La seconda camera",
    caption: "Tipo D · Primo piano · Proposta di arredo",
  },
  {
    id: "camera",
    src: "/seccheto/visita/camera.jpg",
    alt: "Camera principale del tipo D con letto in lino verde, tende chiare e pavimento in legno",
    title: "La camera principale",
    caption: "Tipo D · Primo piano · Proposta di arredo",
  },
  {
    id: "soggiorno-e",
    src: "/seccheto/visita/living-e.jpg",
    alt: "Zona giorno del tipo E con divano, tavolino in pietra e affaccio sul mare",
    title: "La zona giorno del tipo E",
    caption: "Tipo E · Piano terra · Proposta di arredo",
  },
  {
    id: "loggia",
    src: "/seccheto/visita/loggia.jpg",
    alt: "Il mare al tramonto visto dalla loggia del tipo D, oltre gli alberi e le coperture in coppi",
    title: "Dalla loggia",
    caption: "Tipo D · Primo piano · La vista verso il mare",
  },
]
