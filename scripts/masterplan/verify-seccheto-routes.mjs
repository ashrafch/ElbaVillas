import assert from "node:assert/strict"
import { mkdir } from "node:fs/promises"
import path from "node:path"
import { chromium, webkit } from "playwright"
import sharp from "sharp"
import { cycleRoutes, studySheet } from "../../lib/seccheto-study.ts"
import { visitFor, panoramaFor, coastTiming } from "../../lib/seccheto.ts"

const url = process.env.ELBA_VISIT_URL || "http://127.0.0.1:3246/"
const out = path.join(process.env.ELBA_STUDIO_PROJECT || process.cwd(),"assets/seccheto-cycles",process.env.QA_LABEL || "qa")
await mkdir(out,{recursive:true})
const full = process.argv.includes("--full")
const safari = process.argv.includes("--webkit")
const browser = safari ? await webkit.launch() : await chromium.launch({channel:"chrome"})
const desktop = {width:1280,height:800}
const mobile = {width:390,height:844}

async function test(viewport) {
  const format = viewport.width < 800 ? "verticale" : "desktop"
  const page = await browser.newPage({viewport,hasTouch:format==="verticale"})
  const issues = []
  // The return flight starts on the route's last frame and is scrubbed by the scroll after it.
  const returnFrame = async (kind,position) => {
    const stops = visitFor(kind).length-1, from = coastTiming[kind].pose
    await scroll(position,stops)
    const frame = Math.round(71*Math.min(1,Math.max(0,(position-from)/(stops-from))))
    await page.waitForFunction(f=>{
      const video=document.querySelector("#home video[data-return-frame]")
      return video && Number(video.dataset.returnFrame)===f && video.readyState>=2 && !video.seeking && Math.floor(video.currentTime*24)===f
    },frame)
    // Coming back from the plans, they fade out over the flight in .35 s.
    if (position < stops-.56) {
      await page.waitForFunction(()=>document.querySelector("#piante [data-handoff]")?.dataset.handoff==="waiting")
      await page.waitForTimeout(450)
    }
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))))
    return pixels()
  }
  page.on("pageerror", e=>issues.push(e.message))
  page.on("console", m=>{if (/Shader Error|VALIDATE_STATUS|GL_INVALID|too many active WebGL/i.test(m.text())) issues.push(m.text())})
  page.on("response", r=>{if (r.url().includes("/seccheto/") && r.status() >= 400) issues.push(r.url().split("?")[0])})
  const stage = page.locator('#home [data-building][data-renderer="cycles"]')
  const film = stage.locator('[data-study-ready="true"]')
  const scroll = async (position,total) => {
    await stage.evaluate((el,r)=>{
      const track=el.parentElement
      window.scrollTo({top:scrollY+track.getBoundingClientRect().top+(track.clientHeight-el.clientHeight)*r,behavior:"instant"})
    },position/total)
    await page.waitForFunction(p=>Math.abs(parseFloat(document.querySelector("#home [data-building]").style.getPropertyValue("--journey-progress"))-p)<.026,position/total*100)
  }
  async function pose(kind,frame) {
    const plate = cycleRoutes[kind]
    await scroll((frame-1)/72,visitFor(kind).length-1)
    const sheet = studySheet(plate,format,Math.floor((frame-1)/plate.chunkSize))
    await page.waitForFunction(({name,frame,sheet})=>{
      const el = document.querySelector('#home [data-study-ready=true]')
      return el && el.dataset.study===name && Number(el.dataset.studyFrame)===frame-1 && el.dataset.studySheet===sheet && el.width>0
    },{name:plate.name,frame,sheet},{timeout:45000})
    assert.equal(await stage.locator("canvas").count(),1)
    const box = await film.boundingBox()
    assert(box.width>=viewport.width-1 && box.height>=viewport.height-1)
  }
  const pixels = async () => sharp(await stage.screenshot()).extract({left:Math.floor(viewport.width*.32),top:Math.floor(viewport.height*.23),width:Math.floor(viewport.width*.33),height:Math.floor(viewport.height*.31)}).raw().toBuffer()
  try {
    await page.goto(url,{waitUntil:"domcontentloaded",timeout:90000})
    await stage.waitFor({timeout:90000})
    await page.locator("[data-visit-loading]").waitFor({state:"hidden"})
    await pose("D",1)
    await stage.screenshot({path:path.join(out,format+"-aerea.jpg"),quality:90})
    for (const kind of ["D","E"]) {
      const plate = cycleRoutes[kind], stops = visitFor(kind).length-1, routeStops = Math.floor(coastTiming[kind].pose)+1
      if (kind==="E") {
        await stage.locator("[data-type=E]").click()
        await page.waitForFunction(()=>document.querySelector("#home [data-building=E][data-view=facciata-e]"))
        await page.waitForFunction(p=>Math.abs(parseFloat(document.querySelector("#home [data-building]").style.getPropertyValue("--journey-progress"))-p)<.025,100/(visitFor("E").length-1))
        // Let the last eased animation ticks settle before synthetic scrollTo calls.
        await page.waitForTimeout(250)
      }
      const frames = new Set([1,12,13,72,73,145,185,217,289,309,361,433,plate.last])
      if (full) for (let f=1;f<=plate.last;f+=plate.chunkSize) frames.add(f)
      for (let i=0;i<routeStops;i++) frames.add(i*72+1)
      for (const frame of [...frames].sort((a,b)=>a-b)) {
        await pose(kind,frame)
        if ((frame-1)%72) continue
        const i = (frame-1)/72
        const pano = panoramaFor(kind,i)
        if (!full && i!==3) continue
        const trigger = stage.getByRole("button",{name:/Guarda a 360/})
        await trigger.click()
        const dialog = page.getByRole("dialog",{name:/Panorama a 360/})
        await dialog.locator("canvas").waitFor({timeout:45000})
        await dialog.getByText(/Trascina o usa/).waitFor()
        const a = await dialog.screenshot({path:path.join(out,`${format}-pano-${kind}-${i}.jpg`),quality:90})
        await page.keyboard.press("ArrowRight")
        const b = await dialog.screenshot({type:"jpeg",quality:90})
        assert(!a.equals(b),pano.src)
        if (i===3) {
          await page.mouse.move(180,240)
          await page.mouse.down()
          await page.mouse.move(300,285,{steps:5})
          await page.mouse.up()
          if (!safari) await page.mouse.wheel(0,320)
          assert(!b.equals(await dialog.screenshot({type:"jpeg",quality:90})),"Drag "+pano.src)
        }
        await page.keyboard.press("Escape")
        await dialog.waitFor({state:"hidden"})
        assert.equal(Number(await film.getAttribute("data-study-frame")),frame-1)
      }
      await pose(kind,217)
      await stage.screenshot({path:path.join(out,format+"-"+kind+".jpg"),quality:92})
      const before = await pixels()
      assert.equal(await stage.getByRole("button",{name:"Resa Blender"}).count(),0)
      await pose(kind,331)
      await pose(kind,217)
      // The compositor can round a few RGB channels differently on the same decoded tile.
      const after = await pixels()
      let peak = 0, sum = 0
      for (let i=0;i<before.length;i++) {
        const d = Math.abs(before[i]-after[i])
        peak = Math.max(peak,d)
        sum += d
      }
      assert.equal(after.length,before.length)
      assert(peak<=1 && sum/before.length<.001,"Reversal in "+kind+" peak "+peak+" mean "+sum/before.length)
      // No coast clip any more: the route hands over to the return flight on the same frame.
      // Going back from the plans they stay over the flight until half a screen (.56 stops) back: sample before that.
      const from = coastTiming[kind].pose, flight = from+(stops-.56-from)*.5
      assert.equal(await page.locator('#home video[src*="costa"]').count(),0)
      await pose(kind,plate.last)
      await stage.screenshot({path:path.join(out,`${format}-${kind}-fine-percorso.jpg`),quality:90})
      await returnFrame(kind,from+.05)
      await stage.screenshot({path:path.join(out,`${format}-${kind}-inizio-ritorno.jpg`),quality:90})
      const water = await returnFrame(kind,flight)
      await returnFrame(kind,stops)
      const reversed = await returnFrame(kind,flight)
      const error = water.reduce((sum,c,i)=>sum+Math.abs(c-reversed[i]),0)/water.length
      assert(error<.05,"Reversal in the return flight "+kind+" "+error)
      // The last stop flies back to the dusk facade, where the plans fade in over it.
      const handoff = page.locator("#piante [data-handoff]")
      for (const [position,frame,state] of [[from+.05,null,"waiting"],[stops,71,"in"],[from,null,"waiting"]]) {
        await scroll(position,stops)
        if (frame!==null) await page.waitForFunction(f=>{
          const video=document.querySelector("#home video[data-return-frame]")
          return video && Number(video.dataset.returnFrame)===f && video.readyState>=2 && !video.seeking && Math.floor(video.currentTime*24)===f
        },frame)
        await page.waitForFunction(s=>document.querySelector("#piante [data-handoff]").dataset.handoff===s,state)
      }
      assert.equal(await handoff.getAttribute("data-handoff"),"waiting")
      await returnFrame(kind,from)
      assert.equal(await stage.getByRole("link",{name:/Entra nelle piante/}).getAttribute("href"),"#piante")
      console.log("OK",format,kind,frames.size,"poses, 360°, Cycles, inversione, ritorno senza costa")
    }
    // The last stop leads to the plans, with the home of the visit already chosen.
    const building = await stage.evaluate(e=>e.dataset.building)
    await stage.getByRole("link",{name:/Entra nelle piante/}).click()
    await page.waitForFunction(()=>Math.abs(document.querySelector("#piante").getBoundingClientRect().top)<160)
    const plans = page.locator("#piante")
    assert.equal(await plans.getByRole("button",{name:"Tipo "+building,exact:true}).getAttribute("aria-pressed"),"true")
    await plans.getByRole("button",{name:/3D/}).click()
    const model = page.getByRole("dialog",{name:/Modello 3D/})
    await model.getByRole("button",{name:"Apri il tetto"}).click()
    await model.getByRole("button",{name:"Rimetti il tetto"}).waitFor()
    await page.keyboard.press("Escape")
    assert.deepEqual(issues,[])
  } catch (error) {
    console.log("Position at failure",await stage.evaluate(e=>[e.dataset.building,e.dataset.view,e.style.getPropertyValue("--journey-progress")]).catch(()=>null))
    throw error
  } finally {await page.close()}
}

try {
  if (!safari) await test(desktop)
  await test(mobile)
} finally { await browser.close() }
