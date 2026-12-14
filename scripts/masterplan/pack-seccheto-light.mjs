import assert from "node:assert/strict"
import { copyFile, readFile } from "node:fs/promises"
import path from "node:path"
import sharp from "sharp"

const source = path.join(process.env.ELBA_STUDIO_PROJECT || process.cwd(), "assets/seccheto-integrale")
const dest = path.resolve("public/seccheto")
const maps = [
  ["rough_linen", "lino"], ["white_plaster_02", "calce"],
  ["rocky_terrain_02", "pendio"], ["oak_veneer_01", "rovere"],
  ["coast_land_rocks_01", "scogli"], ["marble_rock_01", "lastra"],
]
for (const [file, name] of maps) {
  const img = sharp(path.join(source, file+".jpg"))
  const { width, height } = await img.metadata()
  assert(width === 1024 && height === (name === "lino" ? 1026 : 1024))
  if (name === "lino" || name === "calce" || name === "lastra") img.greyscale()
  await img.webp({quality: 84}).toFile(path.join(dest,"materiali",name+".webp"))
}

// 80 slices per volume, 8 per row. Preserve all three scalar fields without chroma subsampling.
const atlas = Buffer.alloc(512*1440*3)
for (const [index, id] of ["site","D","E"].entries()) {
  const field = await readFile(path.join(source,"light-"+id+".rgb"))
  assert.equal(field.length,64*48*80*3)
  for (let z=0;z<80;z++) for (let y=0;y<48;y++) {
    const row = index*480+Math.floor(z/8)*48+y
    const start = (z*48+y)*64*3
    field.copy(atlas,(row*512+(z%8)*64)*3,start,start+64*3)
  }
}
await sharp(atlas,{raw:{width:512,height:1440,channels:3}})
  .webp({lossless:true,effort:5}).toFile(path.join(dest,"materiali/luce.webp"))
await sharp(await readFile(path.join(source,"contacts.raw")),{raw:{width:512,height:512,channels:1}})
  .blur(.85).webp({lossless:true}).toFile(path.join(dest,"materiali/appoggio.webp"))
for (const name of ["atelier.glb","macchia.glb"]) await copyFile(path.join(source,name),path.join(dest,name))
