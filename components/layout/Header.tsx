"use client"

import { useEffect, useState } from "react"

import { MobileMenu } from "@/components/layout/MobileMenu"
import { useAnchor, useSection } from "@/components/layout/use-section"
import { siteConfig } from "@/lib/site"
import { cn } from "@/lib/utils"

/** Transparent over the opening film, solid as soon as the page moves. `solid` for pages without a film. */
export function Header({ solid = false }: { solid?: boolean }) {
  const [scrolled, setScrolled] = useState(false)
  const active = solid || scrolled
  const current = useSection()
  const to = useAnchor()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  return (
    <>
      <a href="#main-content" className="btn btn-luce sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100]">
        Salta al contenuto
      </a>
      <header className={cn("fixed inset-x-0 top-0 z-50 text-granito transition-colors duration-300", active ? "bg-mare" : "bg-transparent")}>
        <div className="container-premium flex h-18 items-center justify-between gap-3 sm:gap-6">
          <a href={to("#home")} className="rounded-sm whitespace-nowrap font-heading text-[1.45rem] leading-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-luce">
            {siteConfig.name}
          </a>
          <nav className="hidden items-center gap-1 xl:flex" aria-label="Navigazione principale">
            {siteConfig.navItems.map((item) => (
              <a key={item.href} href={to(item.href)} aria-current={item.href === current ? "location" : undefined}
                className="rounded-md px-3 py-2 text-[0.9375rem] text-granito/80 transition-colors hover:text-granito focus-visible:outline-2 focus-visible:outline-luce aria-[current]:text-luce">
                {item.label}
              </a>
            ))}
          </nav>
          <a href={to("#contatti")} className={cn("btn min-h-10 py-2 whitespace-nowrap max-xl:ml-auto max-sm:px-3.5", active ? "btn-luce" : "btn-linea")}>
            <span className="sm:hidden" aria-hidden="true">Dossier</span><span className="max-sm:sr-only">Richiedi il dossier</span>
          </a>
          <MobileMenu current={current} />
        </div>
      </header>
    </>
  )
}
