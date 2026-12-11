import { Mesh, MeshBasicMaterial, PerspectiveCamera, PlaneGeometry, SRGBColorSpace, TextureLoader, Vector3 } from "three"
import { coastTiming } from "@/lib/seccheto"
import { sampleRoute, type Building } from "./seccheto-route"

// Align the coast poster with each route's final camera and with the crop of
// the video element, including in portrait.
export function coastalBackdrop(redraw: () => void) {
  const texture = new TextureLoader().load("/seccheto/costa-poster.webp", redraw)
  texture.colorSpace = SRGBColorSpace
  const mesh = new Mesh(new PlaneGeometry(1, 1), new MeshBasicMaterial({
    map: texture, toneMapped: false, fog: false, transparent: true, depthWrite: false,
  }))
  mesh.renderOrder = -1
  const camera = new PerspectiveCamera()
  const target = new Vector3()
  const distance = 62
  const direction = new Vector3()
  let selected: Building | undefined
  let lens = 0
  mesh.visible = false
  return {
    mesh,
    fit(aspect: number, filmHeight: number, building: Building) {
      if (building !== selected) {
        selected = building
        lens = sampleRoute[building](coastTiming[building].pose, camera.position, target)
        camera.lookAt(target)
        mesh.position.copy(camera.position).addScaledVector(camera.getWorldDirection(direction), distance)
        mesh.quaternion.copy(camera.quaternion)
      }
      const height = distance * filmHeight / lens
      const width = Math.max(height * aspect, height * 16 / 9)
      mesh.scale.set(width * 1.45, width * 1.45 * 9 / 16, 1)
    },
    dispose: () => texture.dispose(),
  }
}
