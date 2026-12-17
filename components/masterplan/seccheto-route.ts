import { CatmullRomCurve3, MathUtils, Vector3 } from "three"

export type Building = "D" | "E"
type Point = [number, number, number]
type Key = [progress: number, eye: Point, aim: Point, lens: number]

// All survey and render coordinates are Blender metres. glTF is Y-up.
const world = ([x, y, z]: Point) => new Vector3(x, z, -y)
export const roofPoints = { D: world([-11, -31, 13.57158]), E: world([11.23, -30.42, 13.19275]) }

const wide: Key = [0, [-65, -59, 45], [1, -29, 6], 39]
const d: Key[] = [
  wide,
  [.42, [-46, -66, 26], [-7, -30, 8], 39],
  [1, [-24, -61, 11], [-11, -31, 8.3], 39],
  [1.45, [-16, -45, 7.25], [-13.7, -32, 7.1], 29],
  [1.8, [-13.87, -37.9, 6.96], [-13.6, -32, 6.9], 25],
  [2, [-13.74, -34.4, 6.96], [-13.55, -29.8, 6.8], 24],
  [2.28, [-13.67, -33.28, 6.96], [-13.6, -29.6, 6.65], 23],
  [2.48, [-13.4,-32.35,6.96], [-14.14,-29.3,6.65], 23],
  [2.67, [-12.22,-31.28,6.96], [-14.1,-29.45,6.62], 22],
  [2.83, [-11.78,-29.59,6.96], [-14.47,-30.04,6.69], 22],
  [3, [-11.65,-28.18,6.96], [-14.35,-31.85,6.77], 22],
]
const e: Key[] = [
  wide,
  [.38, [-35, -72, 32], [8, -30, 7.2], 39],
  [.72, [3, -71, 18], [13, -29, 7.5], 39],
  [1, [29, -62, 12], [15, -29, 7.5], 39],
]

// Type E uses the nine surveyed terrace points, including the sampled threshold.
const terraceE: Key[] = [
  e[e.length - 1],
  [1.22, [25.4,-51,9.3], [18.4,-31.6,6.6], 34],
  [1.47, [22.75,-42.7,7.15], [18.4,-31.6,6.45], 29],
  [1.67, [20.15,-37.4,6.53], [18.35,-31.1,6.39], 25],
  [1.82, [19.23,-34.65,6.49], [18.1,-30.3,6.4], 23],
  [1.92, [18.82,-32.42,6.49], [18,-29.4,6.39], 22],
  [2, [18.60,-31.67,6.49], [18.2,-28.6,6.38], 22],
  [2.4, [18.32,-30.65,6.49], [20.15,-28.7,6.25], 21],
  [3, [17.78,-29.15,6.49], [21.75,-30.3,5.97], 21],
]

// Tread sequence 253–287 rises from 4.95 to 8.15 m. The final eye stays indoors.
const upperE: Key[] = [
  terraceE[terraceE.length - 1],
  [3.23, [18.38,-28.79,6.49], [21,-28.2,6.1], 21],
  [3.46, [19.11,-27.75,6.49], [20.45,-25.5,6.36], 21],
  [3.71, [19.47,-26.32,6.49], [20.55,-24.94,6.5], 20],
  [3.85, [19.54,-25.37,6.49], [21.3,-24.65,6.3], 19],
  [4, [19.99,-25.06,6.62], [21.41,-24.62,6.08], 18],
  [4.17, [20.77,-24.80,7.16], [21.63,-25.07,6.58], 18],
  [4.29, [21.43,-24.71,7.51], [21.72,-25.96,6.95], 18],
  [4.49, [21.73,-25.74,8.05], [22.06,-26.9,7.52], 18],
  [4.65, [21.99,-26.84,8.65], [21.35,-27.07,8.14], 18],
  [4.84, [21.28,-27.06,9.12], [20.14,-27.38,8.68], 19],
  [5, [20.38,-27.36,9.69], [19.33,-28.42,9.43], 20],
  [5.16, [19.92,-27.41,9.69], [19.77,-28.46,9.50], 20],
  [5.28, [19.75,-27.79,9.69], [20.31,-29.44,9.49], 21],
  [5.38, [19.82,-28.11,9.69], [20.51,-29.95,9.46], 21],
  [5.53, [20.12,-29.02,9.69], [20.67,-30.55,9.48], 22],
  [5.66, [20.46,-30.15,9.69], [21.54,-32.02,9.44], 22],
  [5.81, [21.03,-30.88,9.69], [22.3,-32.89,9.4], 22],
  [6, [21.96,-32.06,9.69], [24.32,-38.62,8.94], 23],
]

