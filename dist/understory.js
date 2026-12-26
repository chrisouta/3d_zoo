import * as T from './three.module.min.js'
import {
  TAU,
  PI,
  matrix,
  group,
  Build,
  mesh,
  surface,
  lite,
  rng,
  v,
  geometry,
  colorMap,
  instances,
} from './space.js'
import { Nursery } from './garden.js'
const shellG = new T.CylinderGeometry(1, 1, 1, 48, 6, true)
shellG.userData.shared = true
const floorG = new T.CircleGeometry(1, 56)
floorG.userData.shared = true
// Extend the substrate behind the observation lens and close the open camera
// side of a case with planting. These objects never cross the centre of the case.
export function enclosure(root, unit, k) {
  const { w, h, d, habitat, id } = unit,
    inner = group(root)
  const dry = ['sand', 'scrub'].includes(habitat)
  const r = rng((k + 6) * 2137)
  const size = Math.min(w, d * 1.5),
    width = Math.max(w, d)
  const m = new T.MeshBasicMaterial({
    map: colorMap(dry ? 'sandstone' : 'moss_wood.jpg', 7),
    color: dry ? 0x7c573e : 0x373a23,
    side: T.BackSide,
  })
  let wall = mesh(inner, shellG, m, 0, h * 0.61, 0, false, false)
  wall.scale.set(width * 1.93, h * 6.8, width * 1.93)
  let ground = surface(dry ? 'sand_02.jpg' : 'moss_wood.jpg', dry ? 0xa59975 : 0x655338, 0.147, 0.84, 0, 0)
  let deck = mesh(inner, floorG, ground, 0, h * 0.077, 0, false, true)
  deck.rotation.x = -PI / 2
  deck.scale.setScalar(width * 2.02)
  const nursery = new Nursery(inner)
  for (let j = 0; j < 11; j++) {
    let a = ((j + r(-0.47, 0.47)) * TAU) / 11,
      y = Math.cos(a)
    let x = Math.sin(a) * width * 1.32,
      z = Math.cos(a) * width * 1.41
    if (!dry && j % 2 === 1) {
      let f = r(0.74, 1.4)
      nursery.plant(
        j % 4 === 1 ? 'pachira' : 'fern',
        x,
        h * 0.04,
        z,
        f * size,
        r(0.1, 6),
        0x85a56a,
        h * f * 1.23,
        size * f,
        false,
      )
    } else {
      let b = r(0.36, 0.73) * width
      nursery.rock(
        dry ? 'flint' : 'stone',
        x,
        b * 0.24,
        z,
        b,
        b * 0.72,
        b * 0.68,
        r(0, TAU),
        dry ? 0xae9573 : 0x848863,
        0,
        0.17,
        0,
        false,
      )
    }
  }
  const b = new Build(inner)
  const branch = surface('bark_brown_02.jpg', 0xa59070, size * 0.52, 0.861, 0, 0)
  if (!dry)
    for (let j = 0; j < 21; j++) {
      let a = j * 2.39996
      let x = Math.sin(a) * 1.26 * width,
        z = Math.cos(a) * 1.31 * width
      let top = v(1.28 * x, h * r(0.81, 1.46), z + r(-0.31, 0.11) * size)
      b.pole(branch, v(x, h * 0.051, z), top, size * r(0.018, 0.054))
      b.pole(
        branch,
        top.clone().lerp(v(x, 0, z), 0.42),
        v(x + r(-0.27, 0.28) * w, h * r(0.45, 1.06), z + r(-0.12, 0.15) * d),
        size * 0.013,
      )
    }
  b.finish(false, true)
  inner.visible = false
  inner.userData.scenery = true
  return nursery.finish()
}
// The venation is laid out from the midrib. Irregular air spaces and veins
// on the undersurface make the leaf readable down to a few millimetres.
export function epidermis(mat, salt, gloss) {
  mat.customProgramCacheKey = () => 'vein'
  mat.onBeforeCompile = (s) => {
    s.uniforms.leafVariety = { value: salt }
    s.fragmentShader =
      `
    uniform float leafVariety;
    float chlorophyll(vec2 p){
     vec3 a=fract(p.xyx*vec3(.1031,.103,.0973));a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);
    }
    float cells(vec2 p){
     vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
     return mix(mix(chlorophyll(i),chlorophyll(i+vec2(1,0)),f.x),mix(chlorophyll(i+vec2(0,1)),chlorophyll(i+vec2(1)),f.x),f.y);
    }
  ` +
      s.fragmentShader.replace(
        '#include <normal_fragment_maps>',
        `
   #include <normal_fragment_maps>
   vec2 st=vMapUv*vec2(1.,.612)+leafVariety;
   float under=cells(st*8.)*.63+cells(st*22.)*.37;
   float field=cells(st*81.+under*1.57)*.73+cells(st*182.)*.27;
   float tissue=cells(st*527.);
   float edges=smoothstep(.61,.84,field*.83+tissue*.17);
   vec3 tone=diffuseColor.rgb*(.53+under*.55+field*.38+tissue*.29);
   vec3 age=vec3(.213,.096,.023)*(.64+.452*tissue);
   float stain=smoothstep(.723,.841,under*.63+field*.32+tissue*.05);
   diffuseColor.rgb=mix(tone,age,stain);
   roughnessFactor=clamp(.61+field*.26-.28*under-.16*edges,.24,.88);
   vec2 relief=vec2(dFdx(tissue*.107+field*.4+edges*.36),dFdy(tissue*.107+field*.4+edges*.36));
   normal=normalize(normal-vec3(relief*.54,0.));
  `,
      )
  }
  return mat
}
