import * as T from './three.module.min.js'
import { ease } from './landtiming.js'
import { at } from './landforms.js'

const bell = (x, c, w) => Math.exp(-((x - c) * (x - c)) / (w * w))

// Proportion changes stay inside the calibrated envelope. The head and
// shoulder blends stop before reaching the foot anchors of the pose rig.
export const contours = {
  cockatoo(p) {
    // Fold the blunt crest stubs inside the feather bed.
    const fade = ease(0.766, 0.834, p.y)
    p.z += (0.22 - p.z) * fade * 0.71
    p.y = p.y * (1 - fade) + fade * (0.764 + 0.014 * p.y)
  },
  panda(p) {
    const { x, y, z } = p
    const head = ease(0.115, 0.311, z) * ease(0.186, 0.387, y)
    const cheek = bell(z, 0.374, 0.106),
      neck = bell(z, 0.184, 0.152)
    p.x *= 1 + head * (0.324 * cheek + 0.11) + 0.077 * neck * ease(0.24, 0.45, y)
    p.y += head * (0.039 + 0.114 * ease(0.388, 0.675, y) + 0.048 * cheek * ease(0.401, 0.568, y))
    p.y += 0.051 * neck * ease(0.443, 0.718, y) - 0.036 * cheek * bell(y, 0.321, 0.094)
    p.z += 0.032 * head * bell(z, 0.398, 0.066) * ease(0.411, 0.552, y)
    // Rounded paw pads and the lobe above the heel replace pointed toes.
    const pad = ease(0.169, 0.028, y)
    p.z += pad * (0.018 + 0.018 * bell(y, 0.042, 0.044))
    p.x += 0.014 * Math.sign(x) * pad
  },
  sheep(p) {
    const { x, y, z } = p
    const fleece = ease(0.241, 0.416, y) * ease(0.398, 0.274, z)
    const ripple = Math.cos(41 * z + 5 * y) * Math.sin(39 * y + 5 * x) + Math.sin(53 * z + 29 * x) * 0.5
    p.x *= 1 + fleece * (0.044 + 0.022 * ripple)
    p.y += fleece * (0.013 * ripple - 0.031) * ease(0.721, 0.417, y)
    p.z -= fleece * ease(-0.338, -0.447, z) * 0.007 * ripple
  },
  rabbit(p) {
    const { y, z } = p
    const cheek = bell(z, 0.403, 0.108) * bell(y, 0.471, 0.108)
    p.x *= 1 + 0.176 * cheek
    p.y -= 0.028 * cheek * ease(0.516, 0.356, y)
    p.z += 0.011 * cheek * ease(0.494, 0.312, z)
  },
  donkey(p) {
    const { x, y, z } = p
    p.x *= 1 + 0.116 * bell(z, 0.419, 0.068) * bell(y, 0.709, 0.09)
    p.y += 0.013 * ease(0.109, 0.041, Math.abs(x)) * bell(z, 0.189, 0.089) * ease(0.784, 0.841, y)
  },
  yak(p) {
    const { x, y, z } = p
    p.x *= 1 + 0.085 * bell(z, 0.175, 0.162) * ease(0.81, 0.344, y)
    p.y += 0.039 * bell(z, 0.017, 0.19) * ease(0.321, 0.163, y)
    p.z += 0.022 * bell(z, 0.297, 0.119) * bell(y, 0.559, 0.161)
  },
}
export function sculpt(s, g, rig, m) {
  const fn = contours[rig.name]
  if (!fn) return g
  const { P, size } = s
  const local = m.matrixWorld.clone().invert().multiply(rig.body.matrixWorld)
  const geo = g.clone()
  const v = at(),
    pos = new Float32Array(P.length)
  for (let i = 0; i < P.length; i += 3) {
    v.fromArray(P, i).divide(size)
    fn(v)
    v.multiply(size).toArray(P, i)
    v.multiplyScalar(rig.d).applyMatrix4(local).toArray(pos, i)
  }
  geo.setAttribute('position', new T.BufferAttribute(pos, 3))
  geo.deleteAttribute('normal')
  geo.computeVertexNormals()
  geo.computeBoundingBox()
  geo.computeBoundingSphere()
  geo.userData.shared = true
  g.addEventListener('dispose', () => geo.dispose())
  return geo
}

// The squirrel scan has exposed UV-island padding across its eyes, cheek
// and curled tail. Build a continuous coat from the anatomical landmarks.
// Warm flanks meet a white bib. The reddish underfur becomes silver at
// the edge of the tail. The branch remains a separate bark region.
export function graySquirrel(s, source) {
  const { P, size } = s
  const tint = new Float32Array(P.length)
  const base = new T.Color(),
    light = new T.Color(0xe4ddca)
  const eye1 = at(0.211, 0.504, 0.188).multiply(size)
  const eye2 = at(0.278, 0.552, 0.119).multiply(size)
  const v = at()
  for (let i = 0; i < P.length; i += 3) {
    v.fromArray(P, i)
    const x = v.x / size.x,
      y = v.y / size.y,
      z = v.z
    const scatter = 0.5 + 0.5 * Math.sin(156 * x + 237 * y - 169 * z + Math.sin(127 * z) * 11)
    const mottled = 0.61 + 0.83 * scatter
    const tail = ease(0.463, 0.666, y) * ease(-0.078, -0.219, z)
    const chest = ease(0.462, 0.314, y) * ease(-0.177, 0.081, z)
    const brow = Math.min(v.distanceTo(eye1), v.distanceTo(eye2))
    const face = ease(0.032, 0.118, z) * ease(0.31, 0.44, y)
    const bark = ease(0.328, 0.222, y)
    base
      .setHex(0x887568)
      .lerp(new T.Color(0x917455), face)
      .lerp(light, 0.87 * chest)
      .lerp(new T.Color(0x60554c), tail)
      .lerp(light, tail * 0.44 * scatter)
      .lerp(light, 0.81 * bell(brow, 0.011, 0.0039))
      .lerp(new T.Color(0x44332e), ease(0.012, 0.006, brow))
      .lerp(new T.Color(0x745139), bark)
      .multiplyScalar(mottled)
    base.toArray(tint, i)
  }
  s.color = new T.BufferAttribute(tint, 3)
  source.setAttribute('color', s.color)
}
