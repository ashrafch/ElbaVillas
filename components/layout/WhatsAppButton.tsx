import { ArrowUpRight } from "lucide-react"

const phone = "393272647738"
const message = "Buongiorno, vorrei ricevere informazioni su Elba Luce Villas."

export function WhatsAppButton() {
  return (
    <a
      href={`https://wa.me/${phone}?text=${encodeURIComponent(message)}`}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex min-h-11 items-center gap-2 border-b border-[#172522]/30 text-sm text-[#172522] transition hover:border-[#172522]"
    >
      Scrivici su WhatsApp <ArrowUpRight className="size-4" aria-hidden="true" />
    </a>
  )
}
