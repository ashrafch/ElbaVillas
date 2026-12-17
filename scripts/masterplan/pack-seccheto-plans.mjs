// Packs the plans rendered by piante_seccheto.py for the site.
// ELBA_STUDIO_PROJECT=<checkout with assets/> node scripts/masterplan/pack-seccheto-plans.mjs
// Writes public/seccheto/piante/<home>-facciata[-1000].webp, <home>-<floor>-<light>[-1000].webp (top views),
// <home>-<floor>-volo[-indietro].mp4 (flights), <home>-ritorno.mp4 (the hero's flight back to the
// facade) and lib/seccheto-plans.json.
import assert from "node:assert/strict"
import { mkdir, readdir, readFile, writeFile } from "node:fs/promises"
import path from "node:path"
import { execFile } from "node:child_process"
import { promisify } from "node:util"
import sharp from "sharp"

// ELBA_PLANS_SOURCE points at another folder with the same layout, such as the AI pass.
const source = process.env.ELBA_PLANS_SOURCE || path.join(process.env.ELBA_STUDIO_PROJECT || process.cwd(), "assets/seccheto-piante")
const output = "public/seccheto/piante"
const index = JSON.parse(await readFile(path.join(source, "piante.json"), "utf8"))
await mkdir(output, { recursive: true })

// The survey writes one rectangle per row run of 20 cm cells. Rows with the same
// run stack into one rectangle, which keeps the outlines a few hundred bytes.
function merge(outline) {
  const runs = [...outline.matchAll(/M([\d.]+) ([\d.]+)h([\d.]+)v([\d.]+)h-[\d.]+z/g)]
    .map(m => ({ x: +m[1], y: +m[2], w: +m[3], h: +m[4] }))
    .sort((a, b) => a.x - b.x || a.w - b.w || a.y - b.y)
  const out = []
  for (const r of runs) {
    const last = out.at(-1)
    if (last && last.x === r.x && last.w === r.w && Math.abs(last.y + last.h - r.y) < .05) last.h += r.h
    else out.push({ ...r })
  }
  return out.map(r => `M${r.x} ${r.y.toFixed(1)}h${r.w}v${r.h.toFixed(1)}h-${r.w}z`).join("")
}

const plans = {}
const run = promisify(execFile)
// The flight plays forward from the facade and backward to it; every frame a key frame keeps both crisp.
async function film(frames, target, back, gop = 12) {
  await run("ffmpeg", ["-v", "error", "-y", "-framerate", "24", "-i", path.join(frames, "%04d.png"),
    "-vf", (back ? "reverse," : "") + "scale=1280:720:flags=lanczos", "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "24",
    "-preset", "slow", "-g", String(gop), ...(gop < 12 ? ["-bf", "0"] : []), "-movflags", "+faststart", "-an", target])
}

for (const home of new Set(Object.values(index).map(p => p.home))) {
  const dusk = path.join(source, `${home}-facciata-sera.png`)
  await sharp(dusk).webp({ quality: 80, effort: 5 }).toFile(path.join(output, `${home}-facciata.webp`))
  await sharp(dusk).resize(1000).webp({ quality: 78, effort: 5 }).toFile(path.join(output, `${home}-facciata-1000.webp`))
  // The hero's last stop scrubs this flight with the scroll, both ways: short groups seek fast.
  const back = path.join(source, `ritorno-${home}`)
  assert((await readdir(back)).filter(f => f.endsWith(".png")).length === 72, back)
  await film(back, path.join(output, `${home}-ritorno.mp4`), false, 4)
}
for (const [key, plan] of Object.entries(index)) {
  for (const light of ["giorno", "sera"]) {
    const png = path.join(source, `${key}-${light}-alto.png`)
    const meta = await sharp(png).metadata()
    assert.equal(meta.width * 9, meta.height * 16, png)
    await sharp(png).webp({ quality: 80, effort: 5 }).toFile(path.join(output, `${key}-${light}.webp`))
    await sharp(png).resize(1000).webp({ quality: 78, effort: 5 }).toFile(path.join(output, `${key}-${light}-1000.webp`))
  }
  const frames = path.join(source, `volo-${key}`)
  await film(frames, path.join(output, `${key}-volo.mp4`), false)
  await film(frames, path.join(output, `${key}-volo-indietro.mp4`), true)
  assert.ok(plan.facade?.length >= 4, `${key} facade band`)
  plans[key] = {
    home: plan.home, floor: plan.floor, level: plan.level, side: plan.side, angle: plan.angle,
    rooms: plan.rooms.map(({ id, kind, area, label, outline, contains, chapters }) =>
      ({ id, kind, area, label, outline: merge(outline), contains, chapters })),
    spots: plan.spots, facade: plan.facade,
  }
  console.log("PIANTA", key, plan.rooms.length, "vani", plan.spots.length, "pose")
}
await writeFile("lib/seccheto-plans.json", JSON.stringify(plans) + "\n")
console.log("SCRITTO lib/seccheto-plans.json", (JSON.stringify(plans).length / 1024).toFixed(1), "KB")
