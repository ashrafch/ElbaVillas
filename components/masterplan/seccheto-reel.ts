import { cycleRoutes, splitPacket, studySheet, type studyFormats } from "@/lib/seccheto-study"

export type Format = keyof typeof studyFormats

// Keep compressed WebPs for both paths. Only the current frame and its neighbours
// are expanded into bitmaps. Never mount a different renderer while decoding.
export function createReel(format: Format) {
  const sheets = Object.values(cycleRoutes).flatMap(plate =>
    Array.from({ length: Math.ceil(plate.last / plate.chunkSize) }, (_, i) => ({
      name: studySheet(plate, format, i), plate, start: i*plate.chunkSize,
    })))
  const files = new Map<string, Blob>()
  const decoded = new Map<string, ImageBitmap>()
  const pending = new Map<string, Promise<ImageBitmap | undefined>>()
  const controller = new AbortController()
  const { signal } = controller
  let wanted = new Set<string>()

  async function fetchSheet({name,plate,start}: typeof sheets[number]) {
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
        return
      } catch (error) {
        if (signal.aborted || attempt) throw error
      } finally {
        clearTimeout(timer)
        signal.removeEventListener("abort",abort)
      }
    }
    throw Error(name)
  }

  async function load(progress: (percent: number) => void) {
    let next = 0, complete = 0
    async function worker() {
      while (!signal.aborted && next < sheets.length) {
        await fetchSheet(sheets[next++])
        if (signal.aborted) return
        progress(Math.floor(99 * ++complete / sheets.length))
      }
    }
    await Promise.all(Array.from({ length: 5 }, worker))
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
    wanted = new Set(names)
    for (const [name, bitmap] of decoded) {
      if (!wanted.has(name)) {
        bitmap.close()
        decoded.delete(name)
      }
    }
    // A long fling can cross dozens of frames in a second. Avoid a backlog.
    if (pending.size >= 3 && !pending.has(names[0])) {
      return Promise.race(pending.values()).then(() => undefined)
    }
    const current = decode(names[0])
    for (const name of names.slice(1)) {
      if (pending.size < 3) void decode(name).catch(() => undefined)
    }
    return current
  }

  function dispose() {
    controller.abort()
    files.clear()
    decoded.forEach(bitmap => bitmap.close())
    decoded.clear()
  }
  return { load, focus, dispose, get: (name: string) => decoded.get(name) }
}
