export const filmStudies = {
  D: { name: "living-d", first: 147, last: 231, step: 1, chunkSize: 16 },
  E: { name: "facciata-e", first: 63, last: 83, step: 2, chunkSize: 16 },
} as const

// The original studies still drive the independent comparison player.
export const cycleRoutes = {
  D: { name: "percorso-d", first: 1, last: 606, step: 1, chunkSize: 12 },
  E: { name: "percorso-e", first: 1, last: 433, step: 1, chunkSize: 12 },
} as const

export const studyFormats = {
  desktop: { width: 840, height: 450 },
  verticale: { width: 360, height: 690 },
}

export const studyColumns = 4
export const studyFramesPerStop = 72

export type Plate = (typeof filmStudies)[keyof typeof filmStudies] | (typeof cycleRoutes)[keyof typeof cycleRoutes]

export function studySize(name: string, format: keyof typeof studyFormats) {
  // The AI route is 16:9, so the vertical gate is a centre crop of it (348 × 472
  // inside the 840 × 620 master; the Blender route used 456 × 620).
  if (name.startsWith("percorso-") && format === "verticale") return { width: 348, height: 472 }
  if (name === filmStudies.D.name && format === "verticale") return { width: 512, height: 690 }
  return studyFormats[format]
}

// Route masters are rendered at `routeDensity` times the logical gate. The gate
// decides crop and layout; the density only adds pixels for sharper screens.
export const routeDensity = 2

export function routePixels(name: string, format: keyof typeof studyFormats) {
  const { width, height } = studySize(name, format)
  const density = name.startsWith("percorso-") ? routeDensity : 1
  return { width: width * density, height: height * density }
}

export function studySheet(plate: Plate, format: string, chunk: number) {
  const part = plate.name === filmStudies.E.name ? "" : `-${chunk + 1}`
  return `${plate.name}-${format}${part}.${plate.name.startsWith("percorso-") ? "bin" : "webp"}`
}

export const atelierComparisons = [
  { file: "living-e", frame: 217, title: "Il soggiorno E", detail: "La luce della terrazza incontra il lino, il rovere e la ceramica. Alla parete, una fotografia della costa." },
  { file: "camera-d", frame: 433, title: "La camera D", detail: "Dalla loggia, lo sguardo torna verso il letto e il passaggio laterale." },
  { file: "scala-e", frame: 309, title: "La scala E", detail: "La luce sul cambio di direzione della scala, con il soggiorno ancora in vista." },
] as const

export const originalComparisons = [
  { file: "facciata-e", frame: 73, title: "La facciata E", detail: "Coppi, intonaco, granito e vetri alla luce del tardo pomeriggio." },
  { file: "living-d", frame: 214, title: "Il soggiorno D", detail: "Luce dalla terrazza sul noce oliato, sul travertino e sulle pieghe del lino." },
  { file: "aerea", frame: 1, title: "La vista aerea", detail: "I volumi del progetto fra le variazioni di terreno e macchia mediterranea." },
] as const

export const studyComparisons = [...atelierComparisons, ...originalComparisons]
// Route packets contain concatenated RIFF WebPs. Each pose has its own length,
// so one scroll update decodes one image, never an entire contact sheet.
export function splitPacket(bytes: Uint8Array, count: number) {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
  const offsets: number[] = [0]
  for (let i=0; i<count; i++) {
    const start = offsets[i]
    if (view.getUint32(start) !== 0x52494646 || view.getUint32(start+8) !== 0x57454250) throw Error("Invalid WebP")
    const size = view.getUint32(start+4,true) + 8
    if (size < 30 || start+size > bytes.length) throw Error("Incomplete frame")
    offsets.push(start + size)
  }
  if (offsets[count] !== bytes.length) throw Error("Unexpected packet length")
  return offsets
}
