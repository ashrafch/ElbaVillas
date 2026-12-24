import type { Metadata } from "next"

import { Footer } from "@/components/layout/Footer"
import { Header } from "@/components/layout/Header"
import { AvailabilitySection } from "@/components/sections/AvailabilitySection"
import { ContactLeadSection } from "@/components/sections/ContactLeadSection"
import { FaqSection } from "@/components/sections/FaqSection"
import { HeroSection } from "@/components/sections/HeroSection"
import { InteriorsSection } from "@/components/sections/InteriorsSection"
import { InvestmentSection } from "@/components/sections/InvestmentSection"
import { LocationSection } from "@/components/sections/LocationSection"
import { PlansSection } from "@/components/sections/PlansSection"
import { ProjectSection } from "@/components/sections/ProjectSection"
import { VillasOverviewSection } from "@/components/sections/VillasOverviewSection"
import { landingData } from "@/lib/structured-data"

export const metadata: Metadata = { alternates: { canonical: "/" } }

export default function Home() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(landingData).replace(/</g, "\\u003c") }} />
      <Header />
      <main id="main-content" tabIndex={-1} className="outline-none">
        <HeroSection />
        <PlansSection />
        <ProjectSection />
        <InteriorsSection />
        <VillasOverviewSection />
        <AvailabilitySection />
        <LocationSection />
        <InvestmentSection />
        <FaqSection />
        <ContactLeadSection />
      </main>
      <Footer />
    </>
  )
}
