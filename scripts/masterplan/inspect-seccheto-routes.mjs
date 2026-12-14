import assert from "node:assert/strict"
import path from "node:path"
import { writeFile } from "node:fs/promises"
import sharp from "sharp"
import { cycleRoutes } from "../../lib/seccheto-study.ts"

const dir=path.join(process.env.ELBA_STUDIO_PROJECT || process.cwd(),"assets/seccheto-cycles")
const report = {}
sharp.concurrency(2)
for (const [kind,plate] of Object.entries(cycleRoutes)) {
  const samples = []
  let previous
  const cells = []
  for (let frame=1;frame<=plate.last;frame++) {
    const file = path.join(dir,"master-"+kind+"-6",String(frame).padStart(4,"0")+".png")
    const raw = await sharp(file,{failOn:"warning"}).resize(144,106,{fit:"fill"}).removeAlpha().raw().toBuffer()
    let mean = 0, variance = 0, delta = 0
    for (let i=0;i<raw.length;i++) {
      mean += raw[i]
      variance += raw[i]**2
      if (previous) delta += Math.abs(previous[i]-raw[i])
    }
    mean /= raw.length
    const sigma = Math.sqrt(variance/raw.length-mean*mean)
    assert(mean>2 && mean<253 && sigma>1,"Blank master "+file)
    samples.push({frame,mean,sigma,delta:delta/raw.length})
    const index = cells.length
    cells.push({input:raw, raw:{width:144,height:106,channels:3},left:index%10*146,top:Math.floor(index/10)*108})
    previous = raw
    if (cells.length===100 || frame===plate.last) {
      await sharp({create:{width:1460,height:Math.ceil(cells.length/10)*108,channels:3,background:"#172522"}})
        .composite(cells).jpeg({quality:90}).toFile(path.join(dir,"sequenza-"+kind+"-"+Math.ceil(frame/100)+".jpg"))
      cells.length=0
    }
  }
  report[kind] = samples
  console.log(kind,"poses",samples.length,"dimmest",Math.min(...samples.map(s=>s.mean)).toFixed(2),"largest changes",
    samples.slice().sort((a,b)=>b.delta-a.delta).slice(0,8).map(s=>[s.frame,Math.round(s.delta)]))
}
await writeFile(path.join(dir,"frames.json"),JSON.stringify(report))
