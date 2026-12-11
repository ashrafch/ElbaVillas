import {
  Color, Group, InstancedMesh, MeshBasicMaterial, Object3D, PlaneGeometry, SRGBColorSpace, TextureLoader,
  type Vector3,
} from "three"
import hillside from "@/lib/seccheto-hillside.json"
import survey from "@/lib/seccheto-trees.json"
import { hillsideHeight } from "./seccheto-hillside"

const hillsidePlanting = hillside.trees.concat(hillside.trees.flatMap(([type, x, , z, size], i) => {
  if (x < -98 || x > 105 || z < -68 || z > 7 || i % 2 !== 0) return []
  return [-1, 1].map(side => {
    const nextX = x + side * (2.6 + i % 5)
    const nextZ = z - 1.5 - (i % 7)
    return [type, nextX, hillsideHeight(nextX, nextZ), nextZ, size * (.66 + (i % 4) * .11)]
  })
}))

export function studioTrees(redraw: () => void) {
  const group = new Group()
  const atlas = new TextureLoader().load("/seccheto/materiali/chiome.webp", redraw)
  atlas.colorSpace = SRGBColorSpace
  const dummy = new Object3D()
  const tones = ["#d9d4b8", "#c5c6a9", "#e7dec1", "#cbd1b8"].map(value => new Color(value))
  const batches = [survey, hillsidePlanting].flatMap((planting, groupIndex) => Array.from({ length: 4 }, (_, type) => {
    const rows = planting.filter(([id]) => id === type)
    const geometry = new PlaneGeometry(1, 1).translate(0, .5, 0)
    const uv = geometry.attributes.uv
    for (let i = 0; i < uv.count; i++) uv.setX(i, (type + uv.getX(i)) / 4)
    const material = new MeshBasicMaterial({ map: atlas, alphaTest: .36, toneMapped: false })
    const mesh = new InstancedMesh(geometry, material, rows.length)
    mesh.castShadow = groupIndex === 0
    rows.forEach(([, x, , z], i) => mesh.setColorAt(i, tones[Math.abs(Math.round(x * 13 + z * 7)) % tones.length]))
    mesh.frustumCulled = false
    group.add(mesh)
    return { mesh, rows, sheltered: groupIndex > 0 }
  }))
  return {
    group,
    orient(eye: Vector3, progress: number) {
      for (const { mesh, rows, sheltered } of batches) {
        rows.forEach(([, x, y, z, size], i) => {
          dummy.position.set(x, y, z)
          dummy.rotation.y = Math.atan2(eye.x - x, eye.z - z)
          dummy.rotation.z = (sheltered ? .007 : .022) * Math.sin(progress * 4 + x * .37 + z * .61)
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
