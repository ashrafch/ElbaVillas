import type { SiteConfig } from "@/types/site"

export const siteConfig: SiteConfig = {
  name: "Elba Luce Villas",
  claim: "Residenze contemporanee tra mare, pietra e macchia mediterranea",
  description:
    "Un complesso di ville private pensato per chi cerca un rapporto autentico con la luce dell'Isola d'Elba, senza rinunciare a privacy, architettura e servizi.",
  location: "Isola d'Elba, Toscana",
  email: "info@elbalucevillas.it",
  phone: "+39 0565 000 000",
  // The page's route, in order: the header shows the first chapters, the rest follow on the page.
  navItems: [
    { label: "Visita", href: "#home" },
    { label: "Piante", href: "#piante" },
    { label: "Progetto", href: "#progetto" },
    { label: "Ville", href: "#ville" },
    { label: "Interni", href: "#architettura" },
    { label: "Seccheto", href: "#location" },
    { label: "Disponibilità", href: "#disponibilita" },
  ],
  socialLinks: [
    { label: "Instagram", href: "#" },
    { label: "LinkedIn", href: "#" },
  ],
}

/** The landing as one route: every section after the hero names its chapter and the next one. */
export const journey = [
  { id: "home", label: "La visita" },
  { id: "piante", label: "Le piante" },
  { id: "progetto", label: "Il progetto" },
  { id: "ville", label: "Le ville" },
  { id: "architettura", label: "Interni e materiali" },
  { id: "location", label: "Seccheto" },
  { id: "avanzamento", label: "Il percorso" },
  { id: "disponibilita", label: "Disponibilità" },
  { id: "investimento", label: "Investimento" },
  { id: "contatti", label: "Contatti" },
] as const

export type ChapterId = (typeof journey)[number]["id"]
