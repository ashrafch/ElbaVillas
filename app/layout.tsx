import type { Metadata, Viewport } from "next"

import { testo, titoli } from "@/lib/fonts"
import { siteConfig, siteUrl } from "@/lib/site"
import "./globals.css"

const title = "Elba Luce Villas | Ville a Seccheto, Isola d’Elba"

// Canonical addresses are set page by page.
export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  applicationName: siteConfig.name,
  title: { default: title, template: "%s | Elba Luce Villas" },
  description: siteConfig.description,
  openGraph: { title, description: siteConfig.description, type: "website", locale: "it_IT", siteName: siteConfig.name },
  twitter: { card: "summary_large_image", title, description: siteConfig.description },
  robots: { index: true, follow: true },
}

export const viewport: Viewport = { themeColor: "#0f2e38" }

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="it" data-scroll-behavior="smooth" className={`${titoli.variable} ${testo.variable} h-full antialiased`}>
      <body className="min-h-full bg-background text-foreground">{children}</body>
    </html>
  )
}
