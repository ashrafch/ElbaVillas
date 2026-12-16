import { Footer } from "@/components/layout/Footer"
import { Header } from "@/components/layout/Header"
import { ArchitectureSection } from "@/components/sections/ArchitectureSection"
import { AvailabilitySection } from "@/components/sections/AvailabilitySection"
import { ContactLeadSection } from "@/components/sections/ContactLeadSection"
import { HeroSection } from "@/components/sections/HeroSection"
import { ImmersiveGallerySection } from "@/components/sections/ImmersiveGallerySection"
import { InvestmentSection } from "@/components/sections/InvestmentSection"
import { LocationSection } from "@/components/sections/LocationSection"
import { ManifestoSection } from "@/components/sections/ManifestoSection"
import { PlansSection } from "@/components/sections/PlansSection"
import { TimelineSection } from "@/components/sections/TimelineSection"
import { VillasOverviewSection } from "@/components/sections/VillasOverviewSection"

export default function Home() {
  return (
    <>
      <Header />
      <main id="main-content" tabIndex={-1}>
        <HeroSection />
        <PlansSection />
        <ManifestoSection />
        <VillasOverviewSection />
        <ArchitectureSection />
        <ImmersiveGallerySection />
        <LocationSection />
        <TimelineSection />
        <AvailabilitySection />
        <InvestmentSection />
        <ContactLeadSection />
      </main>
      <Footer />
    </>
  )
}
