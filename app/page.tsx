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
import { VillasOverviewSection } from "@/components/sections/VillasOverviewSection"

export default function Home() {
  return (
    <>
      <Header />
      <main id="main-content" tabIndex={-1}>
        <HeroSection />
        <ManifestoSection />
        <VillasOverviewSection />
        <ArchitectureSection />
        <ImmersiveGallerySection />
        <LocationSection />
        <div className="bg-[#efe7d8] py-14 text-[#172522] sm:py-20">
          <div className="container-premium grid gap-8 lg:grid-cols-2 lg:gap-12">
            <AvailabilitySection />
            <InvestmentSection />
          </div>
        </div>
        <ContactLeadSection />
      </main>
      <Footer />
    </>
  )
}
