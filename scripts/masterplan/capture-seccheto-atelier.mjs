import assert from "node:assert/strict"
import { mkdir, readFile, writeFile } from "node:fs/promises"
import path from "node:path"
import { chromium } from "playwright"
import sharp from "sharp"

const dir = path.join(process.env.ELBA_STUDIO_PROJECT || process.cwd(),"assets/seccheto-integrale")
const url = new URL(process.env.ELBA_VISIT_URL || "http://127.0.0.1:3246/")
url.searchParams.set("confronto","1")
const dest = "public/seccheto/studio"
const install = process.argv.includes("--install")
const views = [
  ["D",1,"aerea"],["D",214,"living-d"],["D",433,"camera-d"],
  ["E",73,"facciata-e"],["E",217,"living-e"],["E",309,"scala-e"],
]
const errors = []
const browser = await chromium.launch({channel:"chrome"})
await mkdir(dir,{recursive:true})
try {
  for (const viewport of [{width:1152,height:720},{width:390,height:844}]) {
    const mobile = viewport.width < 800
    const page = await browser.newPage({viewport})
    page.on("pageerror",e=>errors.push(e.message))
    page.on("console",m=>{ if (/Shader Error|VALIDATE_STATUS|GL_INVALID/.test(m.text())) errors.push(m.text()) })
    page.on("response",r=>{ if (r.url().includes("/seccheto/") && r.status() >= 400) errors.push(r.url().split("?")[0]) })
    await page.goto(url.href,{waitUntil:"domcontentloaded"})
    await page.getByRole("button",{name:"Resa Blender"}).click({timeout:90000})
    const stage = page.locator('#home [data-renderer="webgl"]')
    await stage.waitFor({timeout:90000})
    await page.waitForFunction(()=>["atelier.glb","macchia.glb","luce.webp","appoggio.webp"].every(file=>
      performance.getEntriesByType("resource").some(r=>r.name.endsWith("/"+file))),undefined,{timeout:40000})
    await page.addStyleTag({content:"#home [data-building] > :not(:has(> canvas)):not([data-study]), header, nextjs-portal { visibility:hidden!important }"})
    let current = "D"
    for (const [type,frame,name] of views) {
      if (type !== current) {
        await stage.locator('[data-type="E"]').evaluate(el=>el.click())
        await page.waitForFunction(()=>document.querySelector('[data-building=E][data-view=facciata-e]'))
        current = type
      }
      const ratio = (frame-1)/72/(type==="D"?8:7)
      await stage.evaluate((el,r)=>scrollTo({top:window.scrollY+el.parentElement.getBoundingClientRect().top+(el.parentElement.clientHeight-el.clientHeight)*r,behavior:"instant"}),ratio)
      await page.waitForFunction(r=>Math.abs(parseFloat(document.querySelector("#home [data-building]").style.getPropertyValue("--journey-progress"))-r*100)<.02,ratio)
      await page.waitForTimeout(500)
      const toggle = stage.locator('[aria-pressed=true]').filter({hasText:"Resa Blender"})
      if (await toggle.count()) await toggle.first().evaluate(el=>el.click())
      await page.waitForTimeout(400)
      const output = path.join(dir,name+(mobile?"-portrait":"")+"-webgl.png")
      await stage.screenshot({path:output})
      assert.deepEqual(errors,[])
      console.log(type,frame,viewport.width)
    }
    await page.close()
  }
} finally { await browser.close() }

if (install) {
  const htmlPath = "ds-previews/section-hero.html"
  const html = await readFile(htmlPath,"utf8")
  const previews = await Promise.all(["aerea-portrait","aerea"].map(async name =>
    (await sharp(path.join(dir,name+"-webgl.png")).jpeg({quality:82}).toBuffer()).toString("base64")))
  let index = 0
  const updated = html.replace(/data:image\/jpeg;base64,[A-Za-z0-9+/=]+/g,()=>"data:image/jpeg;base64,"+previews[index++])
  assert.equal(index,2)
  for (const [type,frame,name] of views) {
    await sharp(path.join(dir,name+"-webgl.png")).webp({quality:89}).toFile(path.join(dest,name+"-webgl.webp"))
    if (!["camera-d","living-e","scala-e"].includes(name)) continue
    const render = path.join(dir,type+"-12sp",String(frame).padStart(4,"0")+".png")
    const desktop = sharp(render).extract({left:80,top:113,width:960,height:600})
    await desktop.clone().webp({quality:91}).toFile(path.join(dest,name+"-blender.webp"))
    if (name !== "living-e") continue
    await desktop.jpeg({quality:90}).toFile("public/seccheto/living-e.jpg")
    await sharp(render).extract({left:369,top:0,width:382,height:827}).jpeg({quality:90}).toFile("public/seccheto/living-e-verticale.jpg")
  }
  await writeFile(htmlPath,updated)
}
