import * as T from './three.module.min.js'
import { additionalRelief } from './fanrays.js'

// Survey the model in its rest pose using its measured spans. For each eye
// the first pair is the position on the right profile (nose and height),
// the third number is the radius as a fraction of length. On flattened
// animals the second coordinate measures distance from the midline instead.
const eyes = {
  reefshark: [0.421, 0.441, 0.0059, 0xa69865, 0.55, { other: [0.408, 0.383] }],
  seahorse: [0.164, 0.877, 0.052, 0xe29d3d, 0.58],
  tang: [0.349, 0.616, 0.022, 0x423e57, 0.75],
  clown: [0.398, 0.637, 0.018, 0xa33112, 0.62],
  turtle: [0.439, 0.827, 0.015, 0x524535, 0.71],
  butterflyfish: [0.329, 0.536, 0.0286, 0x7d5428, 0.76],
  lunulata: [
    0.349,
    0.597,
    0.0184,
    0xc9794b,
    0.72,
    { other: [0.343, 0.581], lift: [0.087, -0.16], tilt: 0.44 },
  ],
  flatback: [0.439, 0.787, 0.0119, 0x4d402b, 0.65, { other: [0.456, 0.749] }],
  manta: [0.414, 0.086, 0.009, 0x584b3d, 0.7, { top: true }],
  limulus: [-0.256, 0.149, 0.017, 0x605036, 0.82, { top: true, ratio: 0.55 }],
  leatherback: [0.427, 0.664, 0.02, 0x262735, 0.72],
  blacktip: [0.427, 0.373, 0.0064, 0xb7ac84, 0.55],
  dugong: [0.392, 0.69, 0.0062, 0x6a4832, 0.75, { ratio: 0.81 }],
  kemp: [0.419, 0.37, 0.012, 0x614536, 0.71, { other: [0.439, 0.362] }],
  moray: [0.469, 0.638, 0.0053, 0xe1b969, 0.51],
  bigsquid: [0.125, 0.603, 0.022, 0xe0b669, 0.79, { other: [0.125, 0.607] }],
  grouper: [0.341, 0.747, 0.0179, 0xc06c3a, 0.67, { lift: [0.367, -0.041], tilt: 0.44 }],
  saddle: [0.279, 0.742, 0.0256, 0xe6a43d, 0.64, { other: [0.281, 0.732] }],
  greatwhite: [0.402, 0.418, 0.0065, 0x27323a, 0.81],
  dolphin: [0.354, 0.287, 0.0067, 0x4b4235, 0.75, { ratio: 0.85 }],
  whaleshark: [0.439, 0.456, 0.0039, 0x766047, 0.78],
  orca: [0.43, 0.425, 0.0053, 0x8c6433, 0.68, { ratio: 0.74, lift: [0.047, 0.047] }],
  bluewhale: [0.265, 0.748, 0.0059, 0x695945, 0.72, { ratio: 0.76 }],
  rightwhale: [0.263, 0.546, 0.0052, 0x564744, 0.69, { ratio: 0.81 }],
  narwhal: [0.162, 0.461, 0.00385, 0x674937, 0.72],
  greathead: [0.455, 0.206, 0.0066, 0x756049, 0.74],
  porpoise: [0.389, 0.388, 0.0057, 0x674635, 0.81, { ratio: 0.79 }],
  mako: [0.425, 0.483, 0.008, 0x222c36, 0.81],
  kingcrab: [0.075, 0.035, 0.01, 0x692d17, 0.74, { top: true, ratio: 0.981 }],
  tigershark: [0.444, 0.511, 0.0077, 0x857550, 0.72],
  humpback: [0.267, 0.659, 0.0063, 0xa78660, 0.69, { ratio: 0.78 }],
  skipjack: [0.395, 0.502, 0.0206, 0xadada0, 0.68, { other: [0.398, 0.506], lift: [0.217, 0.008] }],
  remora: [0.402, 0.639, 0.0103, 0x9d8257, 0.64],
  bluefin: [0.389, 0.496, 0.0192, 0xaca78a, 0.74],
  gar: [0.307, 0.495, 0.0094, 0x8c8458, 0.61],
  pumpkinseed: [0.388, 0.461, 0.026, 0x7a411f, 0.69],
  striper: [0.366, 0.449, 0.0184, 0xb89c55, 0.67],
  painted: [0.46, 0.805, 0.0094, 0xc4b95d, 0.57, { ratio: 0.89 }],
  bass: [0.376, 0.556, 0.018, 0xa28449, 0.69],
  bluegill: [0.39, 0.39, 0.0243, 0xa56c48, 0.63],
  eel: [0.456, 0.6, 0.0054, 0x83774a, 0.64],
  neon: [0.409, 0.514, 0.0331, 0x93d9e8, 0.76],
  sturgeon: [0.342, 0.37, 0.009, 0xab9d82, 0.66],
  koi: [0.444, 0.546, 0.0104, 0xa8a99e, 0.72],
  piranha: [0.412, 0.573, 0.015, 0xdc793c, 0.59],
  amurcat: [0.426, 0.658, 0.007, 0xb1a77a, 0.54, { other: [0.437, 0.632] }],
  masu: [0.426, 0.441, 0.0144, 0xb0985a, 0.72],
  ayu: [0.426, 0.51, 0.0131, 0xccae51, 0.68, { other: [0.424, 0.494] }],
  goldfish: [0.443, 0.506, 0.0107, 0xe5a344, 0.64, { other: [0.441, 0.506] }],
  palechub: [0.423, 0.503, 0.0165, 0xeb993d, 0.67, { other: [0.414, 0.514] }],
  loach: [0.409, 0.578, 0.007, 0xca8b45, 0.64, { other: [0.411, 0.568], lift: [0.112, 0.021] }],
  swordtail: [0.429, 0.553, 0.0171, 0xd3984f, 0.68, { other: [0.432, 0.548] }],
  rosefish: [0.428, 0.492, 0.0256, 0xf1783d, 0.63, { other: [0.429, 0.49] }],
  crayfish: [0.319, 0.061, 0.012, 0x481e19, 0.76, { top: true }],
  knifejaw: [0.397, 0.498, 0.0176, 0x6c8281, 0.68],
  jplobster: [0.39, 0.071, 0.0113, 0x622827, 0.66, { top: true }],
  eagleray: [0.443, 0.832, 0.0078, 0xb69961, 0.7],
  balloon: [0.335, 0.592, 0.0184, 0x7169a8, 0.65, { other: [0.329, 0.589] }],
  cuttle: [0.154, 0.745, 0.021, 0xbbba98, 0.48, { pupil: 2 }],
  goblin: [0.377, 0.484, 0.0073, 0x633f3a, 0.78],
  basking: [0.415, 0.43, 0.0058, 0x8d754f, 0.71],
  saury: [0.408, 0.6, 0.0156, 0xd9d3be, 0.7],
  stingray: [0.391, 0.075, 0.0094, 0xad884c, 0.58, { top: true, pupil: 3, lift: [-0.049, -0.049] }],
  octopus: [-0.209, 0.532, 0.021, 0xf2bc72, 0.55, { other: [-0.216, 0.537], pupil: 1 }],
  dory: [0.243, 0.684, 0.0223, 0xb98748, 0.66],
  monkfish: [0.3, 0.81, 0.0081, 0xba9f58, 0.69, { other: [0.296, 0.799], tilt: 0.84, lift: [0.085, 0.06] }],
}

