import type { Metadata } from "next"

import { TextPage } from "@/components/layout/TextPage"
import { siteConfig } from "@/lib/site"

export const metadata: Metadata = {
  title: "Privacy",
  description: "Quali dati raccoglie il modulo di Elba Luce Villas, a che cosa servono e come chiederne la cancellazione.",
  alternates: { canonical: "/privacy" },
}

export default function PrivacyPage() {
  const mail = <a href={`mailto:${siteConfig.email}`} className="link text-mare">{siteConfig.email}</a>
  return (
    <TextPage title="Privacy" intro="Usiamo i dati che scrivi nel modulo solo per rispondere alla tua richiesta su Elba Luce Villas.">
      <section>
        <h2 className="titolo-2">Quali dati riceviamo</h2>
        <p>Nome, cognome, email e tipo di interesse. Se li indichi, anche telefono, budget, residenza e messaggio. Insieme alla richiesta arrivano la data, l’indirizzo IP, il browser e la pagina di partenza, che servono a riconoscere gli invii automatici.</p>
      </section>
      <section>
        <h2 className="titolo-2">Perché li usiamo</h2>
        <p>Per inviarti il dossier, comunicarti le disponibilità e concordare una visita. Li trattiamo sulla base del consenso che dai prima dell’invio. Non li usiamo per pubblicità e non li vendiamo.</p>
      </section>
      <section>
        <h2 className="titolo-2">Dove vanno</h2>
        <p>La richiesta arriva per email a chi segue il progetto, attraverso il servizio di invio Resend. Il sito è ospitato da Vercel e non salva le richieste in un archivio proprio.</p>
      </section>
      <section>
        <h2 className="titolo-2">I tuoi diritti</h2>
        <p>Puoi chiedere di vedere, correggere o cancellare i tuoi dati e ritirare il consenso in qualsiasi momento, scrivendo a {mail}. Puoi anche rivolgerti al Garante per la protezione dei dati personali.</p>
      </section>
      <section>
        <h2 className="titolo-2">Se scrivi su WhatsApp</h2>
        <p>Il pulsante apre l’app di WhatsApp: da quel momento valgono anche le sue regole sulla privacy.</p>
      </section>
    </TextPage>
  )
}