// Join the interior rail at the selected living-room composition.
// The three runs follow the tread centres of meshes 142–174, with the eye above them.
const interior: Key[] = [
  d[d.length - 1],
  [3.18, [-11.82,-28.1,6.98], [-14.8,-30.2,6.54], 22],
  [3.37, [-12.2,-27.95,6.99], [-15.36,-28.3,6.7], 21],
  [3.54, [-12.88,-27.86,6.99], [-16,-27.89,6.9], 21],
  [3.76, [-14.78,-27.91,7.14], [-17.07,-26.54,7.49], 21],
  [4, [-15.94,-27.92,7.11], [-17.19,-27.62,6.41], 18],
  [4.16, [-16.77,-27.85,7.64], [-17.52,-27.22,6.88], 18],
  [4.27, [-17.26,-27.76,7.89], [-17.39,-26.44,7.04], 18],
  [4.49, [-17.24,-26.62,8.53], [-17.12,-25.34,7.61], 18],
  [4.65, [-17.12,-25.61,9.09], [-16.18,-25.42,8.31], 18],
  [4.82, [-16.34,-25.58,9.54], [-15.13,-25.62,8.92], 18],
  [5, [-15.13,-25.69,10.13], [-14.72,-26.94,9.76], 19],
  // The second bedroom, through its door off the landing (x -14, y -25.2 to -26.2), and back out.
  [5.3, [-14.85,-25.78,10.13], [-13.4,-25.6,10.0], 19],
  [5.6, [-14.2,-25.8,10.13], [-12.4,-24.6,9.85], 18],
  [5.8, [-13.85,-26.1,10.13], [-11.8,-23.6,9.78], 18],
  [6, [-13.75,-26.6,10.13], [-11.6,-23.4,9.75], 18],
  [6.3, [-14.3,-25.9,10.13], [-15.0,-27.2,10.05], 19],
  [6.5, [-14.84,-26.75,10.13], [-14.34,-28.16,10.05], 19],
  [6.58, [-14.7,-28.03,10.13], [-13.48,-28.44,10.0], 19],
  [6.66, [-14.19,-28.13,10.13], [-13.1,-28.95,9.79], 20],
  [6.74, [-14.02,-28.56,10.13], [-12.52,-32.0,9.81], 22],
  [6.86, [-13.93,-30.24,10.13], [-11.85,-29.85,9.73], 22],
  [6.93, [-13.54,-32.04,10.1], [-12.61,-28.85,9.75], 22],
  [7, [-13.53,-32.82,10.12], [-12.78,-28.81,9.78], 22],
  [7.18, [-13.49,-32.99,10.12], [-11.9,-30.92,9.9], 22],
  [7.34, [-13.47,-33.16,10.12], [-11.64,-33.24,10.01], 23],
  [7.47, [-13.48,-33.29,10.10], [-12.08,-35.54,10.01], 23],
  [7.59, [-13.49,-33.45,10.10], [-13.32,-36.35,10.05], 23],
  [7.79, [-13.49,-33.95,10.14], [-15.44,-42,9.65], 24],
  [8, [-13.2,-36.5,10.18], [-19,-56,6.9], 24],
  [8.4, [-13.18,-36.77,10.22], [-19,-56,8.64], 27],
]

// Optical gate shared by perspective renders, the visit and panorama entry.
export function filmHeightForAspect(aspect: number) {
  return Math.min(42 / aspect, MathUtils.lerp(22.5, 31, MathUtils.smoothstep(1 / aspect, 1, 2)))
}

function rail(keys: Key[]) {
  const eyes = new CatmullRomCurve3(keys.map(k => world(k[1])))
  const aims = new CatmullRomCurve3(keys.map(k => world(k[2])))
  const rates = keys.slice(1).map(([p], i) => 1 / (p - keys[i][0]))
  const slopes = [0, ...rates.slice(1).map((right, i) => {
    const left = rates[i]
    return 2 * left * right / (left + right)
  }), 0]
  return (position: number, eye: Vector3, aim: Vector3) => {
    const next = keys.findIndex((k, i) => i > 0 && position <= k[0])
    const i = next < 0 ? keys.length - 2 : next - 1
    const a = keys[i], b = keys[i + 1]
    const x = MathUtils.clamp((position - a[0]) * rates[i], 0, 1)
    const w = 1 - x
    // Keep the surveyed spline, with a continuous scroll speed across its keys.
    const fraction = MathUtils.clamp(x * x * (3 - 2 * x) + x * w * (w * slopes[i] - x * slopes[i + 1]) / rates[i], 0, 1)
    const t = (i + fraction) / (keys.length - 1)
    eyes.getPoint(t, eye)
    aims.getPoint(t, aim)
    return MathUtils.lerp(a[3], b[3], fraction)
  }
}
const approachD = rail(d)
const upstairsD = rail(interior)
const approachE = rail(e)
const enterE = rail(terraceE)
const upstairsE = rail(upperE)
export const sampleRoute = {
  D: (p: number, eye: Vector3, aim: Vector3) => (p <= 3 ? approachD : upstairsD)(p, eye, aim),
  E: (p: number, eye: Vector3, aim: Vector3) => (p <= 1 ? approachE : p <= 3 ? enterE : upstairsE)(p, eye, aim),
}

export function sashOffset(position: number, building: Building) {
  return building === "D" ? MathUtils.smoothstep(position, 1.65, 2.08) : 0
}

export function terraceSashE(position: number, building: Building) {
  return building === "E" ? MathUtils.smoothstep(position, 1.65, 1.91) : 0
}
