import { projectMedia } from "@/lib/project-media"

export type GalleryItem = {
  id: string
  src: string
  alt: string
  title: string
  caption: string
  fit?: "contain"
}

export const galleryItems: GalleryItem[] = [
  { id: "pergola", ...projectMedia.pergola, title: "Pietra e pergolati", caption: "Render di progetto" },
  {
    id: "camera",
    src: "/seccheto/camera.jpg",
    alt: "Camera del tipo D, con letto in lino, ampie aperture e pavimento chiaro",
    title: "La camera del tipo D",
    caption: "Studio d’interni",
  },
  { id: "pianta", ...projectMedia.upperFloor, title: "Il primo piano", caption: "Render di progetto", fit: "contain" },
  {
    id: "distribuzione-d",
    src: "/seccheto/pianta.jpg",
    alt: "Vista dall’alto del tipo D a tetto aperto, con i vani scala e le terrazze lungo la facciata",
    title: "Le terrazze del tipo D",
    caption: "Vista ricavata dal modello dello studio",
    fit: "contain",
  },
]
