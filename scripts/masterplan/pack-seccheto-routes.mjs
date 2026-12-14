import assert from "node:assert/strict"
import { copyFile, mkdir, readFile, readdir, rename, stat, writeFile } from "node:fs/promises"
import path from "node:path"
import { setTimeout as sleep } from "node:timers/promises"
import sharp from "sharp"
import { cycleRoutes, studyColumns, studySheet, studySize } from "../../lib/seccheto-study.ts"

const root = path.join(process.env.ELBA_STUDIO_PROJECT || process.cwd(),"assets/seccheto-cycles")
const stage = path.join(root,"web")
const output = "public/seccheto/studio"
const watch = process.argv.includes("--watch")
const install = process.argv.includes("--install")
const formats = ["desktop","verticale"]
sharp.concurrency(2)
await mkdir(stage,{recursive:true})
const products = []
const number = f => String(f).padStart(4,"0")+".png"
const source = (k,f) => path.join(root,"master-"+k+"-6",number(f))

async function sheet(plate,chunk,format,frames) {
  const name = studySheet(plate,format,chunk)
  const target = path.join(stage,name)
  const { width,height } = studySize(plate.name,format)
  const w = width*studyColumns
  const h = height*Math.ceil(frames.length/studyColumns)
  const prior = await stat(target).catch(()=>null)
  if (!prior || prior.mtimeMs < Math.max(...frames.map(f=>f.mtimeMs))) {
    const tiles = []
    for (const [i,file] of frames.entries()) {
      const sample = sharp(file.path,{failOn:"warning"})
      const meta = await sample.metadata()
      assert.equal(meta.width,840,file.path)
      assert.equal(meta.height,620,file.path)
      const input = await sample.extract({left:(840-width)/2,top:(620-height)/2,width,height}).removeAlpha().raw().toBuffer()
      tiles.push({input,raw:{width,height,channels:3},left:i%studyColumns*width,top:Math.floor(i/studyColumns)*height})
    }
    const tmp = target+".tmp"
    await sharp({create:{width:w,height:h,channels:3,background:"#172522"}})
      .composite(tiles).webp({quality:86,effort:4,smartSubsample:true}).toFile(tmp)
    await rename(tmp,target)
  }
  const { info } = await sharp(target,{failOn:"warning"}).raw().toBuffer({resolveWithObject:true})
  assert.equal(info.width,w,name)
  assert.equal(info.height,h,name)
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
    D:["aerea","facciata-d","soglia-d","living","scala","piano-d","camera","loggia"],
    E:[null,"facciata-e","soglia-e","living-e","scala-e","piano-e","affaccio-e"],
  }
  for (const [kind,shots] of Object.entries(posters)) {
    for (const [i,file] of shots.entries()) {
      if (!file) continue
      const master = source(kind,i*72+1)
      for (const format of formats) {
        const portrait = format==="verticale"
        const suffix = portrait?"-verticale":""
        const dest = "public/seccheto/visita/"+file+suffix+".jpg"
        const gate = portrait?{width:456,height:620,top:0,left:192}:{width:840,height:450,top:85,left:0}
        await sharp(master).extract(gate).jpeg({quality:92}).toFile(dest)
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
  const files = (await readdir(output)).filter(f=>f.startsWith("percorso-"))
  assert.equal(files.length,products.length)
  console.log("INSTALLED",files.length)
}
