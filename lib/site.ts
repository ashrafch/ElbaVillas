import type { SiteConfig } from "@/types/site"

export const siteConfig: SiteConfig = {
  name: "Elba Luce Villas",
  claim: "Residenze in pietra e intonaco sopra il mare di Seccheto",
  description:
    "Nove residenze sul pendio di Seccheto, Isola d’Elba. Visita le ville scorrendo, entra nelle piante piano per piano e guarda le stanze a 360°.",
  location: "Seccheto, Isola d’Elba",
  email: "info@elbalucevillas.it",
  // In page order. The header lights the section on screen (use-section.ts).
  navItems: [
    { label: "Visita", href: "#home" },
    { label: "Piante", href: "#piante" },
    { label: "Progetto", href: "#progetto" },
    { label: "Ville", href: "#ville" },
    { label: "Interni", href: "#architettura" },
    { label: "Seccheto", href: "#location" },
    { label: "Disponibilità", href: "#disponibilita" },
  ],
}

/** Sections reachable from the footer only: the header keeps the main route. */
export const secondaryNav = [
  { label: "Costi e rendita", href: "#investimento" },
  { label: "Domande frequenti", href: "#domande" },
  { label: "Contatti", href: "#contatti" },
]

export const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://elba-villas.vercel.app"
