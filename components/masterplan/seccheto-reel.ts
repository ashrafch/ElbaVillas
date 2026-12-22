import { cycleRoutes, splitPacket, studySheet, type studyFormats } from "@/lib/seccheto-study"

export type Format = keyof typeof studyFormats

type Deferred = { promise: Promise<void>; resolve: () => void; reject: (error: unknown) => void }
export type Cursor = { plate: string; frame: number }

// Keep compressed WebPs for both paths. Only the current frame and its neighbours
// are expanded into bitmaps. Never mount a different renderer while decoding.
// The visit opens once the first three sheets of the current path, the first of
// the other and the sheet under the current position are in; the rest arrive
// behind it, nearest first. The rest of the other path waits until it is chosen.
export function createReel(format: Format) {
  const sheets = Object.values(cycleRoutes).flatMap(plate =>
    Array.from({ length: Math.ceil(plate.last / plate.chunkSize) }, (_, i) => ({
      name: studySheet(plate, format, i), plate, start: i*plate.chunkSize,
    })))
  type Sheet = typeof sheets[number]
  const files = new Map<string, Blob>()
  const decoded = new Map<string, ImageBitmap>()
  const pending = new Map<string, Promise<ImageBitmap | undefined>>()
  const arrivals = new Map<Sheet, Deferred>()
  const started = new Set<Sheet>()
  const urgent: Sheet[] = []
  const controller = new AbortController()
  const { signal } = controller
  let wake = () => {}
  let paused = false
  let wanted = new Set<string>()
  const decoders = 4
  let cursor: Cursor = { plate: sheets[0].plate.name, frame: 0 }

  function arrival(sheet: Sheet) {
    let entry = arrivals.get(sheet)
    if (!entry) {
      let resolve!: () => void, reject!: (error: unknown) => void
      const promise = new Promise<void>((yes, no) => { resolve = yes; reject = no })
      promise.catch(() => undefined) // reported through load(); waiters see it too
      entry = { promise, resolve, reject }
      arrivals.set(sheet, entry)
    }
    return entry
  }

  function sheetOf({ plate, frame }: Cursor) {
    return sheets.find(s => s.plate.name === plate && frame >= s.start && frame < s.start + s.plate.chunkSize)
  }

  // The visitor reads forward, so sheets ahead count half as far as sheets behind.
  function nextSheet() {
    while (urgent.length && started.has(urgent[0])) urgent.shift()
    if (urgent.length) return urgent.shift()
    if (paused) return
    let best: Sheet | undefined, cost = Infinity
    for (const sheet of sheets) {
      if (started.has(sheet) || sheet.plate.name !== cursor.plate) continue
      const ahead = sheet.start + sheet.plate.chunkSize / 2 - cursor.frame
      const value = ahead >= 0 ? ahead : -2 * ahead
      if (value < cost) { best = sheet; cost = value }
    }
    return best
  }

  async function fetchSheet(sheet: Sheet) {
    const {name,plate,start} = sheet
    for (let attempt = 0; attempt < 2; attempt++) {
      const timeout = new AbortController()
      const abort = () => timeout.abort()
      signal.addEventListener("abort", abort, { once: true })
      const timer = setTimeout(abort, 15000)
      try {
        const response = await fetch("/seccheto/studio/" + name, {
          signal: timeout.signal, cache: attempt ? "reload" : "default",
        })
        if (!response.ok) throw Error(name)
        const bytes = new Uint8Array(await response.arrayBuffer())
        const count = Math.min(plate.chunkSize, plate.last-start)
        const offsets = splitPacket(bytes,count)
        if (signal.aborted) return
        const packet = new Blob([bytes])
        for (let i=0; i<count; i++) {
          files.set(plate.name + "/" + (start+i), packet.slice(offsets[i],offsets[i+1],"image/webp"))
        }
        arrival(sheet).resolve()
        return
      } catch (error) {
        if (signal.aborted || attempt) {
          arrival(sheet).reject(error)
          throw error
        }
      } finally {
        clearTimeout(timer)
        signal.removeEventListener("abort",abort)
      }
    }
  }

  // Resolves when the visit can open; `failed` hears of any later sheet that cannot load.
  function load(origin: Cursor, progress: (percent: number) => void, failed: (error: unknown) => void) {
    cursor = origin
    const opening = new Set(Object.values(cycleRoutes).flatMap(plate =>
      sheets.filter(s => s.plate === plate).slice(0, plate.name === origin.plate ? 3 : 1)))
    const here = sheetOf(origin)
    if (here) opening.add(here)
    urgent.push(...opening)
    let complete = 0
    let running = 0
    async function worker(busy: () => void) {
      for (let sheet = nextSheet(); sheet && !signal.aborted; sheet = nextSheet()) {
        busy()
        started.add(sheet)
        await fetchSheet(sheet)
        if (signal.aborted) return
        if (opening.has(sheet)) progress(Math.floor(99 * ++complete / opening.size))
      }
    }
    // Workers stop when the path is in; choosing the other home starts them again.
    wake = () => {
      while (running < 5 && !signal.aborted) {
        running++
        let idle = true
        worker(() => { idle = false }).then(() => { running-- }, failed)
        if (idle) break
      }
    }
    wake()
    return Promise.all([...opening].map(sheet => arrival(sheet).promise))
  }

  function decode(name: string) {
    const cached = decoded.get(name)
    if (cached) return Promise.resolve(cached)
    const existing = pending.get(name)
    if (existing) return existing
    const task = createImageBitmap(files.get(name)!).then(bitmap => {
      if (signal.aborted || !wanted.has(name)) {
        bitmap.close()
        return
      }
      decoded.set(name, bitmap)
      return bitmap
    }).finally(() => pending.delete(name))
    pending.set(name,task)
    return task
  }

  function focus(names: string[]) {
    const [plate, frame] = names[0].split("/")
    const switched = plate !== cursor.plate
    cursor = { plate, frame: Number(frame) }
    if (switched) wake()
    wanted = new Set(names)
    for (const [name, bitmap] of decoded) {
      if (!wanted.has(name)) {
        bitmap.close()
        decoded.delete(name)
      }
    }
    if (!files.has(names[0])) {
      // Not downloaded yet: fetch its sheet next and keep showing the last pose.
      const sheet = sheetOf(cursor)!
      // Poses a fast scroll has already passed lose their turn.
      if (!started.has(sheet)) { urgent.splice(0, urgent.length, sheet); wake() }
      return arrival(sheet).promise.then(() => undefined)
    }
    // A long fling can cross dozens of frames in a second. Avoid a backlog.
    if (pending.size >= decoders && !pending.has(names[0])) {
      return Promise.race(pending.values()).then(() => undefined)
    }
    const current = decode(names[0])
    for (const name of names.slice(1)) {
      if (pending.size < decoders && files.has(name)) void decode(name).catch(() => undefined)
    }
    return current
  }

  function dispose() {
    controller.abort()
    files.clear()
    decoded.forEach(bitmap => bitmap.close())
    decoded.clear()
  }
  // Once covered, the visit leaves the line to the plans; it picks up again when it comes back.
  function pause(value: boolean) {
    paused = value
    if (!value) wake()
  }
  return { load, focus, pause, dispose, get: (name: string) => decoded.get(name) }
}
