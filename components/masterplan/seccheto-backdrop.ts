import { Mesh, MeshBasicMaterial, PerspectiveCamera, PlaneGeometry, SRGBColorSpace, TextureLoader, Vector3 } from "three"
import { coastPose, sampleRoute } from "./seccheto-route"

// Register the coast plate to the last loggia camera. At the dissolve it has the
// very same centre and "cover" crop as the video element, including in portrait.
export function coastalBackdrop(redraw: () => void) {
  const texture = new TextureLoader().load("/seccheto/costa-poster.webp", redraw)
  texture.colorSpace = SRGBColorSpace
  const mesh = new Mesh(new PlaneGeometry(1, 1), new MeshBasicMaterial({
    map: texture, toneMapped: false, fog: false, transparent: true, depthWrite: false,
  }))
  mesh.renderOrder = -1
  const camera = new PerspectiveCamera()
  const target = new Vector3()
  const lens = sampleRoute.D(coastPose, camera.position, target)
  camera.lookAt(target)
  const distance = 62
  const direction = camera.getWorldDirection(new Vector3())
  mesh.position.copy(camera.position).addScaledVector(direction, distance)
  mesh.quaternion.copy(camera.quaternion)
  mesh.visible = false
  return {
    mesh,
    fit(aspect: number, filmHeight: number) {
      const height = distance * filmHeight / lens
      const width = Math.max(height * aspect, height * 16 / 9)
      mesh.scale.set(width * 1.45, width * 1.45 * 9 / 16, 1)
    },
    dispose: () => texture.dispose(),
  }
}