// Cast against the actual triangulation, including joint bind transforms. A
// generated structure can be mounted on the same bone as the surface under it.
function surface(parts, side, z, b, top) {
  let hit,
    best = -Infinity
  for (const m of parts) {
    const g = m.geometry,
      p = g.attributes.anatomy
    const ix = g.index?.array
    const count = ix?.length || p.count
    const planar = top ? 0 : 1,
      depth = top ? 1 : 0
    const z0 = z * 32767,
      b0 = (top ? b * side : (b - 0.5) * 0.5) * 32767
    const v = p.array
    for (let i = 0; i < count; i += 3) {
      const r = 3 * (ix ? ix[i] : i),
        s = 3 * (ix ? ix[i + 1] : i + 1),
        t = 3 * (ix ? ix[i + 2] : i + 2)
      const u1 = v[r + 2],
        u2 = v[s + 2],
        u3 = v[t + 2]
      if (z0 < Math.min(u1, u2, u3) || z0 > Math.max(u1, u2, u3)) continue
      const w1 = v[r + planar],
        w2 = v[s + planar],
        w3 = v[t + planar]
      if (b0 < Math.min(w1, w2, w3) || b0 > Math.max(w1, w2, w3)) continue
      const d = (u2 - u1) * (w3 - w1) - (u3 - u1) * (w2 - w1)
      if (!d) continue
      const x = ((z0 - u1) * (w3 - w1) - (b0 - w1) * (u3 - u1)) / d
      const y = ((b0 - w1) * (u2 - u1) - (z0 - u1) * (w2 - w1)) / d
      if (x < 0 || y < 0 || x + y > 1) continue
      const depthAt = ((1 - x - y) * v[r + depth] + x * v[s + depth] + y * v[t + depth]) / 32767
      const fraction = top ? depthAt : side * depthAt
      if (fraction <= best) continue
      best = fraction
      const point = top ? new T.Vector3(side * b, depthAt * 2 + 0.5, z) : new T.Vector3(depthAt, b, z)
      let joint
      if (m.isSkinnedMesh) {
        const weights = new Map()
        const att = m.geometry.attributes
        for (const [k, f] of [
          [r / 3, 1 - x - y],
          [s / 3, x],
          [t / 3, y],
        ])
          for (let q = 0; q < 4; q++) {
            const index = att.skinIndex.getComponent(k, q)
            weights.set(index, (weights.get(index) || 0) + f * att.skinWeight.getComponent(k, q))
          }
        let max = 0
        for (const [index, w] of weights)
          if (w > max) {
            joint = m.skeleton.bones[index]
            max = w
          }
      }
      hit = { point, joint, part: parts.indexOf(m) }
    }
  }
  return hit
}
const eyeSites = new WeakMap()
function eyesFor(a, parts) {
  const pair = eyes[a.name]
  if (!pair) return
  const [z, y, r, color, pupil, opt = {}] = pair
  let sites = eyeSites.get(parts[0].geometry)
  if (!sites) {
    sites = []
    for (const side of [1, -1]) {
      const [u, v] = side === -1 && opt.other ? opt.other : [z, y]
      const contact = surface(parts, side, u, v, opt.top)
      if (contact) sites.push({ point: contact.point, bone: contact.joint?.name, part: contact.part, side })
    }
    eyeSites.set(parts[0].geometry, sites)
  }
  const span = new T.Vector3(a.w, a.h, a.d)
  const batches = new Map()
  const t = new T.Vector3()
  for (const { point, bone, part, side } of sites) {
    const parent = (bone && a.raw.getObjectByName(bone)) || parts[part]
    if (!batches.has(parent)) batches.set(parent, { positions: [], indices: [], uv: [] })
    const { positions: p, indices: ix, uv } = batches.get(parent)
    const center = point.clone().multiply(span)
    const axis = (
      opt.top ? new T.Vector3(0.26 * side, 1, 0.12) : new T.Vector3(side, opt.tilt ?? 0.11, 0.14)
    ).normalize()
    if (opt.lift) center.addScaledVector(axis, r * a.d * opt.lift[side === 1 ? 0 : 1])
    const right = new T.Vector3().crossVectors(new T.Vector3(0, 1, 0), axis).normalize()
    const up = new T.Vector3().crossVectors(axis, right)
    const steps = 26,
      radius = r * a.d
    let index = p.length / 3
    for (const [rad, depth] of [
      [0.001, 0.19],
      [0.48, 0.133],
      [0.79, 0.019],
      [0.96, -0.13],
      [1.08, -0.326],
      [1.13, -0.78],
    ]) {
      for (let j = 0; j < steps; j++) {
        const angle = (j * 2 * Math.PI) / steps,
          x = rad * Math.cos(angle),
          y = rad * Math.sin(angle)
        t.copy(center)
          .addScaledVector(right, x * radius)
          .addScaledVector(up, y * radius * (opt.ratio || 1))
        t.addScaledVector(axis, radius * depth)
        p.push(t.x, t.y, t.z)
        uv.push(x, y)
        if (rad > 0.001) {
          const k = index + j,
            b = index + ((j + 1) % steps)
          ix.push(k - steps, k, b, b, b - steps, k - steps)
        }
      }
      index += steps
    }
  }
  for (const [parent, { positions, indices, uv }] of batches) {
    const mat = new T.MeshStandardMaterial({ roughness: 0.228 })
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
    g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
    g.setIndex(indices)
    g.computeVertexNormals()
    const eye = new T.Mesh(g, mat)
    eye.name = a.name + '-cornea'
    eye.userData.iris = { color: new T.Color(color), pupil, shape: opt.pupil || 0 }
    eye.matrixAutoUpdate = false
    eye.matrix.copy(parent.matrixWorld).invert().multiply(a.body.matrixWorld)
    parent.add(eye)
  }
}

export function aquaticFeatures(a, parts) {
  eyesFor(a, parts)
  additionalRelief(a, parts, surface)
}
