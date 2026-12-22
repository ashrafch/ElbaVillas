import type { Metadata } from "next"

import { TextPage } from "@/components/layout/TextPage"

export const metadata: Metadata = {
  title: "Cookie",
  description: "Elba Luce Villas non usa cookie di profilazione né strumenti di statistica.",
  alternates: { canonical: "/cookie" },
}

export default function CookiePage() {
  return (
    <TextPage title="Cookie" intro="Questo sito non usa cookie di profilazione, pubblicità o statistica. Per questo non trovi un banner da accettare.">
      <section>
        <h2 className="titolo-2">Cookie tecnici</h2>
        <p>Il servizio che ospita il sito può usare cookie tecnici, necessari a mostrarti le pagine e a proteggerle.</p>
      </section>
      <section>
        <h2 className="titolo-2">Se qualcosa cambia</h2>
        <p>Se in futuro useremo strumenti di misurazione, lo scriveremo qui e chiederemo prima il tuo consenso.</p>
      </section>
    </TextPage>
  )
}
