import type { ReactNode } from "react"

import { Footer } from "@/components/layout/Footer"
import { Header } from "@/components/layout/Header"

/** Plain reading page: privacy, cookies. */
export function TextPage({ title, intro, children }: { title: string; intro: string; children: ReactNode }) {
  return (
    <>
      <Header solid />
      <main id="main-content" tabIndex={-1} className="bg-granito text-mare outline-none">
        <div className="container-premium pt-36 pb-24 lg:pt-44">
          <h1 className="titolo">{title}</h1>
          <p className="testo mt-6 max-w-[62ch] text-xl">{intro}</p>
          <div className="testo mt-12 max-w-[68ch] space-y-10 [&_p]:mt-2 [&_p]:text-pietra">{children}</div>
        </div>
      </main>
      <Footer />
    </>
  )
}
