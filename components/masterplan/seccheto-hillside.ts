import { Color, Mesh, MeshStandardMaterial, PlaneGeometry } from "three"
import hillside from "@/lib/seccheto-hillside.json"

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
