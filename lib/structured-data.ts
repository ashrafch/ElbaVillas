import { faqs } from "@/lib/faqs"
import { residences } from "@/lib/residences"
import { siteConfig, siteUrl } from "@/lib/site"
import { villas } from "@/lib/villas"

// Only what the page states: no prices, no dates, no phone until they are confirmed.
export const landingData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "ApartmentComplex",
      "@id": `${siteUrl}/#complesso`,
      name: siteConfig.name,
      description: siteConfig.description,
      url: siteUrl,
      email: siteConfig.email,
      image: [`${siteUrl}/seccheto/visita/aerea.jpg`, `${siteUrl}/seccheto/visita/facciata-d.jpg`],
      address: { "@type": "PostalAddress", addressLocality: "Seccheto, Campo nell’Elba", addressRegion: "LI", addressCountry: "IT" },
      numberOfAccommodationUnits: villas.length,
      accommodationFloorPlan: residences.map(({ name, inside }) => ({
        "@type": "FloorPlan", name, numberOfBedrooms: 2, floorSize: { "@type": "QuantitativeValue", value: inside, unitCode: "MTK" },
      })),
    },
    {
      "@type": "FAQPage",
      mainEntity: faqs.map(({ question, answer }) => ({ "@type": "Question", name: question, acceptedAnswer: { "@type": "Answer", text: answer } })),
    },
  ],
}
