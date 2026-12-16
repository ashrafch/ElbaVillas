import assert from "node:assert/strict"
import { statSync, readFileSync } from "node:fs"

import { chapters, interiorViews, posterFor } from "../../lib/masterplan.ts"
import { projectMedia } from "../../lib/project-media.ts"
import { villas } from "../../lib/villas.ts"
import { hasPortrait, panoramaFor, returnFlight, shot, visitFor } from "../../lib/seccheto.ts"
import { cycleRoutes, routePixels, studySize, splitPacket, filmStudies, studyComparisons, studyFormats, studySheet } from "../../lib/seccheto-study.ts"

const publicFile = (path) => new URL(`../../public${path}`, import.meta.url)
const asset = (path) => assert(statSync(publicFile(path)).size > 0, `Empty asset: ${path}`)
const manifest = JSON.parse(readFileSync(new URL("../../lib/masterplan-views.json", import.meta.url)))


const vector = (coords, label) => assert(
  Array.isArray(coords) && coords.length === 3 && coords.every(Number.isFinite),
  `Invalid vector: ${label}`,
)

function camera(pose, label) {
  assert(pose, `Missing camera: ${label}`)
  vector(pose.position, `${label} position`)
  vector(pose.target, `${label} target`)
  assert(pose.fov > 0 && pose.fov < 180, `Invalid field of view: ${label}`)
  assert(pose.position.some((value, i) => value !== pose.target[i]), `Camera looks at itself: ${label}`)
}

function glbNodes(path) {
  const glb = readFileSync(publicFile(path))
  assert.equal(glb.toString("ascii", 0, 4), "glTF", path)
  assert.equal(glb.readUInt32LE(4), 2, path)
  assert.equal(glb.readUInt32LE(8), glb.length, path)
  assert.equal(glb.toString("ascii", 16, 20), "JSON", path)
  const { nodes } = JSON.parse(glb.toString("utf8", 20, 20 + glb.readUInt32LE(12)))
  return new Set(nodes.map(({ name }) => name))
}

const named = glbNodes("/masterplan/elba-coast.glb")
assert.equal(new Set(villas.map(({ id }) => id)).size, villas.length)
assert.equal(manifest.plots.length, villas.length, "Plot order and count must match lib/villas.ts")
camera(manifest.overview, "overview")
asset(posterFor({ mode: "overview" }))
asset("/masterplan/overview-mobile.jpg")

const roomModes = new Set([...chapters.map(({ mode }) => mode), ...interiorViews.map(({ id }) => id)])
roomModes.delete("overview")
roomModes.delete("facade")
manifest.plots.forEach((entry, plot) => {
  const index = String(plot + 1).padStart(2, "0")
  assert(named.has(`villa-${index}`), `Missing villa-${index} in GLB`)
  assert(named.has(`roof-${index}`), `Missing roof-${index} in GLB`)
  vector(entry.marker, `${index} marker`)
  camera(entry.facade, `${index} facade`)
  asset(posterFor({ mode: "facade", plot }))
  for (const home of ["A", "B"]) {
    for (const mode of roomModes) {
      camera(entry[home]?.[mode], `${index} ${home} ${mode}`)
      asset(posterFor({ mode, plot, home }))
    }
  }
})

for (const { src } of Object.values(projectMedia)) asset(src)
const seccheto = glbNodes("/seccheto/modello.glb")
for (const name of ["D", "E", "D-tetto", "E-tetto", "D-anta-terrazzo", "Sito"]) {
  assert(seccheto.has(name), `Missing ${name} in the Seccheto GLB`)
}
for (const name of ["camera-vestita", "arredo-living-d", "arredo-e", "atelier"]) assert(glbNodes(`/seccheto/${name}.glb`).size > 0)
for (const name of ["aerea", "facciata-d", "facciata-e", "living", "pianta", "scala", "camera", "loggia", "living-360", "camera-360", "living-verticale", "camera-verticale"]) {
  asset(`/seccheto/${name}.jpg`)
}
const trees = glbNodes("/seccheto/macchia.glb")
for (let i=0; i<4; i++) assert(trees.has("Flora"+i))
for (const name of ["betulla", "chiome", "intonaco", "pietra", "calce", "lino", "lastra", "pendio", "rovere", "scogli", "luce", "appoggio"]) asset(`/seccheto/materiali/${name}.webp`)
asset("/seccheto/costa.mp4")
asset("/seccheto/costa-poster.webp")
asset("/seccheto/costa-scroll.webp")
for (const plate of Object.values(filmStudies)) {
  const count = 1 + (plate.last - plate.first) / plate.step
  for (const format of Object.keys(studyFormats)) {
    if (plate === filmStudies.D) asset(`/seccheto/studio/soglia-d-${format}.mp4`)
    for (let chunk = 0; chunk < Math.ceil(count / plate.chunkSize); chunk++) {
      asset(`/seccheto/studio/${studySheet(plate, format, chunk)}`)
    }
  }
}
for (const [kind,plate] of Object.entries(cycleRoutes)) {
  const chapters = visitFor(kind)
  for (let i=0; i<chapters.length; i++) {
    const poster = shot(chapters[i].file)
    asset(poster)
    if (!hasPortrait(chapters[i].file)) continue // the coast clip and the dusk facade
    asset(poster.replace(".jpg","-verticale.jpg"))
    asset(panoramaFor(kind,i).src)
  }
  asset(returnFlight(kind))
  for (const format of Object.keys(studyFormats)) {
    const {width,height} = routePixels(plate.name,format)
    for (let start=0; start<plate.last; start+=plate.chunkSize) {
      const file = studySheet(plate,format,start/plate.chunkSize)
      const bytes = readFileSync(publicFile("/seccheto/studio/"+file))
      const count = Math.min(plate.chunkSize,plate.last-start)
      const offsets = splitPacket(bytes,count)
      for (let i=0;i<count;i++) {
        const buffer = bytes.subarray(offsets[i],offsets[i+1])
        const header = buffer.toString("ascii",12,16)
        assert(["VP8 ","VP8X"].includes(header),file)
        const w = header==="VP8 " ? buffer.readUInt16LE(26) : buffer.readUIntLE(24,3)+1
        const h = header==="VP8 " ? buffer.readUInt16LE(28) : buffer.readUIntLE(27,3)+1
        assert.equal(w,width,file)
        assert.equal(h,height,file)
      }
    }
  }
}
for (const { file } of studyComparisons) {
  for (const version of ["webgl", "blender"]) asset(`/seccheto/studio/${file}-${version}.webp`)
}
console.log(`Validated ${villas.length} villas, ${villas.length * 2} homes and the Seccheto GLBs, posters, panoramas, coastal clip and film study.`)
