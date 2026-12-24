import type { Metadata } from "next"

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
    { label: "Interni", href: "#architettura" },
    { label: "Ville", href: "#ville" },
    { label: "Seccheto", href: "#location" },
    { label: "Investimento", href: "#investimento" },
  ],
}

/** Sections reachable from the footer only: the header keeps the main route. */
export const secondaryNav = [
  { label: "Le nove ville", href: "#disponibilita" },
  { label: "Domande frequenti", href: "#domande" },
  { label: "Contatti", href: "#contatti" },
]

export const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://elba-villas.vercel.app"

/** Title, address and link preview of an inner page. The picture is the one of the home page. */
export function pageMetadata(title: string, description: string, path: string): Metadata {
  const preview = { title: `${title} | ${siteConfig.name}`, description, images: ["/opengraph-image.jpg"] }
  return {
    title, description, alternates: { canonical: path },
    openGraph: { ...preview, url: path, type: "website", locale: "it_IT", siteName: siteConfig.name },
    twitter: { ...preview, card: "summary_large_image" },
  }
}
