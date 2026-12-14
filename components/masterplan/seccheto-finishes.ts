import {
  MeshStandardMaterial, RepeatWrapping,
  SRGBColorSpace, TextureLoader, type Texture,
} from "three"

import { studioLight } from "./seccheto-light"

export function studioFinishes(redraw: () => void) {
  const loader = new TextureLoader()
  const load = (name: string) => loader.load(`/seccheto/materiali/${name}.webp`, redraw)
  const light = studioLight(redraw)
  const wood = load("rovere"), stone = load("pietra"), plaster = load("calce"), linen = load("lino")
  const slope = load("pendio"), rock = load("scogli"), slab = load("lastra")
  const textures = [wood, stone, plaster, linen, slope, rock, slab]
  for (const texture of textures) {
    texture.colorSpace = SRGBColorSpace
    texture.wrapS = texture.wrapT = RepeatWrapping
    texture.anisotropy = 4
  }

  // Physical tile width in metres. Apply in world space to retain scale across
  // the batched studio mesh and separately transformed furniture.
  const surfaces: Record<string, [Texture, number, number]> = {
    Granito: [stone, .76, .86], Terreno: [slope, 26, .85], Giardino: [slope, 9, .65],
    Legno: [wood, 1.83, .56], Rovere: [wood, 1.83, .65],
    Pietra: [stone, 1.2, .54], Pavimento: [slab, 2, .26], Pedate: [slab, 2, .29],
    Travertino: [slab, 2, .41], Pareti: [plaster, 1, .33],
    "Lino écru": [linen, .271, .55], "Tessuto oliva": [linen, .271, .55],
  }
  for (const name of ["Rovere", "Travertino", "Lino écru", "Tessuto oliva"]) {
    surfaces["Atelier " + name] = surfaces[name]
  }
  surfaces["Atelier Cotto"] = surfaces["Lino écru"]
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
      if (material.name === "Terreno") material.color.set("#afa884")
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
        Object.assign(shader.uniforms, light.uniforms, { studioBreeze: breeze, coastRock: { value: rock } })
        shader.vertexShader = "varying vec3 studioPoint; uniform float studioBreeze;\n" + shader.vertexShader.replace(
          "#include <begin_vertex>", `#include <begin_vertex>
            studioPoint = (modelMatrix * vec4(position, 1.)).xyz;
            ${curtain ? "transformed.z += .035 * pow(clamp((11.11-studioPoint.y)/2.39,0.,1.),1.5) * sin(studioBreeze + studioPoint.x*7.);" : ""}`)
        shader.fragmentShader = "varying vec3 studioPoint; uniform sampler2D coastRock;\n" + light.probes + "\n" + shader.fragmentShader.replace("#include <lights_fragment_end>",light.light).replace("#include <map_fragment>", `
          vec3 surfaceNormal = normalize(cross(dFdx(studioPoint), dFdy(studioPoint)));
          vec3 axis = abs(surfaceNormal);
          vec2 metric = axis.y > max(axis.x, axis.z) ? studioPoint.xz : (axis.x > axis.z ? studioPoint.zy : studioPoint.xy);
          vec3 grain = texture2D(map, metric / ${metres.toFixed(3)}).rgb;
          grain *= ${map === wood ? "1.45" : map === linen ? "1.60" : map === slope ? "2.4" : map === slab ? "1.65" : map === plaster ? "1.38" : "1."};
          diffuseColor.rgb *= mix(vec3(1.), grain, ${weight.toFixed(2)});
          ${material.name === "Terreno" ? `
            vec2 groundUV = studioPoint.xz;
            vec3 shore = texture2D(coastRock,groundUV/17.).rgb;
            float patchTone = texture2D(map,groundUV/74.).g;
            float outcrop = max(1.-smoothstep(-5.3,-1.7,studioPoint.y),1.-smoothstep(.68,.92,axis.y));
            diffuseColor.rgb = mix(diffuseColor.rgb * mix(vec3(.65,.76,.57),vec3(1.24,1.08,.88),smoothstep(.04,.31,patchTone)), mix(shore,vec3(dot(shore,vec3(.33))),.62)*vec3(1.02,.98,.93),outcrop);
            grain = mix(grain,shore,outcrop);
          ` : ""}
          ${material.name === "Pavimento" ? `
            // Match the limestone slabs and lime soffit of the Cycles passage.
            vec2 slabs = metric / vec2(1.20,.58);
            slabs.x += .5 * mod(floor(slabs.y), 2.);
            vec2 edge = .5 - abs(fract(slabs)-.5);
            vec2 joint = smoothstep(vec2(0.), fwidth(slabs)+vec2(.0017,.0034), edge);
            diffuseColor.rgb *= mix(.86, 1., min(joint.x,joint.y));
            if (surfaceNormal.y < -.65) diffuseColor.rgb = vec3(.57,.53,.46);` : ""}
          ${material.name === "Pedate" ? "diffuseColor.rgb *= mix(.82, 1.12, axis.y);" : ""}
        `).replace("#include <normal_fragment_maps>", `
          #include <normal_fragment_maps>
          vec3 dx = dFdx(-vViewPosition), dy = dFdy(-vViewPosition);
          vec3 sx = cross(dy, normal), sy = cross(normal, dx);
          float det = dot(dx,sx);
          float relief = dot(grain,vec3(.2126,.7152,.0722)) * ${map === plaster ? ".00075" : map === slope ? ".043" : map === linen ? ".00055" : ".0021"};
          normal = normalize(normal - sign(det)*(dFdx(relief)*sx+dFdy(relief)*sy)/max(abs(det),1e-8));
        `)
      }
      material.customProgramCacheKey = () => `studio-${material.name}-${curtain}`
      material.needsUpdate = true
    },
    dispose() { light.dispose(); for (const texture of textures) texture.dispose() },
  }
}
