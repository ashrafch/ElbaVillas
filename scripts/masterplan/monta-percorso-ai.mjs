// Turns the AI clips of each hero leg (one 16:9 clip per stop-to-stop leg, start
// and end frames are the retouched stop poses) into route masters that
// pack-seccheto-routes.mjs packs like the Blender ones.
//
//   node scripts/masterplan/monta-percorso-ai.mjs <clips> <masters>
//
// <clips>/<K>-<i>.mp4 is the leg from stop i to stop i+1 of building K; D-7.mp4
// runs from the loggia to the last pose (frame 534). Each leg is resampled to
// 72 route frames (the next leg supplies the shared stop pose), the last leg of
// a route keeps its final frame. <K>-<i>-<i+2>.mp4 replaces legs i and i+1 with
// one continuous clip. A master is 1680 × 1240 like the Blender ones:
// the clip, scaled to 1680 × 945, sits in the middle. The desktop gate (1680 ×
// 900) and the vertical gate (696 × 944, see studySize) both fall inside it.
import assert from "node:assert/strict"
import { execFile } from "node:child_process"
import { existsSync } from "node:fs"
import { mkdir, mkdtemp, readdir, rm } from "node:fs/promises"
import os from "node:os"
import path from "node:path"
import { promisify } from "node:util"
import sharp from "sharp"
import { cycleRoutes, studyFramesPerStop } from "../../lib/seccheto-study.ts"

const run = promisify(execFile)
const [clips, masters] = process.argv.slice(2)
assert(clips && masters, "usage: monta-percorso-ai.mjs <clips> <masters>")
const legs = { D: 8, E: 6 }

async function frames(clip) {
  const dir = await mkdtemp(path.join(os.tmpdir(), "leg-"))
  await run("ffmpeg", ["-v", "error", "-i", clip, "-fps_mode", "passthrough", path.join(dir, "%04d.png")])
  const files = (await readdir(dir)).sort().map(f => path.join(dir, f))
  return { dir, files }
}

async function master(source, target) {
  const clip = await sharp(source).resize(1680, 945, { fit: "fill", kernel: "lanczos3" }).toBuffer()
  await sharp({ create: { width: 1680, height: 1240, channels: 3, background: "#000" } })
    .composite([{ input: clip, top: 147, left: 0 }]).png({ compressionLevel: 3 }).toFile(target)
}

for (const [kind, count] of Object.entries(legs)) {
  const plate = cycleRoutes[kind]
  const out = masters.replace("{k}", kind)
  await mkdir(out, { recursive: true })
  let written = 0
  for (let leg = 0; leg < count;) {
    // <K>-<i>-<i+2>.mp4, when present, is one continuous clip across two legs (the stair
    // climb straight into the room above): the middle stop is wherever it is at half time.
    const joined = path.join(clips, `${kind}-${leg}-${leg + 2}.mp4`)
    const legsSpanned = existsSync(joined) ? 2 : 1
    const first = leg * studyFramesPerStop
    const last = leg + legsSpanned === count
    const span = last ? plate.last - first : legsSpanned * studyFramesPerStop
    const { dir, files } = await frames(legsSpanned === 2 ? joined : path.join(clips, `${kind}-${leg}.mp4`))
    for (let j = 0; j < span; j++) {
      const at = last ? j * (files.length - 1) / (span - 1) : j * (files.length - 1) / span
      await master(files[Math.round(at)], path.join(out, String(first + j + 1).padStart(4, "0") + ".png"))
      written++
    }
    await rm(dir, { recursive: true })
    console.log("LEG", kind, leg, legsSpanned === 2 ? `+${leg + 1}` : "", files.length, "→", span)
    leg += legsSpanned
  }
  assert.equal(written, plate.last, kind)
}
console.log("MASTERS ok")
