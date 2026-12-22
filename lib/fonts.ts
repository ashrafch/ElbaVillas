import localFont from "next/font/local"

// Marcellus follows the letters of Roman inscriptions; Commissioner carries text and controls.
export const titoli = localFont({
  src: "../app/fonts/marcellus-latin.woff2",
  variable: "--font-titoli",
  weight: "400",
  adjustFontFallback: "Times New Roman",
})

export const testo = localFont({
  src: "../app/fonts/commissioner-latin.woff2",
  variable: "--font-testo",
  weight: "100 900",
})
