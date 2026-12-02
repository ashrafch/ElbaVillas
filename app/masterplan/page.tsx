import Link from "next/link"
import { MasterplanExplorer } from "@/components/masterplan/MasterplanExplorer"
import { villas } from "@/lib/villas"

export const metadata = { title: "Masterplan dimostrativo · Elba Luce Villas", robots: { index: false } }

export default function MasterplanPage() {
  return <main className="bg-[#172522] text-white">
    <Link href="/" className="fixed top-3 left-4 z-50 bg-[#172522] px-4 py-3 text-sm">← Visita di Seccheto</Link>
    <MasterplanExplorer plots={villas.map(({ id, name }) => ({ id, name }))} />
    <div className="container-premium py-12" id="progetto"><Link href="/#progetto">Scopri il progetto →</Link></div>
    <div className="container-premium pb-12" id="contatti"><Link href="/#contatti">Richiedi una visita →</Link></div>
  </main>
}
