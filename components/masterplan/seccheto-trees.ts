import {
  Color, Group, InstancedMesh, Mesh, MeshBasicMaterial, Object3D, PlaneGeometry, SRGBColorSpace, TextureLoader,
} from "three"
import hillside from "@/lib/seccheto-hillside.json"
import survey from "@/lib/seccheto-trees.json"
import { hillsideHeight } from "./seccheto-hillside"

const hillsidePlanting = hillside.trees.map(([t,x,,z,size]) => [t,x,hillsideHeight(x,z),z,size]).concat(hillside.trees.flatMap(([type, x, , z, size], i) => {
  if (x < -98 || x > 105 || z < -68 || z > 7 || i % 2 !== 0) return []
  return [-1, 1].map(side => {
    const nextX = x + side * (2.6 + i % 5)
    const nextZ = z - 1.5 - (i % 7)
    return [type, nextX, hillsideHeight(nextX, nextZ), nextZ, size * (.66 + (i % 4) * .11)]
  })
}))

// Low scrub breaks up the bare band outside the parcel. Each group uses a
// fixed phase so that the same scroll position always has the same silhouette.
for (let i=0; i<128; i++) {
  const angle = i*2.39996
  const spread = 1 + .68*(.5+.5*Math.sin(i*9.17))
  const cx = 2+Math.cos(angle)*49*spread, cz = 30+Math.sin(angle)*32*spread
  for (let j=0; j<6; j++) {
    const x = cx + Math.sin(j*2.4+i)*j*.76, z = cz + Math.cos(j*2.4+i)*j*.68
    if (x > -33 && x < 37 && z>8 && z<55) continue
    const h = hillsideHeight(x,z)
    if (h > -5) hillsidePlanting.push([j%4,x,h-.14,z,2.1+1.35*Math.cos(j*5.7+i)])
  }
}

export function studioTrees(redraw: () => void) {
  const group = new Group()
  const atlas = new TextureLoader().load("/seccheto/materiali/chiome.webp", redraw)
  atlas.colorSpace = SRGBColorSpace
  const dummy = new Object3D()
  const tones = ["#d9d4b8", "#c5c6a9", "#e7dec1", "#cbd1b8"].map(value => new Color(value))
  const phase = { value: 0 }
  const batches = [survey, hillsidePlanting].flatMap((planting, groupIndex) => Array.from({ length: 4 }, (_, type) => {
    const rows = planting.filter(([id]) => id === type)
    const geometry = new PlaneGeometry(1, 1).translate(0, .5, 0)
    const uv = geometry.attributes.uv
    for (let i = 0; i < uv.count; i++) uv.setX(i, (type + uv.getX(i)) / 4)
    const material = new MeshBasicMaterial({ map: atlas, alphaTest: .36, toneMapped: false })
    // Each distant stem is uploaded once. Face it towards the moving lens
    // on the GPU, without rebuilding thousands of matrices on every scroll.
    material.onBeforeCompile = shader => {
      shader.uniforms.wind = phase
      shader.vertexShader = "uniform float wind;\n" + shader.vertexShader.replace(
        "#include <begin_vertex>", `#include <begin_vertex>
          vec2 root = instanceMatrix[3].xz;
          vec2 look = normalize(cameraPosition.xz - root + vec2(.0001));
          float lean = .008 * position.y * sin(wind + dot(root,vec2(.37,.61)));
          transformed.xz = vec2(look.y,-look.x) * (position.x + lean);
        `)
    }
    const mesh = new InstancedMesh(geometry, material, rows.length)
    mesh.castShadow = groupIndex === 0
    rows.forEach(([, x, , z], i) => mesh.setColorAt(i, tones[Math.abs(Math.round(x * 13 + z * 7)) % tones.length]))
    rows.forEach(([, x, y, z, size], i) => {
      dummy.position.set(x, y, z)
      dummy.scale.setScalar(size)
      dummy.updateMatrix()
      mesh.setMatrixAt(i, dummy.matrix)
    })
    mesh.frustumCulled = false
    group.add(mesh)
    return { mesh, rows, sheltered: groupIndex > 0 }
  }))
  const foliage: InstancedMesh[] = []
  return {
    group,
    install(models: Group) {
      // Retain billboards on distant slopes. Replace the 43 surveyed plants
      // with the four full-volume Blender prototypes at the same coordinates.
      for (const { mesh, rows, sheltered } of batches) {
        if (sheltered || !rows.length) continue
        const plant = models.getObjectByName("Flora" + rows[0][0])
        if (!plant) continue
        plant.traverse(part => {
          if (!(part instanceof Mesh)) return
          if (!part.material.name.endsWith("-0")) {
            const uv = part.geometry.getAttribute("uv")
            // Reuse the studio leaf atlas on folded 3D sprays, excluding trunks.
            for (let i=0; i<uv.count; i++) {
              uv.setXY(i, (1.18 + .63*uv.getX(i))/4, .295 + .64*uv.getY(i))
            }
            part.material.map = atlas
            part.material.color.set(part.material.name.endsWith("-2") ? "#fff6db" : "#c2cfb7")
            part.material.alphaTest = .32
            part.material.alphaToCoverage = true
            part.material.emissiveMap = atlas
            part.material.emissive.set("#e0e9ca")
            part.material.emissiveIntensity = .84
            // A diffuse sky component prevents the shadowed undersides from
            // collapsing to black against the backlit coast.
            part.material.onBeforeCompile = (shader: { fragmentShader: string }) => {
              shader.fragmentShader = shader.fragmentShader.replace("#include <opaque_fragment>", `
                float leafLight = dot(diffuseColor.rgb,vec3(.2126,.7152,.0722));
                outgoingLight += vec3(.024,.035,.012) * (.8 + 4.*leafLight);
                #include <opaque_fragment>
              `)
            }
          }
          const grove = new InstancedMesh(part.geometry, part.material, rows.length)
          grove.castShadow = true
          grove.receiveShadow = true
          rows.forEach(([, x, y, z, size], i) => {
            dummy.position.set(x, y, z)
            dummy.rotation.set(0, x * 8 + z, 0)
            const passage = x === 19.9 || x === -17.24 || x === -13.67
            const width = (passage ? .39 : .69 + .08 * Math.sin(x * 13 + z)) * size
            dummy.scale.set(width, passage ? size*.81 : size*.94, width)
            dummy.updateMatrix()
            grove.setMatrixAt(i, dummy.matrix)
            grove.setColorAt(i, tones[i % tones.length])
          })
          group.add(grove)
          foliage.push(grove)
        })
        mesh.visible = false
      }
    },
    orient(progress: number) { phase.value = progress * 4 },
    dispose() { atlas.dispose(); for (const tree of foliage) tree.dispose(); for (const { mesh } of batches) mesh.dispose() },
  }
}
