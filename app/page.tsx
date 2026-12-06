import { Footer } from "@/components/layout/Footer"
import { Header } from "@/components/layout/Header"
import { ContactLeadSection } from "@/components/sections/ContactLeadSection"
import { HeroSection } from "@/components/sections/HeroSection"
import { ImmersiveGallerySection } from "@/components/sections/ImmersiveGallerySection"
import { LocationSection } from "@/components/sections/LocationSection"
import { ManifestoSection } from "@/components/sections/ManifestoSection"

export default function Home() {
  return (
    <>
      <Header />
      <main id="main-content" tabIndex={-1}>
        <HeroSection />
        <ManifestoSection />
        <ImmersiveGallerySection />
        <LocationSection />
        <ContactLeadSection />
      </main>
      <Footer />
    </>
  )
}
