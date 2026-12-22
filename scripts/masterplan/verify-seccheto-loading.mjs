import assert from "node:assert/strict"
import { chromium, webkit } from "playwright"
import { mkdir } from "node:fs/promises"
import path from "node:path"

const url = process.env.ELBA_VISIT_URL || "http://127.0.0.1:3246/"
const dir = path.join(process.env.ELBA_STUDIO_PROJECT || process.cwd(),"assets/seccheto-cycles",process.env.QA_LABEL || "loading")
await mkdir(dir,{recursive:true})
const safari = process.argv.includes("--webkit")
const browser = safari ? await webkit.launch() : await chromium.launch({channel:"chrome"})
const viewport = safari ? { width:390, height:844 } : { width:1280, height:800 }
const gate = "[data-visit-loading]"
const sheet = "**/seccheto/studio/percorso-*.bin"
const ready = "#home [data-renderer=cycles] canvas[data-study-ready=true]"

async function coldStart() {
  const page = await browser.newPage({viewport,hasTouch:safari})
  const errors = []
  let glb = 0
  page.on("pageerror",err=>errors.push(err.message))
  page.on("request",r=>{if(r.url().includes(".glb")) glb++})
  await page.route("**/*.glb",r=>r.abort())
  let release
  const pause = new Promise(resolve=>{ release=resolve })
  await page.route(sheet,async route=>{
    if (route.request().url().includes("-d-") && route.request().url().endsWith("-1.bin")) await pause
    else await new Promise(resolve=>setTimeout(resolve,80))
    await route.continue()
  })
  await page.goto(url,{waitUntil:"domcontentloaded",timeout:90000})
  await page.getByRole("progressbar",{name:/Caricamento/}).waitFor()
  await page.waitForFunction(()=>Number(document.querySelector("[data-visit-loading] [aria-valuenow]")?.getAttribute("aria-valuenow"))>8)
  // The film no longer holds the page: the visit moves on its stills while it loads.
  await page.evaluate(()=>scrollTo({top:1700,behavior:"instant"}))
  await page.waitForTimeout(250)
  assert.equal(await page.evaluate(()=>scrollY),1700)
  assert.equal(await page.locator("#home h1").isVisible(),true)
  await page.screenshot({path:path.join(dir,"loader.png")})
  const pct=Number(await page.locator(gate+" [aria-valuenow]").getAttribute("aria-valuenow"))
  assert(pct>0 && pct<100)
  release()
  await page.locator(ready).waitFor({timeout:90000})
  await page.locator(gate).waitFor({state:"hidden"})
  // The film takes over where the visitor is, without moving the page.
  assert.equal(await page.evaluate(()=>scrollY),1700)
  await page.waitForFunction(()=>Number(document.querySelector("#home canvas")?.dataset.studyFrame)>0)
  const result=await page.evaluate(async () => {
    const stage=document.querySelector("#home [data-building]")
    const range=stage.parentElement.clientHeight-stage.clientHeight
    const canvas=stage.querySelector("canvas")
    const frames=[]
    const tick=()=>new Promise(resolve=>requestAnimationFrame(resolve))
    for (const f of [15,30,73,222,381,431,278,70,25,11,214,124,310,175,88,2,0]) {
      scrollTo({top:range*f/576,behavior:"instant"})
      await tick()
      await tick()
      if (stage.dataset.renderer!=="cycles" || canvas!==stage.querySelector("canvas")
        || getComputedStyle(canvas).opacity!=="1" || !canvas.dataset.studyReady) throw Error("Renderer changed")
      frames.push(Number(canvas.dataset.studyFrame))
    }
    return frames
  })
  await page.waitForFunction(()=>document.querySelector("#home canvas")?.dataset.studyFrame==="0")
  assert.equal(glb,0)
  assert.deepEqual(errors,[])
  console.log("Scroll free at",pct+"%, film picked up in place, rewind successful, no GLBs",result)
  await page.close()
}

async function recovery() {
  const page=await browser.newPage({viewport})
  await page.route(sheet,route=>route.abort())
  await page.goto(url,{waitUntil:"domcontentloaded",timeout:90000})
  await page.getByRole("button",{name:"Riprova"}).waitFor()
  await page.unroute(sheet)
  await page.getByRole("button",{name:"Riprova"}).click()
  await page.locator(ready).waitFor({timeout:90000})
  await page.locator(gate).waitFor({state:"hidden"})
  await page.emulateMedia({reducedMotion:"reduce"})
  await page.locator('#home [data-motion="reduced"]').waitFor()
  await page.locator("[data-type=E]").first().click()
  await page.locator("#home [data-building=E]").waitFor()
  assert.equal(await page.locator(gate).count(),0)
  await page.close()
  console.log("Retry and reduced motion OK")
}
try { await coldStart(); await recovery() } finally { await browser.close() }
