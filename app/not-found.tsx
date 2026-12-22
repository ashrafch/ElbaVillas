import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"

import { Header } from "@/components/layout/Header"

export const metadata: Metadata = { title: "Pagina non trovata" }

export default function NotFound() {
  return (
    <>
      <Header />
      <main id="main-content" tabIndex={-1} className="relative isolate flex min-h-svh items-end bg-fondale text-granito outline-none">
        <Image src="/seccheto/visita/loggia.jpg" alt="" fill priority sizes="100vw" className="-z-10 object-cover" />
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-t from-fondale via-fondale/45 to-fondale/80" />
        <div className="container-premium pt-40 pb-20">
          <h1 className="titolo max-w-[16ch]">Questa pagina non c’è</h1>
          <p className="testo mt-5 max-w-[46ch]">L’indirizzo è cambiato o è stato scritto male. Le ville sono sempre al loro posto.</p>
          <Link href="/" className="btn btn-luce mt-8">Torna alla visita</Link>
        </div>
      </main>
    </>
  )
}
