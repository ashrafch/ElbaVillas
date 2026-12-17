import assert from "node:assert/strict"
import { copyFile, mkdir, readFile, readdir, rename, stat, writeFile } from "node:fs/promises"
import path from "node:path"
import { setTimeout as sleep } from "node:timers/promises"
import sharp from "sharp"
import { cycleRoutes, routeDensity, routePixels, splitPacket, studySheet } from "../../lib/seccheto-study.ts"

const root = path.join(process.env.ELBA_STUDIO_PROJECT || process.cwd(),"assets/seccheto-cycles")
const stage = path.join(root,routeDensity===1 ? "web" : "web-x"+routeDensity)
const output = "public/seccheto/studio"
const watch = process.argv.includes("--watch")
const install = process.argv.includes("--install")
const formats = ["desktop","verticale"]
sharp.concurrency(2)
await mkdir(stage,{recursive:true})
const products = []
const number = f => String(f).padStart(4,"0")+".png"
// ELBA_ROUTE_MASTERS points at other masters, such as the photographic pass: a folder with {k} for D or E.
const masters = process.env.ELBA_ROUTE_MASTERS || path.join(root,"master-{k}-6")
const source = (k,f) => path.join(masters.replace("{k}",k),number(f))
const master = { width: 840*routeDensity, height: 620*routeDensity }
// The photographic masters keep a fine path-tracing grain that WebP pays for.
// At double density the browser downscales it: q74 measures 38 KB a desktop
// frame against 48.5 at q80, 0.9 dB PSNR apart (assets/qa/quality.mjs).
const quality = routeDensity > 1 ? { webp: 74, jpeg: 86 } : { webp: 86, jpeg: 92 }

async function sheet(plate,chunk,format,frames) {
  const name = studySheet(plate,format,chunk)
  const target = path.join(stage,name)
  const { width,height } = routePixels(plate.name,format)
  const prior = await stat(target).catch(()=>null)
  if (!prior || prior.mtimeMs < Math.max(...frames.map(f=>f.mtimeMs))) {
    const poses = await Promise.all(frames.map(async file=>{
      const sample = sharp(file.path,{failOn:"warning"})
      const meta = await sample.metadata()
      assert.equal(meta.width,master.width,file.path)
      assert.equal(meta.height,master.height,file.path)
      return sample.extract({left:(master.width-width)/2,top:(master.height-height)/2,width,height})
        .removeAlpha().webp({quality:quality.webp,effort:4,smartSubsample:true}).toBuffer()
    }))
    await writeFile(target+".tmp",Buffer.concat(poses))
    await rename(target+".tmp",target)
  }
  const bytes = await readFile(target)
  const offsets = splitPacket(bytes,frames.length)
  for (let i=0;i<frames.length;i++) {
    const {info} = await sharp(bytes.subarray(offsets[i],offsets[i+1]),{failOn:"warning"}).raw().toBuffer({resolveWithObject:true})
    assert.equal(info.width,width,name)
    assert.equal(info.height,height,name)
  }
  products.push(name)
}

for (const [kind,plate] of Object.entries(cycleRoutes)) {
  for (let first=1;first<=plate.last;first+=plate.chunkSize) {
    const chunk = (first-1)/plate.chunkSize
    const frames = []
    for (let f=first; f<first+plate.chunkSize && f<=plate.last;f++) {
      const file = source(kind,f)
      let meta = await stat(file).catch(()=>null)
      while (!meta && watch) {
        await sleep(30000)
        meta = await stat(file).catch(()=>null)
      }
      assert(meta,"Missing master "+file)
      frames.push({path:file,mtimeMs:meta.mtimeMs})
    }
    for (const format of formats) await sheet(plate,chunk,format,frames)
    console.log("PACK",kind,first,first+frames.length-1)
  }
}
assert.equal(new Set(products).size,products.length)
const total = (await Promise.all(products.map(f=>stat(path.join(stage,f))))).reduce((n,f)=>n+f.size,0)
console.log("CHECKED",products.length,total)
if (install) {
  // Commit only complete sets. Preserve the earlier, independently playable studies.
  await mkdir(output,{recursive:true})
  for (const name of products) await copyFile(path.join(stage,name),path.join(output,name))
  await mkdir("public/seccheto/visita",{recursive:true})
  const posters = {
    D:["aerea","facciata-d","soglia-d","living","scala","piano-d","seconda-camera","camera","loggia"],
    E:[null,"facciata-e","soglia-e","living-e","scala-e","piano-e","affaccio-e"],
  }
  for (const [kind,shots] of Object.entries(posters)) {
    for (const [i,file] of shots.entries()) {
      if (!file) continue
      const still = source(kind,i*72+1)
      for (const format of formats) {
        const portrait = format==="verticale"
        const suffix = portrait?"-verticale":""
        const dest = "public/seccheto/visita/"+file+suffix+".jpg"
        const d = routeDensity
        const gate = portrait?{width:348*d,height:472*d,top:74*d,left:246*d}:{width:840*d,height:450*d,top:85*d,left:0}
        await sharp(still).extract(gate).jpeg({quality:quality.jpeg}).toFile(dest)
      }
    }
  }
  const file = "ds-previews/section-hero.html"
  const images = await Promise.all(["aerea-verticale","aerea"].map(async n=>
    (await readFile("public/seccheto/visita/"+n+".jpg")).toString("base64")))
  let index=0
  const html = (await readFile(file,"utf8")).replace(/data:image\/jpeg;base64,[A-Za-z0-9+/=]+/g,()=>"data:image/jpeg;base64,"+images[index++])
  assert.equal(index,2)
  await writeFile(file,html)
  const files = (await readdir(output)).filter(f=>f.startsWith("percorso-") && f.endsWith(".bin"))
  assert.equal(files.length,products.length)
  console.log("INSTALLED",files.length)
}
