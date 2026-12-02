import {
  ACESFilmicToneMapping, Color, DirectionalLight, Fog, HemisphereLight, MathUtils,
  Mesh, MeshStandardMaterial, PerspectiveCamera, PlaneGeometry, PointLight, Scene, Vector3, WebGLRenderer,
} from "three"
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js"
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js"
import { addSky } from "./scene-materials"
import { coastalBackdrop } from "./seccheto-backdrop"
import { studioFinishes } from "./seccheto-finishes"
import { studioTrees } from "./seccheto-trees"
import { roofPoints, sampleRoute, sashOffset, type Building } from "./seccheto-route"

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
  renderer.shadowMap.enabled = true
  renderer.shadowMap.autoUpdate = false
  const scene = new Scene()
  scene.background = new Color("#cfdbd4")
  scene.fog = new Fog("#c7d2ca", 105, 300)
  addSky(scene)
  const ground = new Mesh(new PlaneGeometry(1400, 1400), new MeshStandardMaterial({ color: "#739999" }))
  ground.rotation.x = -Math.PI / 2
  ground.position.y = -6.2
  scene.add(ground)
  scene.add(new HemisphereLight("#fff5e3", "#9d9787", 1.7))
  const windowLight = new PointLight("#fff1da", 17, 7)
  windowLight.position.set(-14, 7.7, 32.5)
  scene.add(windowLight)
  const upperLight = new PointLight("#fff1da", 20, 7)
  upperLight.position.set(-13,10.7,31.7)
  scene.add(upperLight)
  const stairLight = new PointLight("#ffedcf", 13, 6)
  stairLight.position.set(-16.75,10.5,26.2)
  scene.add(stairLight)
  const sun = new DirectionalLight("#ffe1b3", 2.8)
  sun.target.position.set(0, 5, 28)
  sun.position.set(-38, 57, 78)
  sun.castShadow = true
  Object.assign(sun.shadow.camera, { left: -39, right: 39, top: 39, bottom: -39, far: 145 })
  sun.shadow.mapSize.set(2048, 2048)
  sun.shadow.normalBias = .025
  scene.add(sun, sun.target)

  const camera = new PerspectiveCamera(38, 1, .035, 1800)
  const aim = new Vector3(), projected = new Vector3()
  let building: Building = "D", progress = 0, ready = false, disposed = false
  let sash: import("three").Object3D | undefined
  const coast = coastalBackdrop(draw)
  const finishes = studioFinishes(draw)
  const trees = studioTrees(draw)
  scene.add(coast.mesh, trees.group)
  function draw() {
    if (!ready || disposed || !host.clientHeight) return
    const lens = sampleRoute[building](progress, camera.position, aim)
    camera.lookAt(aim)
    camera.aspect = host.clientWidth / host.clientHeight
    // Match the 8:5 Blender frame on desktop. Keep both roofs in a portrait overview.
    const filmHeight = MathUtils.lerp(22.5, 31, MathUtils.smoothstep(1 / camera.aspect, 1, 2))
    camera.fov = MathUtils.radToDeg(2 * Math.atan(filmHeight / (2 * lens)))
    camera.updateProjectionMatrix()
    coast.mesh.visible = building === "D" && progress >= 5.85
    ground.visible = !coast.mesh.visible
    coast.fit(camera.aspect, filmHeight)
    trees.orient(camera.position)
    if (sash) {
      const t = sashOffset(progress, building)
      sash.position.set(.77 * t, 0, .018 * t)
    }
    renderer.render(scene, camera)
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
    asset.traverse(obj => {
      if (!(obj instanceof Mesh)) return
      obj.receiveShadow = true
      if (obj.material instanceof MeshStandardMaterial) finishes.apply(obj.material)
      obj.castShadow = obj.material.name !== "Vetro"
      if (obj.material.name === "Vetro") {
        Object.assign(obj.material, { transparent: true, opacity: .46, depthWrite: false })
      }
    })
    scene.add(asset)
    if (name === "modello") sash = asset.getObjectByName("D-anta-terrazzo")
  }
  Promise.all([load("modello"), load("arredo-living"), load("arredo-camera")]).then(() => {
    if (disposed || renderer.getContext().isContextLost() || !sash) return
    ready = true
    renderer.shadowMap.needsUpdate = true
    draw()
    status(true)
  }).catch(() => { if (!disposed) lose() })

  return {
    follow(p: number, id: Building) {
      progress = p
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
