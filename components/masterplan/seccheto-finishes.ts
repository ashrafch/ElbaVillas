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
    Granito: [stone, .76, .86], Terreno: [stone, 2.85, .45], Giardino: [stone, 1.7, .65],
    Legno: [wood, .65, .56], Rovere: [wood, .65, .65],
    Pietra: [stone, 1.2, .54], Pavimento: [stone, 1.2, .22], Pedate: [stone, .75, .48],
    Travertino: [stone, .8, .38], Pareti: [plaster, .45, .34],
    "Lino écru": [linen, .064, .86], "Tessuto oliva": [linen, .064, .86],
  }
  const breeze = { value: 0 }
  surfaces["Betulla · studio"] = surfaces.Rovere
  surfaces["Lino écru · trama"] = surfaces["Lino écru"]
  surfaces["Lino salvia · trama"] = surfaces["Tessuto oliva"]
  for (const fabric of ["Lino fiammato naturale", "Lino oliva slavato", "Ruggine in lana", "Paralume in lino plissettato", "Stuoia intrecciata"]) {
    surfaces[fabric] = surfaces["Lino écru"]
  }
  surfaces["Noce oliato"] = surfaces.Rovere
  surfaces["Travertino spazzolato"] = surfaces.Travertino
  return {
    breeze,
    apply(material: MeshStandardMaterial, curtain = false) {
      if (material.name === "Lino salvia · trama") material.color.set("#9ba290")
      if (material.name === "Betulla · studio") material.color.set("#ab907b")
      if (material.name === "Stampa su carta naturale") {
        material.onBeforeCompile = shader => {
          shader.fragmentShader = shader.fragmentShader.replace("#include <map_fragment>",
            `#include <map_fragment>
             diffuseColor.rgb = mix(vec3(dot(diffuseColor.rgb, vec3(.2126,.7152,.0722))), diffuseColor.rgb, .54);`)
        }
        return
      }
      if (material.name.startsWith("Lonicera")) {
        material.transparent = false
        material.alphaTest = .35
        material.depthWrite = true
        material.roughness = .9
      }
      if (material.name === "Terreno") material.color.set("#7c8260")
      if (material.name === "Pavimento") material.color.set("#b6aa95")
      if (material.name === "Pietra") material.color.set("#c9bcaa")
      if (material.name === "Coppi" && material.map) {
        material.map.anisotropy = 8
        material.roughness = .88
      }
      if (material.name === "Vetro") {
        material.transparent = true
        material.depthWrite = false
        material.roughness = .16
        material.onBeforeCompile = shader => {
          shader.fragmentShader = shader.fragmentShader.replace("#include <opaque_fragment>", `
            float grazing = pow(1.0 - abs(dot(normal, normalize(vViewPosition))), 5.0);
            vec3 reflected = inverseTransformDirection(reflect(-normalize(vViewPosition), normal), viewMatrix);
            vec3 coastSky = mix(vec3(.075,.105,.065), vec3(.64,.74,.78), smoothstep(-.05,.13,reflected.y));
            coastSky = mix(coastSky, vec3(.25,.42,.57), smoothstep(.13,.82,reflected.y));
            outgoingLight = mix(outgoingLight, coastSky, .31 + .57*grazing);
            diffuseColor.a = .072 + .66*grazing;
            #include <opaque_fragment>
          `)
        }
        return
      }
      const surface = surfaces[material.name]
      if (!surface) return
      const [map, metres, weight] = surface
      material.map = map
      material.onBeforeCompile = shader => {
        shader.uniforms.studioBreeze = breeze
        shader.vertexShader = "varying vec3 studioPoint; uniform float studioBreeze;\n" + shader.vertexShader.replace(
          "#include <begin_vertex>", `#include <begin_vertex>
            studioPoint = (modelMatrix * vec4(position, 1.)).xyz;
            ${curtain ? "transformed.z += .035 * pow(clamp((11.11-studioPoint.y)/2.39,0.,1.),1.5) * sin(studioBreeze + studioPoint.x*7.);" : ""}`)
        shader.fragmentShader = "varying vec3 studioPoint;\n" + shader.fragmentShader.replace("#include <map_fragment>", `
          vec3 surfaceNormal = normalize(cross(dFdx(studioPoint), dFdy(studioPoint)));
          vec3 axis = abs(surfaceNormal);
          vec2 metric = axis.y > max(axis.x, axis.z) ? studioPoint.xz : (axis.x > axis.z ? studioPoint.zy : studioPoint.xy);
          vec3 grain = texture2D(map, metric / ${metres.toFixed(3)}).rgb;
          diffuseColor.rgb *= mix(vec3(1.), grain, ${weight.toFixed(2)});
          ${material.name === "Terreno" ? `
            float coverTone = mix(texture2D(map, metric / 31.).r, texture2D(map, metric / 9.).r, .34);
            diffuseColor.rgb *= mix(vec3(.56,.68,.43),vec3(1.06,1.02,.82),smoothstep(.12,.58,coverTone));
          ` : ""}
          ${material.name === "Pavimento" ? `
            // Match the limestone slabs and lime soffit of the Cycles passage.
            vec2 slabs = metric / vec2(1.20,.58);
            slabs.x += .5 * mod(floor(slabs.y), 2.);
            vec2 edge = .5 - abs(fract(slabs)-.5);
            vec2 joint = smoothstep(vec2(0.), fwidth(slabs)+vec2(.0017,.0034), edge);
            diffuseColor.rgb *= mix(.86, 1., min(joint.x,joint.y));
            if (surfaceNormal.y < -.65) diffuseColor.rgb = vec3(.57,.53,.46);` : ""}
          ${material.name === "Pedate" ? "diffuseColor.rgb *= mix(.70, 1.06, axis.y);" : ""}
        `).replace("#include <normal_fragment_maps>", `
          #include <normal_fragment_maps>
          vec3 dx = dFdx(-vViewPosition), dy = dFdy(-vViewPosition);
          vec3 sx = cross(dy, normal), sy = cross(normal, dx);
          float det = dot(dx,sx);
          float relief = dot(grain,vec3(.2126,.7152,.0722)) * .0018;
          normal = normalize(normal - sign(det)*(dFdx(relief)*sx+dFdy(relief)*sy)/max(abs(det),1e-8));
        `)
      }
      material.customProgramCacheKey = () => `studio-${material.name}-${curtain}`
      material.needsUpdate = true
    },
    dispose() { for (const texture of [wood, stone, plaster, linen]) texture.dispose() },
  }
}
