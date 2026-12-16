// Draws the surveyed rooms, terraces and visit poses over each rendered plan, to check the survey.
// node scripts/masterplan/overlay-piante.mjs <folder with piante.json and the PNGs>
import { readFile } from "node:fs/promises"
import path from "node:path"
import sharp from "sharp"

const folder = process.argv[2]
const index = JSON.parse(await readFile(path.join(folder, "piante.json"), "utf8"))
const colours = ["#ff7a59", "#5ec8ff", "#9be15d", "#ffd84d", "#d68cff", "#4de0c2", "#ff5fa2", "#c9b38a"]
for (const [key, plan] of Object.entries(index)) {
  const source = path.join(folder, `${key}-giorno.png`)
  const meta = await sharp(source).metadata().catch(() => null)
  if (!meta) continue
  const s = meta.width
  const rooms = plan.rooms.map((r, i) => {
    const c = r.kind === "terrazzo" ? "#ffffff" : colours[i % colours.length]
    const [x, y] = r.label
    return `<path d="${r.outline}" fill="${c}" fill-opacity=".32" stroke="${c}" stroke-width="1.5"/>
      <text x="${x * 1000}" y="${y * 1000}" font-size="20" font-family="Arial" fill="#fff" stroke="#000" stroke-width=".6"
        text-anchor="middle">${r.id.slice(-2)} · ${r.area} m² ${r.contains.join(" ")}</text>`
  }).join("")
  const spots = plan.spots.map(p => {
    const a = (p.heading - 90) * Math.PI / 180
    return `<circle cx="${p.x * 1000}" cy="${p.y * 1000}" r="14" fill="#172522" stroke="#fff" stroke-width="3"/>
      <line x1="${p.x * 1000}" y1="${p.y * 1000}" x2="${p.x * 1000 + 40 * Math.cos(a)}" y2="${p.y * 1000 + 40 * Math.sin(a)}" stroke="#fff" stroke-width="4"/>
      <text x="${p.x * 1000}" y="${p.y * 1000 + 6}" font-size="16" font-family="Arial" fill="#fff" text-anchor="middle">${p.chapter}</text>`
  }).join("")
  const svg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${s}" height="${s}" viewBox="0 0 1000 1000">${rooms}${spots}</svg>`)
  await sharp(source).composite([{ input: svg }]).jpeg({ quality: 85 }).toFile(path.join(folder, `${key}-rilievo.jpg`))
  console.log("RILIEVO", key, plan.rooms.length, "vani", plan.spots.length, "pose")
}
