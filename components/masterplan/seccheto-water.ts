import {
  DataTexture, LinearFilter, LinearMipmapLinearFilter, MeshStandardMaterial, RepeatWrapping,
} from "three"

// Two independent slope fields. Mipmaps filter the capillary ripples near the horizon.
function waveSlopes() {
  const size = 256
  const pixels = new Uint8Array(size * size * 4)
  let seed = 937
  for (let i = 0; i < pixels.length; i++) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    pixels[i] = seed >>> 24
  }
  const texture = new DataTexture(pixels, size, size)
  texture.wrapS = texture.wrapT = RepeatWrapping
  texture.magFilter = LinearFilter
  texture.minFilter = LinearMipmapLinearFilter
  texture.generateMipmaps = true
  texture.needsUpdate = true
  return texture
}

export function studioSea(phase: { value: number }) {
  const slopes = waveSlopes()
  const material = new MeshStandardMaterial({ roughness: .36, fog: false })
  material.addEventListener("dispose", () => slopes.dispose())
  material.onBeforeCompile = shader => {
    shader.uniforms.seaPhase = phase
    shader.uniforms.seaSlopes = { value: slopes }
    shader.vertexShader = "varying vec3 waterWorld;\n" + shader.vertexShader.replace(
      "#include <begin_vertex>",
      "#include <begin_vertex>\nwaterWorld = (modelMatrix * vec4(position, 1.)).xyz;",
    )
    shader.fragmentShader = `
      varying vec3 waterWorld;
      uniform float seaPhase;
      uniform sampler2D seaSlopes;
    ` + shader.fragmentShader.replace("#include <color_fragment>", `
      #include <color_fragment>
      vec2 p = waterWorld.xz;
      vec2 drift = seaPhase * vec2(.023, .16);
      vec2 swell = texture2D(seaSlopes, (p + drift) * vec2(.00064,.0018)).rg - .5;
      vec2 q = p + swell * .65;
      vec2 ripple = texture2D(seaSlopes, (q + drift) * vec2(.0021,.0085)).ba - .5;
      vec2 crosswind = mat2(.87,.49,-.49,.87) * q;
      vec2 sparkle = texture2D(seaSlopes, (crosswind - drift) * vec2(.006,.021)).rg - .5;
      vec2 slope = .055 * swell + .135 * ripple + .19 * sparkle;
      vec3 nSea = normalize(vec3(-slope.x,1.,-slope.y));
      vec3 eye = normalize(cameraPosition - waterWorld);
      float fresnel = .0204 + .9796 * pow(1. - clamp(dot(eye,nSea),0.,1.),5.);
      float offshore = smoothstep(30.,145.,length(cameraPosition-waterWorld) + 12. * swell.x);
      vec3 water = mix(vec3(.008,.188,.196),vec3(.008,.047,.118),offshore);
      vec3 reflection = mix(vec3(.081,.21,.33),vec3(.23,.36,.48),smoothstep(.88,1.,fresnel));
      diffuseColor.rgb = mix(water,reflection,fresnel * .66);
    `).replace("#include <normal_fragment_maps>", `
      #include <normal_fragment_maps>
      normal = normalize(mat3(viewMatrix) * nSea);
    `)
  }
  return material
}
