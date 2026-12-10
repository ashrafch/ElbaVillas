"use client"

import { ArrowUpRight } from "lucide-react"
import { useEffect, useState } from "react"

import { MobileMenu } from "@/components/layout/MobileMenu"
import { siteConfig } from "@/lib/site"
import { cn } from "@/lib/utils"

export function Header() {
  const [scrolled, setScrolled] = useState(false)
  const [hovered, setHovered] = useState(false)
  const active = scrolled || hovered

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:bg-white focus:px-4 focus:py-3 focus:text-sm focus:text-[#172522] focus:shadow-xl"
      >
        Salta al contenuto
      </a>
      <header
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        className={cn(
          "fixed inset-x-0 top-0 z-50 border-b transition-all duration-500",
          active
            ? "border-white/10 bg-[#172522]/86 shadow-sm backdrop-blur-xl"
            : "border-transparent bg-transparent"
        )}
      >
        <div
          className={cn(
            "container-premium flex items-center justify-between text-white transition-all duration-500",
            active ? "h-18" : "h-20"
          )}
        >
          <a href="#home" className="font-heading text-[1.65rem] font-semibold leading-none tracking-tight">
            {siteConfig.name}
          </a>
          <nav className="hidden items-center gap-5 lg:flex xl:gap-7" aria-label="Navigazione principale">
            {siteConfig.navItems.map((item) => (
              <a key={item.href} href={item.href} className="text-xs uppercase tracking-[0.2em] text-white/80 transition hover:text-white">
                {item.label}
              </a>
            ))}
          </nav>
          <a
            href="#contatti"
            className="hidden h-10 items-center gap-2 border border-white/30 px-4 text-xs uppercase tracking-[0.14em] text-white transition hover:border-[#f7f1e7] hover:bg-[#f7f1e7] hover:text-[#172522] lg:inline-flex"
          >
            Contatti
            <ArrowUpRight className="size-4" />
          </a>
          <MobileMenu />
        </div>
      </header>
    </>
  )
}
