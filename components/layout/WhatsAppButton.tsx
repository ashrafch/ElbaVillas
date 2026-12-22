const phone = "393272647738"
const message = "Buongiorno, vorrei ricevere informazioni su Elba Luce Villas."

export function WhatsAppButton({ className = "btn btn-linea" }: { className?: string }) {
  return (
    <a href={`https://wa.me/${phone}?text=${encodeURIComponent(message)}`} target="_blank" rel="noopener noreferrer" className={className}>
      Scrivici su WhatsApp
    </a>
  )
}
