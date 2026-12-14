import assert from "node:assert/strict"
import { mkdir } from "node:fs/promises"
import { join, resolve } from "node:path"
import { fileURLToPath } from "node:url"
import sharp from "sharp"

import { filmStudies, studyColumns, studyComparisons, studyFormats } from "../../lib/seccheto-study.ts"

const source = process.argv[2]
assert(source, "Pass the assets/seccheto-fotografico directory")
const selected = process.argv.find(arg => arg.startsWith("--plate="))?.split("=")[1]
const destination = fileURLToPath(new URL("../../public/seccheto/studio/", import.meta.url))
await mkdir(destination, { recursive: true })

const number = frame => String(frame).padStart(4, "0")

for (const { file, frame } of studyComparisons) {
  const reference = join(source, file + "-webgl.png")
  const render = join(source, "stills", file, "desktop", number(frame) + ".png")
  for (const [label, path] of [["webgl", reference], ["blender", render]]) {
    const output = join(destination, `${file}-${label}.webp`)
    await sharp(path).resize(1152, 720, { fit: "fill", withoutEnlargement: true }).webp({ quality: 86 }).toFile(output)
    console.log(output)
  }
}

if (!process.argv.includes("--stills-only")) {
  for (const { name, first, last, step } of Object.values(filmStudies)) {
    if (selected && name !== selected) continue
    for (const [format, { width, height }] of Object.entries(studyFormats)) {
      const inputs = []
      for (let frame = first; frame <= last; frame += step) {
        const index = inputs.length
        const path = resolve(source, "motion", name, format, number(frame) + ".png")
        const info = await sharp(path).metadata()
        assert(info.width === width && info.height === height, `Unexpected dimensions in ${path}`)
        inputs.push({ input: path, left: index % studyColumns * width, top: Math.floor(index / studyColumns) * height })
      }
      const output = join(destination, `${name}-${format}.webp`)
      await sharp({
        create: {
          width: studyColumns * width,
          height: Math.ceil(inputs.length / studyColumns) * height,
          channels: 3,
          background: "#172522",
        },
      }).composite(inputs).webp({ quality: 81 }).toFile(output)
      console.log(output, inputs.length)
    }
  }
}
