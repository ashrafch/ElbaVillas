import {
  DataTexture, LinearFilter, LinearMipmapLinearFilter, MeshStandardMaterial, RepeatWrapping,
  SRGBColorSpace, TextureLoader, type Texture,
} from "three"

function linenTile() {
  const size = 64
  const pixels = new Uint8Array(size * size * 4)
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const warp = Math.floor(x / 4) + Math.floor(y / 4)
    const thread = ((warp % 2 ? x : y) % 4) / 4
    const light = 223 + 22 * Math.sin(thread * Math.PI)
    pixels.set([light, light, light, 255], (y * size + x) * 4)
  }
  const texture = new DataTexture(pixels, size, size)
  texture.magFilter = LinearFilter
  texture.minFilter = LinearMipmapLinearFilter
  texture.generateMipmaps = true
  texture.needsUpdate = true
  return texture
}

export function studioFinishes(redraw: () => void) {
  const loader = new TextureLoader()
  const load = (name: string) => loader.load(`/seccheto/materiali/${name}.webp`, redraw)
  const wood = load("betulla"), stone = load("pietra"), plaster = load("intonaco"), linen = linenTile()
  for (const texture of [wood, stone, plaster, linen]) {
    texture.colorSpace = SRGBColorSpace
    texture.wrapS = texture.wrapT = RepeatWrapping
    texture.anisotropy = 4
  }

  // Physical tile width in metres. Apply in world space to retain scale across
  // the batched studio mesh and separately transformed furniture.
  const surfaces: Record<string, [Texture, number, number]> = {
    Legno: [wood, .65, .56], Rovere: [wood, .65, .65],
    Pietra: [stone, 1.2, .54], Pavimento: [stone, 1.2, .32], Pedate: [stone, .75, .48],
    Travertino: [stone, .8, .38], Pareti: [plaster, .45, .34],
    "Lino écru": [linen, .064, .86], "Tessuto oliva": [linen, .064, .86],
  }
  return {
    apply(material: MeshStandardMaterial) {
      const surface = surfaces[material.name]
      if (!surface) return
      const [map, metres, weight] = surface
      material.map = map
      material.onBeforeCompile = shader => {
        shader.vertexShader = "varying vec3 studioPoint;\n" + shader.vertexShader.replace(
          "#include <begin_vertex>", "#include <begin_vertex>\nstudioPoint = (modelMatrix * vec4(position, 1.)).xyz;")
        shader.fragmentShader = "varying vec3 studioPoint;\n" + shader.fragmentShader.replace("#include <map_fragment>", `
          vec3 axis = abs(normalize(cross(dFdx(studioPoint), dFdy(studioPoint))));
          vec2 metric = axis.y > max(axis.x, axis.z) ? studioPoint.xz : (axis.x > axis.z ? studioPoint.zy : studioPoint.xy);
          diffuseColor.rgb *= mix(vec3(1.), texture2D(map, metric / ${metres.toFixed(3)}).rgb, ${weight.toFixed(2)});
          ${material.name === "Pedate" ? "diffuseColor.rgb *= mix(.70, 1.06, axis.y);" : ""}
        `)
      }
      material.customProgramCacheKey = () => `studio-${material.name}`
      material.needsUpdate = true
    },
    dispose() { for (const texture of [wood, stone, plaster, linen]) texture.dispose() },
  }
}
