import { Color, Mesh, MeshStandardMaterial, PlaneGeometry } from "three"
import hillside from "@/lib/seccheto-hillside.json"

export function hillsideHeight(x: number, z: number) {
  const column = (x + 280) / 4
  const row = (z + 136) / 4
  const i = Math.floor(column)
  const j = Math.floor(row)
  const fx = column - i
  const fz = row - j
  const near = (74 - j) * 141 + i
  const far = near - 141
  return ((hillside.heights[near] * (1 - fx) + hillside.heights[near + 1] * fx) * (1 - fz)
    + (hillside.heights[far] * (1 - fx) + hillside.heights[far + 1] * fx) * fz) / 10
}

// Four-metre grid from the Blender presentation scene, fitted below the FBX parcel.
export function studioHillside() {
  const geometry = new PlaneGeometry(560, 296, 140, 74)
  geometry.rotateX(-Math.PI / 2)
  const position = geometry.attributes.position
  for (let i=0; i<position.count; i++) {
    const row = Math.floor(i / 141)
    position.setY(i, hillside.heights[(74-row)*141+i%141] / 10)
    position.setZ(i, position.getZ(i)+12)
  }
  geometry.computeVertexNormals()
  const material = new MeshStandardMaterial({color:new Color("#88866a"),roughness:1})
  material.name = "Terreno"
  const mesh = new Mesh(geometry,material)
  mesh.receiveShadow = true
  return mesh
}
