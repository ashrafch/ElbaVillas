import Link from "next/link"

import { SectionLinks } from "@/components/layout/SectionLinks"
import { siteConfig } from "@/lib/site"

export function Footer() {
  return (
    <footer className="bg-fondale text-granito">
      <div className="container-premium grid gap-10 py-14 md:grid-cols-[1fr_auto] md:gap-20 lg:py-18">
        <div>
          <p className="font-heading text-[clamp(2.25rem,4.4vw,4rem)] leading-none">{siteConfig.name}</p>
          <p className="mt-4 text-granito/75">{siteConfig.location}</p>
          <a href={`mailto:${siteConfig.email}`} className="link mt-2 inline-block">{siteConfig.email}</a>
        </div>
        <SectionLinks />
      </div>
      <div className="container-premium flex flex-wrap items-center justify-between gap-x-8 gap-y-3 pb-8 text-sm text-granito/70">
        <span>© 2026 {siteConfig.name}</span>
        <div className="flex flex-wrap gap-x-6 gap-y-2">
          <Link href="/tour" className="link">I dintorni</Link>
          <Link href="/privacy" className="link">Privacy</Link>
          <Link href="/cookie" className="link">Cookie</Link>
          <a href="mailto:ashraf.ch1998@gmail.com" className="link">Site by Ashraf Chouikh</a>
        </div>
      </div>
    </footer>
  )
}
