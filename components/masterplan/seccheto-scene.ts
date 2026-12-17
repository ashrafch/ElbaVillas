import {
  ACESFilmicToneMapping, Color, DirectionalLight, Fog, HemisphereLight, MathUtils,
  Mesh, MeshStandardMaterial, PerspectiveCamera, PlaneGeometry, PointLight, Scene, Vector3, WebGLRenderer,
} from "three"
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js"
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js"
import { coastTiming } from "@/lib/seccheto"
import { addSky } from "./scene-materials"
import { coastalBackdrop } from "./seccheto-backdrop"
import { studioFinishes } from "./seccheto-finishes"
import { studioHillside } from "./seccheto-hillside"
import { studioSea } from "./seccheto-water"
import { studioTrees } from "./seccheto-trees"
import { filmHeightForAspect, roofPoints, sampleRoute, sashOffset, terraceSashE, type Building } from "./seccheto-route"

function release(scene: Scene | import("three").Object3D) {
  scene.traverse(obj => {
    if (!(obj instanceof Mesh)) return
    obj.geometry.dispose()
    for (const material of [obj.material].flat()) material.dispose()
  })
}

export function createVisitScene(host: HTMLDivElement, status: (ready: boolean) => void) {
  const renderer = new WebGLRenderer({ antialias: true, alpha: false })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5))
  renderer.toneMapping = ACESFilmicToneMapping
  renderer.toneMappingExposure = .96
  renderer.shadowMap.enabled = true
  renderer.shadowMap.autoUpdate = false
  const scene = new Scene()
  scene.background = new Color("#cfdbd4")
  scene.fog = new Fog("#d4d7c5", 108, 310)
  addSky(scene)
  const seaPhase = { value: 0 }
  const ground = new Mesh(new PlaneGeometry(1400, 1400), studioSea(seaPhase))
  ground.renderOrder = -.5
  ground.rotation.x = -Math.PI / 2
  ground.position.y = -6.2
  scene.add(ground)
  const daylight = new HemisphereLight("#edf1fc", "#a88c69", 1.13)
  scene.add(daylight)
  const windowLight = new PointLight("#fff1da", 7.2, 8)
  windowLight.position.set(-13.8, 7.1, 32.8)
  scene.add(windowLight)
  const upperLight = new PointLight("#fff0d9", 8.5, 7)
  upperLight.position.set(-13,10.7,31.7)
  scene.add(upperLight)
  const stairLight = new PointLight("#ffedcf", 16, 6)
  stairLight.position.set(-16.75,10.5,26.2)
  scene.add(stairLight)
  const terraceLight = new PointLight("#f4efe5", 11, 8)
  terraceLight.position.set(19, 7.1, 31.4)
  const landingLight = new PointLight("#fff2db", 13, 6)
  landingLight.position.set(20.1, 10.1, 27.1)
  const ceramicLight = new PointLight("#ffda98", 1.4, 3.8)
  ceramicLight.position.set(23.37, 5.98, 30.12)
  scene.add(terraceLight, landingLight, ceramicLight)
  const sun = new DirectionalLight("#ffdfaa", 3.05)
  sun.target.position.set(0, 5, 28)
  sun.position.set(-56, 49, 72)
  sun.castShadow = true
  Object.assign(sun.shadow.camera, { left: -39, right: 39, top: 39, bottom: -39, far: 145 })
  sun.shadow.mapSize.set(2048, 2048)
  sun.shadow.normalBias = .014
  sun.shadow.bias = -.00012
  scene.add(sun, sun.target)

  const camera = new PerspectiveCamera(38, 1, .035, 1800)
  const aim = new Vector3(), projected = new Vector3()
  let building: Building = "D", progress = 0, ready = false, disposed = false
  let sash: import("three").Object3D | undefined
  let sashE: import("three").Object3D | undefined
  const coast = coastalBackdrop(draw)
  const finishes = studioFinishes(draw)
  const hill = studioHillside()
  finishes.apply(hill.material)
  scene.add(hill)
  const trees = studioTrees(() => { renderer.shadowMap.needsUpdate = true; draw() })
  scene.add(coast.mesh, trees.group)
  let projectingOnly = false
  function draw() {
    if (!ready || disposed || !host.clientHeight) return
    const timing = coastTiming[building]
    // The return flight covers WebGL once the route has reached the sea.
    if (progress >= timing.videoStart) return
    const inside = MathUtils.smoothstep(progress, 1, 2)
    daylight.intensity = MathUtils.lerp(1.13, 1.67, inside)
    const lens = sampleRoute[building](progress, camera.position, aim)
    camera.lookAt(aim)
    camera.aspect = host.clientWidth / host.clientHeight
    // Match the 8:5 Blender frame on desktop. Keep both roofs in a portrait overview.
    const filmHeight = filmHeightForAspect(camera.aspect)
    camera.fov = MathUtils.radToDeg(2 * Math.atan(filmHeight / (2 * lens)))
    camera.updateProjectionMatrix()
    // Keep the illustrated sea during the diagonal turn. Introduce the photograph
    // only once the loggia camera faces inside the plate, including in portrait.
    const coastalMix = MathUtils.smoothstep(progress, timing.backdropStart, timing.backdropEnd)
    coast.mesh.visible = coastalMix > 0
    coast.mesh.material.opacity = coastalMix
    seaPhase.value = progress * 3
    ground.visible = coastalMix < 1
    if (coastalMix > 0) coast.fit(camera.aspect, filmHeight, building)
    finishes.breeze.value = progress * 5
    trees.orient(progress)
    if (sash) {
      const t = sashOffset(progress, building)
      if (sash.position.x !== .77 * t) renderer.shadowMap.needsUpdate = true
      sash.position.set(.77 * t, 0, .018 * t)
    }
    const slide = terraceSashE(progress, building)
    if (sashE?.position.x !== .85 * slide) renderer.shadowMap.needsUpdate = true
    sashE?.position.set(.85 * slide, 0, -.285 * slide)
    if (projectingOnly) camera.updateMatrixWorld()
    else renderer.render(scene, camera)
    for (const id of ["D", "E"] as const) {
      projected.copy(roofPoints[id]).project(camera)
      host.parentElement?.style.setProperty(`--roof-${id}-x`, `${(1 + projected.x) * 50}%`)
      host.parentElement?.style.setProperty(`--roof-${id}-y`, `${(1 - projected.y) * 50}%`)
    }
  }

  const lose = () => { ready = false; status(false) }
  renderer.domElement.addEventListener("webglcontextlost", lose)
  host.appendChild(renderer.domElement)
  const resize = new ResizeObserver(() => {
    renderer.setSize(host.clientWidth, host.clientHeight, false)
    draw()
  })
  resize.observe(host)

  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
  async function load(name: string) {
    const { scene: asset } = await loader.loadAsync(`/seccheto/${name}.glb`)
    if (disposed) { release(asset); return }
    if (name === "macchia") { trees.install(asset); return }
    asset.traverse(obj => {
      if (!(obj instanceof Mesh)) return
      obj.receiveShadow = true
      if (obj.material instanceof MeshStandardMaterial) {
        const curtain = obj.name.startsWith("Tenda raccolta") || obj.name.startsWith("Tenda_raccolta")
        if (curtain) obj.material = obj.material.clone()
        finishes.apply(obj.material, curtain)
      }
      obj.castShadow = obj.material.name !== "Vetro"
    })
    scene.add(asset)
    if (name === "modello") {
      sash = asset.getObjectByName("D-anta-terrazzo")
      sashE = asset.getObjectByName("E-anta-terrazzo")
    }
  }
  Promise.all([load("modello"), load("arredo-living-d"), load("camera-vestita"), load("atelier").catch(() => load("arredo-e")), load("macchia").catch(() => undefined)]).then(() => {
    if (disposed || renderer.getContext().isContextLost() || !sash || !sashE) return
    ready = true
    renderer.shadowMap.needsUpdate = true
    draw()
    status(true)
  }).catch(() => { if (!disposed) lose() })

  return {
    follow(p: number, id: Building, pinsOnly = false) {
      projectingOnly = pinsOnly
      progress = pinsOnly ? Math.round(p * 72) / 72 : p
      building = id
      draw()
    },
    dispose() {
      disposed = true
      resize.disconnect()
      renderer.domElement.removeEventListener("webglcontextlost", lose)
      release(scene)
      coast.dispose()
      finishes.dispose()
      trees.dispose()
      sun.shadow.dispose()
      renderer.dispose()
      renderer.domElement.remove()
    },
  }
}
