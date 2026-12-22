"use client"

import { useAnchor } from "@/components/layout/use-section"
import { secondaryNav, siteConfig } from "@/lib/site"

export function SectionLinks() {
  const to = useAnchor()
  return (
    <nav aria-label="Sezioni della pagina">
      <ul className="grid grid-cols-2 gap-x-10 gap-y-1 sm:gap-x-16">
        {[...siteConfig.navItems, ...secondaryNav].map(({ label, href }) => (
          <li key={href}><a href={to(href)} className="inline-block py-1.5 text-granito/80 transition-colors hover:text-luce">{label}</a></li>
        ))}
      </ul>
    </nav>
  )
}
