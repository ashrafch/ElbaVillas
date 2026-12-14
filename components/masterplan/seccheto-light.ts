import { LinearFilter, TextureLoader } from "three"

// Each depth slice has a half-texel guard. Bilinear filtering in XY and a
// manual lerp in Z keep the light fixed to the studio model at every pose.
const probes = `
uniform sampler2D studioLight;
uniform sampler2D floorLight;
uniform float floorReady;
float floorAt(vec3 p) {
  bool d = p.x < 0.;
  bool upstairs = p.y > 7.6;
  vec3 start = upstairs ? (d ? vec3(-16.,8.66,26.) : vec3(19.,8.15,27.))
                         : (d ? vec3(-17.,5.45,27.) : vec3(18.,4.95,27.));
  vec2 q = (p.xz-start.xz)/6.;
  vec2 edge = min(q,1.-q);
  float mask = smoothstep(0.,.04,min(edge.x,edge.y))*(1.-smoothstep(.115,.17,abs(p.y-start.y)));
  vec2 tile = vec2(d ? 0. : 1.,upstairs ? 1. : 0.);
  return mix(1.,texture2D(floorLight,(tile+q)*.5).r,mask*floorReady);
}
uniform float bakedWeight;
vec3 sliceAt(vec2 xy, float z, float layer) {
  vec2 block = vec2(mod(z,8.), floor(z/8.)+10.*layer);
  return texture2D(studioLight,(block*vec2(64.,48.)+xy+.5)/vec2(512.,1440.)).rgb;
}
vec4 volumeAt(vec3 p, float layer) {
  vec3 limit = vec3(63.,47.,79.);
  vec3 q = clamp(p,vec3(0.),limit);
  vec3 bound = min(p,limit-p);
  float mask = smoothstep(0.,3.,min(min(bound.x,bound.y),bound.z));
  vec3 light = mix(sliceAt(q.xy,floor(q.z),layer),sliceAt(q.xy,ceil(q.z),layer),fract(q.z));
  return vec4(light,mask);
}
vec3 skyAt(vec3 p, vec3 n) {
  vec4 a = volumeAt((p+.45*n-vec3(-39.,-7.,-19.))/1.25,0.);
  vec3 origin = p.x < 0. ? vec3(-20.,4.,23.) : vec3(14.,4.,22.);
  vec4 b = volumeAt((p+.145*n-origin)*5.,p.x < 0. ? 1. : 2.);
  return mix(mix(vec3(.57,1.,1.),a.rgb,a.w),b.rgb,b.w);
}`

export function studioLight(redraw: () => void) {
  const weight = { value: 0 }
  const map = new TextureLoader().load("/seccheto/materiali/luce.webp", () => {
    weight.value = 1
    redraw()
  })
  const floorReady = { value: 0 }
  const contacts = new TextureLoader().load("/seccheto/materiali/appoggio.webp", () => {
    floorReady.value = 1
    redraw()
  })
  contacts.flipY = false
  map.flipY = false
  map.generateMipmaps = false
  map.minFilter = map.magFilter = LinearFilter
  return {
    probes,
    uniforms: { floorReady, floorLight: { value: contacts }, studioLight: { value: map }, bakedWeight: weight },
    light: `#include <lights_fragment_end>
      vec3 reach = skyAt(studioPoint, surfaceNormal);
      float openSky = smoothstep(0.,.55,reach.r);
      float contact = smoothstep(.34,.95,reach.g);
      float bounce = smoothstep(.08,.72,reach.b);
      vec3 tint = mix(vec3(1.09,.98,.85),vec3(.98,1.,1.04),openSky);
      vec3 ambient = tint * (.64+.33*bounce+.16*openSky) * (.66+.34*contact);
      float support = mix(1.,mix(.16,1.,floorAt(studioPoint)),smoothstep(.75,.95,surfaceNormal.y));
      reflectedLight.indirectDiffuse *= support * mix(vec3(1.),ambient,bakedWeight);
      reflectedLight.directDiffuse *= support * mix(1.,.69+.31*contact,bakedWeight);
    `,
    dispose() { map.dispose(); contacts.dispose() },
  }
}
