// node scripts/og-image.mjs : draws the link preview (app/opengraph-image.jpg), light enough for WhatsApp.
import { readFile } from "node:fs/promises"
import { chromium } from "playwright"

const data = async (file, type) => `data:${type};base64,${(await readFile(file)).toString("base64")}`
const photo = await data("public/seccheto/visita/facciata-d.jpg", "image/jpeg")
const font = await data("app/fonts/marcellus-latin.woff2", "font/woff2")
const browser = await chromium.launch({ channel: "chrome" })
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } })
await page.setContent(`<style>
  @font-face { font-family: Titoli; src: url(${font}) }
  body { margin: 0; height: 630px; box-sizing: border-box; padding: 0 64px 54px; display: flex; flex-direction: column; justify-content: flex-end;
    color: #e7e9e6; font: 32px Titoli; background: linear-gradient(#081f2700 35%, #081f27eb), url(${photo}) center/cover }
  b { font: 88px/1 Titoli; letter-spacing: -2px; margin-bottom: 16px }
</style><b>Elba Luce Villas</b>Nove residenze a Seccheto, Isola d’Elba`)
await page.evaluate(() => document.fonts.ready)
await page.screenshot({ path: "app/opengraph-image.jpg", type: "jpeg", quality: 80 })
await browser.close()
