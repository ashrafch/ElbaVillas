const film = document.querySelector("#film")
const still = document.querySelector("#still")
const slider = document.querySelector("#position")
const chapters = [...document.querySelectorAll("[data-frame]")]
const reduced = matchMedia("(prefers-reduced-motion: reduce)")
const entries = [
  ["La camera", "camera", "Scorri per percorrere la stanza in entrambi i sensi."],
  ["La soglia", "soglia", "La camera attraversa il serramento aperto del primo piano."],
  ["La loggia", "loggia", "L’affaccio sul mare è illustrativo."],
  ["La costa", "costa", "Ripresa del territorio di Seccheto. Il punto di ripresa dalla loggia resta da verificare."],
]
const last = Number(slider.max)
let index = 0
let desired = 0
let previousChapter = -1
let failed = false
const staticMode = () => reduced.matches || failed

// Keep only the latest request during a native seek. Sample inside the frame,
// away from codec time-base boundaries, including when reversing under touch.
function seek() {
  if (staticMode() || film.readyState < 1 || film.seeking) return
  const time = (desired + .35) / 24
  if (Math.abs(film.currentTime - time) > .001) film.currentTime = time
}

function show(frame) {
  desired = Math.max(0, Math.min(last, frame))
  slider.value = String(desired)
  index = desired >= 113 ? 3 : desired >= 70 ? 2 : desired >= 30 ? 1 : 0
  if (index !== previousChapter) {
    const [label, basename, description] = entries[index]
    document.querySelector("#place").textContent = label
    document.querySelector("#note").textContent = staticMode() && index === 0
      ? "Scegli una posa con i comandi sotto l’immagine." : description
    for (const [i, button] of chapters.entries()) {
      if (i === index) button.setAttribute("aria-current", "step")
      else button.removeAttribute("aria-current")
    }
    if (staticMode()) {
      still.src = basename+"-dopo.webp"
      still.alt = label
    }
    previousChapter = index
  }
  slider.setAttribute("aria-valuetext", entries[index][0]+", "+Math.round(desired/last*100)+"%")
  seek()
}

const travel = () => document.documentElement.scrollHeight - innerHeight
const scrollFrame = () => Math.round(last*scrollY/Math.max(1,travel()))
function go(frame) {
  if (!reduced.matches) scrollTo({top: travel()*frame/last, behavior:"instant"})
  show(frame)
}
function setMode() {
  previousChapter = -1
  film.hidden = staticMode()
  still.hidden = !staticMode()
  if (!staticMode() && !film.hasAttribute("src")) film.src = "sequenza.mp4"
  show(reduced.matches ? desired : scrollFrame())
}
film.addEventListener("loadedmetadata", seek)
film.addEventListener("seeked", seek)
film.addEventListener("error", () => { failed = true; setMode() })
reduced.addEventListener("change", setMode)
for (const button of chapters) button.onclick = () => go(Number(button.dataset.frame))
slider.oninput = () => go(Number(slider.value))
addEventListener("scroll", () => { if (!reduced.matches) show(scrollFrame()) }, { passive: true })
addEventListener("resize", () => { if (!reduced.matches) show(scrollFrame()) })
setMode()

const dialog = document.querySelector("dialog")
const pairImage = document.querySelector("#pair-image")
let pair = "camera", look = "dopo"
function compare() {
  pairImage.src = pair+"-"+look+".webp"
  pairImage.alt = pair+", "+look
  for (const button of dialog.querySelectorAll("[data-pair], [data-look]")) {
    button.setAttribute("aria-pressed", String(button.dataset.pair === pair || button.dataset.look === look))
  }
}
const openPairs = document.querySelector("#open-pairs")
openPairs.onclick = () => {
  pair = entries[Math.min(index,2)][1]
  compare()
  dialog.showModal()
}
document.querySelector("#close-pairs").onclick = () => dialog.close()
dialog.addEventListener("close", () => openPairs.focus({preventScroll:true}))
for (const button of dialog.querySelectorAll("[data-pair]")) button.onclick = () => { pair = button.dataset.pair; compare() }
for (const button of dialog.querySelectorAll("[data-look]")) button.onclick = () => { look = button.dataset.look; compare() }
