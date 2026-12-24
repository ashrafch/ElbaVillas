export type Place = {
  id: string
  name: string
  heading?: string
  text: string
  image: string
  alt: string
  // Straight line from the village of Seccheto, from the coordinates of the two places.
  km: number
  credit?: { author: string; license: string; source: string }
}

const commons = "https://commons.wikimedia.org/wiki/File:"
const seccheto = { lat: 42.7369, lng: 10.1767 }

function distance(lat: number, lng: number) {
  const rad = Math.PI / 180
  const a = Math.sin(((lat - seccheto.lat) * rad) / 2) ** 2
    + Math.cos(seccheto.lat * rad) * Math.cos(lat * rad) * Math.sin(((lng - seccheto.lng) * rad) / 2) ** 2
  return Math.round(2 * 6371 * Math.asin(Math.sqrt(a)) * 10) / 10
}

// From the nearest to the farthest. The first picture is the view from the project's own
// visit; the others are photographs from Wikimedia Commons, credited under each one.
export const places: Place[] = [
  {
    id: "seccheto", name: "Seccheto", heading: "Davanti, il mare aperto", km: 0,
    text: "Dalle ville si guarda a sud, oltre la macchia. Sotto ci sono il borgo e la spiaggia di sabbia chiara, chiusa tra gli scogli di granito.",
    image: "/seccheto/visita/affaccio-e.jpg", alt: "Il mare aperto oltre gli alberi e il pergolato, visto dal primo piano di una villa",
  },
  {
    id: "fetovaia", name: "Fetovaia", km: distance(42.735, 10.15),
    text: "Una mezzaluna di sabbia riparata da un lungo promontorio verde.",
    image: "/images/tour/fetovaia.jpg", alt: "La spiaggia di Fetovaia, con l’acqua turchese e il promontorio",
    credit: { author: "philiTizzani", license: "CC BY-SA 2.0", source: `${commons}Fetovaia01.jpg` },
  },
  {
    id: "capanne", name: "Monte Capanne", km: distance(42.7669, 10.1903),
    text: "La cima più alta dell’isola: sentieri tra il granito e una cabinovia che sale da Marciana.",
    image: "/images/tour/capanne.jpg", alt: "Il profilo del Monte Capanne innevato contro un cielo dorato",
    credit: { author: "Ferpint", license: "CC BY-SA 4.0", source: `${commons}Monte_Capanne_(Elba_Island).JPG` },
  },
  {
    id: "pomonte", name: "Pomonte e Chiessi", km: distance(42.753, 10.115),
    text: "La costa ovest, dove d’estate il sole scende dritto nel mare.",
    image: "/images/tour/tramonto.jpg", alt: "Tramonto sul mare tra Pomonte e Chiessi",
    credit: { author: "Carlo Pelagalli", license: "CC BY-SA 3.0", source: `${commons}Tramonto_tra_Pomonte_e_Chiessi_-_panoramio.jpg` },
  },
  {
    id: "sansone", name: "Sansone", km: distance(42.8133, 10.2719),
    text: "Sulla costa nord: ciottoli bianchi, scogliere chiare e acqua trasparente.",
    image: "/images/tour/sansone.jpg", alt: "La spiaggia di Sansone sotto le scogliere chiare",
    credit: { author: "Carlo Pelagalli", license: "CC BY-SA 3.0", source: `${commons}Spiaggia_di_Sansone,_Elba_-_panoramio.jpg` },
  },
  {
    id: "portoferraio", name: "Portoferraio", km: distance(42.8092, 10.33),
    text: "Il porto dei traghetti, il centro mediceo e i servizi aperti tutto l’anno.",
    image: "/images/tour/portoferraio.jpg", alt: "Portoferraio e il suo porto visti dall’alto",
    credit: { author: "Geak", license: "CC BY-SA 4.0", source: `${commons}Portoferraio-Panorama.jpg` },
  },
  {
    id: "capoliveri", name: "Capoliveri", km: distance(42.743, 10.376),
    text: "Un borgo in collina: vicoli, botteghe e terrazze sui due golfi.",
    image: "/images/tour/capoliveri.jpg", alt: "Capoliveri sulla collina",
    credit: { author: "Gregory Zeier", license: "CC BY 3.0", source: `${commons}Capoliveri_Elbe_Elba.JPG` },
  },
]

export const frameNote = "Immagine di progetto: la vista dal primo piano del tipo E."

export const kilometres = (km: number) => (km ? `${km.toLocaleString("it-IT")} km` : "Qui")
