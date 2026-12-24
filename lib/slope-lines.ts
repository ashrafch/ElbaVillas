import slope from "@/lib/pendio.json"

// Nine contour lines of the real slope, four metres apart, from the highest to the lowest: one for each villa's name.
const levels = [18, 14, 10, 6, 2, -2, -6, -10, -14]

/** The window on the drawing. It runs wider than the page's column, so the lines can leave the screen on both sides. */
export const view = { left: 100, width: 360, top: 62, height: 232 }

/** The lines in between, drawn faintly: they carry no name. */
export const quietLines = slope.curves.filter(({ level }) => level % 4 === 0 && level <= 16 && level >= -12).map(({ d }) => d)

function points(d: string) {
  return [...d.matchAll(/(?:M|L|Q[\d.-]+ [\d.-]+ )([\d.-]+) ([\d.-]+)/g)].map(([, x, y]) => [Number(x), Number(y)] as const)
}

function heightAt(line: (readonly [number, number])[], x: number) {
  const i = line.findIndex(([px], n) => n > 0 && (px - x) * (line[n - 1][0] - x) <= 0)
  if (i < 1) return line[0][1]
  const [ax, ay] = line[i - 1], [bx, by] = line[i]
  return bx === ax ? ay : ay + ((by - ay) * (x - ax)) / (bx - ax)
}

/** Where a name rests on its line, in percent of the drawing: just clear of the highest point under it.
 *  `at` and `long` are the name's start and length, from 0 to 1 across the page's column. */
export const slopeLines = levels.map(level => {
  const { d } = slope.curves.find(curve => curve.level === level)!
  const line = points(d)
  const rest = (at: number, long: number) => {
    const under = Array.from({ length: 9 }, (_, i) => heightAt(line, view.left + (at + (long * i) / 8) * view.width))
    return ((Math.min(...under) - view.top) / view.height) * 100
  }
  return { d, rest }
})
