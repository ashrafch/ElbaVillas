import Link from "next/link"
import { ArrowUp } from "lucide-react"

import { siteConfig } from "@/lib/site"

export function Footer() {
  return (
    <footer className="bg-[#172522] text-[#f7f1e7]">
      <div className="container-premium flex flex-wrap items-end justify-between gap-7 py-10 md:py-13">
        <div>
          <p className="font-heading text-4xl font-medium leading-none tracking-tight">{siteConfig.name}</p>
          <a href={`mailto:${siteConfig.email}`} className="mt-4 inline-block text-sm text-[#f7f1e7]/72 hover:text-[#f7f1e7]">
            {siteConfig.email}
          </a>
        </div>
        <a href="#home" className="inline-flex min-h-11 items-center gap-2.5 border-b border-[#f7f1e7]/32 text-sm hover:border-[#f7f1e7]">
          Torna alla visita <ArrowUp className="size-4" aria-hidden="true" />
        </a>
      </div>
      <div className="container-premium flex flex-wrap items-center justify-between gap-3 border-t border-[#f7f1e7]/16 py-5 text-xs text-[#f7f1e7]/65">
        <span>© 2026 {siteConfig.name}</span>
        <div className="flex flex-wrap gap-5">
          <Link href="/privacy" className="hover:text-[#f7f1e7]">Privacy</Link>
          <Link href="/cookie" className="hover:text-[#f7f1e7]">Cookie</Link>
          <a href="mailto:ashraf.ch1998@gmail.com" className="hover:text-[#f7f1e7]">Site by Ashraf Chouikh</a>
        </div>
      </div>
    </footer>
  )
}
