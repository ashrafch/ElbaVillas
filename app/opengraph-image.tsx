import { readFile } from "node:fs/promises"
import { join } from "node:path"
import { ImageResponse } from "next/og"

export const alt = "Elba Luce Villas, vista del progetto residenziale a Seccheto"
export const size = { width: 1200, height: 630 }
export const contentType = "image/png"

export default async function Image() {
  const image = await readFile(join(process.cwd(), "public", "seccheto", "aerea.jpg"))
  const src = `data:image/jpeg;base64,${image.toString("base64")}`

  return new ImageResponse(
    (
      <div style={{ display: "flex", width: "100%", height: "100%", backgroundColor: "#172522", color: "#f7f1e7" }}>
        {/* ImageResponse renders an image element directly through Satori. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt="" width={1200} height={630} style={{ position: "absolute", inset: 0, objectFit: "cover" }} />
        <div style={{ display: "flex", position: "absolute", left: 0, top: 0, width: 1200, height: 630,
          backgroundImage: "linear-gradient(180deg, rgba(16, 30, 24, 0) 30%, rgba(16, 30, 24, 0.94) 100%)" }} />
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "flex-end", padding: "58px 66px", width: "100%", height: "100%" }}>
          <div style={{ fontSize: 20, letterSpacing: 4, color: "#f0d7b8" }}>SECCHETO · ISOLA D’ELBA</div>
          <div style={{ marginTop: 10, fontSize: 73, fontFamily: "Georgia, serif", letterSpacing: -3 }}>Elba Luce Villas</div>
        </div>
      </div>
    ),
    size,
  )
}
