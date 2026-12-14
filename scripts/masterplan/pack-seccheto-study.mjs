import assert from "node:assert/strict"
import { execFileSync } from "node:child_process"
import { mkdir, mkdtemp, readdir, rename, rm } from "node:fs/promises"
import { join, resolve } from "node:path"
import { fileURLToPath } from "node:url"
import sharp from "sharp"

import { filmStudies, studyColumns, originalComparisons, studyFormats, studySheet, studySize } from "../../lib/seccheto-study.ts"

const source = process.argv[2]
assert(source, "Pass the assets/seccheto-fotografico directory")
const selected = process.argv.find(arg => arg.startsWith("--plate="))?.split("=")[1]
const outputFolder = fileURLToPath(new URL("../../public/seccheto/studio/", import.meta.url))
await mkdir(outputFolder, { recursive: true })

const number = frame => String(frame).padStart(4, "0")

async function pack(destination) {
  for (const { file, frame } of originalComparisons) {
    const reference = resolve(source, file === filmStudies.D.name ? "../seccheto-soglia-d" : ".", file + "-webgl.png")
    if (selected && file !== selected) continue
    const render = file === filmStudies.D.name
      ? resolve(source, "../seccheto-soglia-d/desktop", number(frame) + ".png")
      : join(source, "stills", file, "desktop", number(frame) + ".png")
    for (const [label, path] of [["webgl", reference], ["blender", render]]) {
      const output = join(destination, `${file}-${label}.webp`)
      const image = sharp(path)
      if (file === filmStudies.D.name && label === "blender") {
        // The reference camera uses an 8:5 gate at the same vertical field of view.
        image.extract({ left: 60, top: 0, width: 720, height: 450 })
      }
      await image.resize(1152, 720, { fit: "inside", withoutEnlargement: true }).webp({ quality: 86 }).toFile(output)
      console.log(output)
    }
  }

  if (!process.argv.includes("--stills-only")) {
    for (const plate of Object.values(filmStudies)) {
      const { name, first, last, step, chunkSize } = plate
      if (selected && name !== selected) continue
      for (const format of Object.keys(studyFormats)) {
        const { width, height } = studySize(name, format)
        const folder = name === filmStudies.D.name
          ? resolve(source, "../seccheto-soglia-d", format)
          : join(source, "motion", name, format)
        if (plate === filmStudies.D) {
          const portrait = format === "verticale"
          const filter = [
            ...(portrait ? ["crop=320:690"] : []),
            "scale=iw:ih:in_range=pc:out_range=tv:out_color_matrix=bt709",
            "setsar=1",
          ].join(",")
          execFileSync("ffmpeg", ["-v", "error", "-y", "-framerate", "24", "-start_number", String(first),
            "-i", join(folder, "%04d.png"), "-frames:v", String(last - first + 1), "-vf", filter,
            "-an", "-c:v", "libx264", "-crf", "18", "-g", "12", "-pix_fmt", "yuv420p",
            "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-color_range", "tv",
            "-movflags", "+faststart", join(destination, `soglia-d-${format}.mp4`)])
          const filename = portrait ? "living-verticale.jpg" : "living.jpg"
          await sharp(join(folder, "0217.png"))
            .resize(portrait ? 320 : 720, portrait ? 690 : 450, { fit: "cover" })
            .jpeg({ quality: 87 }).toFile(join(destination, filename))
        }
        for (let start = first, chunk = 0; start <= last; start += chunkSize * step, chunk++) {
          const inputs = []
          for (let frame = start; frame <= last && inputs.length < chunkSize; frame += step) {
            const index = inputs.length
            const path = resolve(folder, number(frame) + ".png")
            const info = await sharp(path).metadata()
            assert(info.width === width && info.height === height, `Unexpected dimensions in ${path}`)
            inputs.push({ input: path, left: index % studyColumns * width, top: Math.floor(index / studyColumns) * height })
          }
          const output = join(destination, studySheet(plate, format, chunk))
          await sharp({
            create: {
              width: studyColumns * width,
              height: Math.ceil(inputs.length / studyColumns) * height,
              channels: 3,
              background: "#172522",
            },
          }).composite(inputs).webp({ quality: 84 }).toFile(output)
          console.log(output, inputs.length)
        }
      }
    }
  }
}

// Keep the current release intact when Blender or FFmpeg was interrupted.
const staging = await mkdtemp(join(outputFolder, ".pack-"))
try {
  await pack(staging)
  for (const file of await readdir(staging)) {
    const target = file.endsWith(".jpg") ? resolve(outputFolder, "..", file) : join(outputFolder, file)
    await rename(join(staging, file), target)
  }
} finally {
  await rm(staging, { recursive: true, force: true })
}
