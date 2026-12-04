import {
  Group, InstancedMesh, MeshBasicMaterial, Object3D, PlaneGeometry, SRGBColorSpace, TextureLoader,
  type Vector3,
} from "three"
import survey from "@/lib/seccheto-trees.json"

export function studioTrees(redraw: () => void) {
  const group = new Group()
  const atlas = new TextureLoader().load("/seccheto/materiali/chiome.webp", redraw)
  atlas.colorSpace = SRGBColorSpace
  const dummy = new Object3D()
  const batches = Array.from({ length: 4 }, (_, type) => {
    const rows = survey.filter(([id]) => id === type)
    const geometry = new PlaneGeometry(1, 1).translate(0, .5, 0)
    const uv = geometry.attributes.uv
    for (let i = 0; i < uv.count; i++) uv.setX(i, (type + uv.getX(i)) / 4)
    const material = new MeshBasicMaterial({ map: atlas, alphaTest: .39, toneMapped: false })
    const mesh = new InstancedMesh(geometry, material, rows.length)
    mesh.castShadow = true
    mesh.frustumCulled = false
    group.add(mesh)
    return { mesh, rows }
  })
  return {
    group,
    orient(eye: Vector3, progress: number) {
      for (const { mesh, rows } of batches) {
        rows.forEach(([, x, y, z, size], i) => {
          dummy.position.set(x, y, z)
          dummy.rotation.y = Math.atan2(eye.x - x, eye.z - z)
          dummy.rotation.z = .006 * Math.sin(progress * 3 + x * .37 + z * .61)
          dummy.scale.setScalar(size)
          dummy.updateMatrix()
          mesh.setMatrixAt(i, dummy.matrix)
        })
        mesh.instanceMatrix.needsUpdate = true
      }
    },
    dispose() { atlas.dispose(); for (const { mesh } of batches) mesh.dispose() },
  }
}
