export const filmStudies = {
  D: { name: "living-d", first: 203, last: 225, step: 2 },
  E: { name: "facciata-e", first: 63, last: 83, step: 2 },
} as const

export const studyFormats = {
  desktop: { width: 840, height: 450 },
  verticale: { width: 360, height: 690 },
}

export const studyColumns = 4
export const studyFramesPerStop = 72

export const studyComparisons = [
  { file: "facciata-e", frame: 73, title: "La facciata E", detail: "Coppi, intonaco, granito e vetri alla luce del tardo pomeriggio." },
  { file: "living-d", frame: 214, title: "Il soggiorno D", detail: "Rimbalzo della luce dal terrazzo, lastre in pietra e tessuti." },
  { file: "aerea", frame: 1, title: "La vista aerea", detail: "I volumi del progetto fra le variazioni di terreno e macchia mediterranea." },
] as const
