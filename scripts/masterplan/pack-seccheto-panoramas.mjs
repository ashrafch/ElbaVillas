import assert from "node:assert/strict"
import { copyFile, mkdir, readFile, writeFile } from "node:fs/promises"
import path from "node:path"
import sharp from "sharp"
import { panoramaFor, visitFor } from "../../lib/seccheto.ts"

const root = path.join(process.env.ELBA_STUDIO_PROJECT || process.cwd(),"assets/seccheto-cycles")
const pairs = new Map()
for (const kind of ["D","E"]) {
  for (let i=0;i<visitFor(kind).length-1;i++) {
    const { src } = panoramaFor(kind,i)
    if (pairs.has(src)) continue
    const raw = path.join(root,"panorami",kind+"-"+i+".jpg")
    const {info} = await sharp(raw,{failOn:"warning"}).raw().toBuffer({resolveWithObject:true})
    assert.equal(info.width,2560,raw)
    assert.equal(info.height,1280,raw)
    pairs.set(src,raw)
  }
}
assert.equal(pairs.size,14)
await mkdir("public/seccheto/visita",{recursive:true})
for (const [src,raw] of pairs) await copyFile(raw,"public"+src)
const ds = "ds-previews/section-hero.html"
const html = await readFile(ds,"utf8")
const card = html.replace("Comando di confronto sulla facciata E e lungo il passaggio dalla soglia al soggiorno D","Confronto fra Cycles e modello interattivo lungo i percorsi D ed E")
  .replace("<b>Tipo E</b> <b>Inizia la visita","<b>Tipo E</b> <b>Guarda a 360°</b> <b>Inizia la visita")
  .replace("</p></div><div><b>Tipo D",'</p><button class="study-toggle" aria-pressed="true">Resa Blender</button></div><div><b>Tipo D')
await writeFile(ds,card)
console.log("Installed",pairs.size,"panoramas")
