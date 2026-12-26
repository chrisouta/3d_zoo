import * as T from './three.module.min.js'
import { at, color, dice, Forms } from './landforms.js'
import { shell } from './landeyes.js'

// Whisker bed, head direction, spread, length, pairs, keratin colour.
// The rest pose may be turning its head independently of its spine.
const mystacial = {
  wombat: [0.145, 0.694, 0.458, -0.16, 0.038, 0.071, 12, 0xcab79a],
  quoll: [0, 0.691, 0.471, 0, 0.019, 0.058, 11, 0xf1daba],
  tasmanian: [0, 0.631, 0.469, 0, 0.032, 0.069, 14, 0xe9d7c6],
  panda: [0, 0.375, 0.478, 0, 0.031, 0.047, 8, 0x443d35],
  yak: [0, 0.557, 0.473, 0, 0.034, 0.042, 10, 0x847664],
  meerkat: [-0.012, 0.585, 0.471, 0, 0.021, 0.054, 10, 0xdac6af],
  badger: [-0.145, 0.691, 0.461, -0.33, 0.038, 0.061, 12, 0xe4d8c6],
  bobcat: [0.078, 0.686, 0.224, 1.77, 0.021, 0.087, 14, 0xeee1c6],
  hare: [-0.008, 0.676, 0.465, 0.39, 0.042, 0.101, 13, 0x564f45],
  squirrel: [0.304, 0.464, 0.161, 1.103, 0.015, 0.068, 10, 0x61503e],
  rabbit: [0, 0.431, 0.476, 0, 0.036, 0.101, 17, 0xe0d5c6],
  goat: [0.412, 0.722, 0.477, 0.393, 0.019, 0.034, 9, 0xc6b69d],
  donkey: [0, 0.635, 0.48, 0, 0.034, 0.031, 10, 0xe0c8b0],
  deer: [0, 0.649, 0.466, 0, 0.018, 0.033, 7, 0x7d6854],
}
function vibrissae(s, g, pin, r, values) {
  const [x, y, z, turn, spread, len, count, hex] = values
  const center = at(x, y, z).multiply(s.size)
  const across = at(Math.cos(turn), 0, -Math.sin(turn))
  const front = at(Math.sin(turn), 0, Math.cos(turn))
  for (let side of [-1, 1])
    for (let i = 0; i < count; i++) {
      const t = (i + 0.5) / count
      const p = center.clone().addScaledVector(across, side * r(0.7, 1.11) * spread)
      p.y += r(-0.26, 0.24) * spread
      p.addScaledVector(front, r(-0.23, 0.31) * spread)
      const n = front.clone().multiplyScalar(0.92).addScaledVector(across, side).normalize()
      const root = shell(s, p, n, spread * 0.64)
      if (!root) continue
      const length = r(0.651, 1.139) * len
      const f = r(-0.67, 0.37),
        a = r(0.06, 0.16)
      const curve = []
      for (let k = 0; k < 6; k++) {
        const h = k / 5
        const q = root
          .clone()
          .addScaledVector(across, h * length * side)
          .addScaledVector(front, length * h * (0.18 + (f - 0.18) * h))
        q.y += length * h * (0.65 * (t - 0.5) + a * (1 - h))
        curve.push(q)
      }
      g.cord(
        curve,
        curve.map((_, k) => len * (0.0047 - 0.000856 * k)),
        color(hex, r(0.698, 1.29)),
        4,
      )
      pin(root)
    }
}
function panda(s, g) {
  const dark = color(0x211d1a)
  // Broad nasal pad with paired nares. The short philtrum meets the mobile lip.
  g.loft(
    'y',
    [
      [0.197, 0.482, 0.006, 0.006],
      [0.202, 0.487, 0.018, 0.009],
      [0.208, 0.492, 0.027, 0.01],
      [0.214, 0.493, 0.032, 0.011],
      [0.221, 0.492, 0.028, 0.009],
      [0.223, 0.489, 0.013, 0.004],
    ],
    (p, a) => color(0x291e1a, 1 + 0.31 * Math.sin(a)),
    16,
    3,
  )
  for (let side of [-1, 1]) {
    g.ellipsoid(
      at(side * 0.0165, 0.211, 0.503),
      at(0.0081, 0.004, 0.002),
      color(0x0e0c0b),
      new T.Euler(0, side * 0.18, side * 0.29),
    )
    const lip = [
      at(0, 0.176, 0.456),
      at(0.015 * side, 0.176, 0.455),
      at(0.028 * side, 0.176, 0.451),
      at(0.038 * side, 0.176, 0.444),
      at(0.043 * side, 0.176, 0.438),
      at(0.051 * side, 0.176, 0.431),
      at(0.058 * side, 0.177, 0.425),
      at(0.063 * side, 0.18, 0.419),
    ]
    g.cord(lip, [0.00175, 0.00156, 0.00141, 0.00148, 0.00136, 0.00129, 0.00123, 0.00033], dark, 6)
    // Toe pads sit flat on the ground, with the short claws emerging ahead.
    for (let front of [true, false]) {
      const x = side * 0.355 * s.size.x,
        z = front ? 0.142 : -0.339
      g.ellipsoid(at(x, 0.0198, z), at(0.042, 0.0197, 0.041), color(0x241d19))
      for (let i = -2; i <= 2; i++) {
        const dx = 0.0151 * i,
          dz = 0.023 - 0.0021 * i * i
        g.ellipsoid(at(x + dx, 0.0139, z + dz), at(0.0111, 0.0135, 0.022), color(0x221b18))
        g.cord(
          [
            at(x + dx, 0.013, z + dz + 0.017),
            at(x + dx, 0.01, z + dz + 0.023),
            at(x + dx, 0.004, z + dz + 0.028),
          ],
          [0.0042, 0.0033, 0.0009],
          color(0x62544b),
        )
      }
    }
  }
}
function nose(s, g, id) {
  if (id === 'rabbit') {
    const mid = 0.451 * s.size.y
    const pink = color(0xab7b68)
    for (let side of [-1, 1]) {
      g.ellipsoid(
        at(side * 0.0066, mid + 0.0011, 0.499),
        at(0.0089, 0.0054, 0.004),
        pink,
        new T.Euler(0, side * 0.18, side * 0.37),
      )
      const path = [
        at(side * 0.001, mid - 0.005, 0.501),
        at(side * 0.005, mid - 0.003, 0.502),
        at(side * 0.012, mid + 0.003, 0.502),
        at(side * 0.016, mid + 0.004, 0.499),
      ]
      g.cord(path, [0.00067, 0.00127, 0.00119, 0.00067], color(0x613b33))
    }
    g.cord(
      [at(0, mid - 0.005, 0.501), at(0, mid - 0.014, 0.497), at(0, mid - 0.021, 0.492)],
      [0.0011, 0.0013, 0.0005],
      color(0x62392b),
    )
  }
  if (id === 'squirrel') {
    const yaw = 1.13
    const center = at(0.354, 0.477, 0.166).multiply(s.size)
    g.ellipsoid(center, at(0.007, 0.00421, 0.0044), color(0x362320), new T.Euler(0, yaw, 0))
    g.cord(
      [
        center,
        center.clone().add(at(-0.001, -0.008, -0.001)),
        center.clone().add(at(-0.006, -0.013, -0.009)),
      ],
      [0.00084, 0.00076, 0.00056],
      color(0x382119),
    )
  }
  if (id === 'sheep' || id === 'donkey') {
    const wool = id === 'sheep'
    const r = wool ? 0.013 : 0.015
    for (let side of [-1, 1]) {
      const target = at((wool ? 0.056 : 0.079) * side, wool ? 0.694 : 0.683, 0.494).multiply(s.size)
      const n = at(side * 0.45, 0, 1).normalize()
      const p = shell(s, target, n, 0.027)
      if (!p) continue
      const yaw = side * 0.44,
        roll = side * (wool ? -0.38 : -0.56)
      const rot = new T.Euler(0, yaw, roll)
      const rim = p.clone().addScaledVector(n, -r * 0.15)
      g.ellipsoid(rim, at(0.68, 0.94, 0.33).multiplyScalar(r), color(wool ? 0xb7947e : 0x9c8066), rot)
      g.ellipsoid(
        p.clone().addScaledVector(n, r * 0.081),
        at(0.373, 0.678, 0.189).multiplyScalar(r),
        color(wool ? 0x65483b : 0x302119),
        rot,
      )
      const points = []
      for (let i = 0; i < 9; i++) {
        const a = (i / 8) * 3.22 - 0.47
        points.push(
          at(0.48 * Math.cos(a), 0.73 * Math.sin(a), 0.201)
            .multiplyScalar(r)
            .applyEuler(rot)
            .add(p),
        )
      }
      g.cord(
        points,
        points.map((_, j) => r * (0.043 + 0.132 * Math.sin((j / 8) * Math.PI))),
        color(wool ? 0xad856b : 0x966d50),
        5,
      )
    }
  }
}
function goat(s, g, pin, r) {
  const chin = at(0.375, 0.687, 0.45).multiply(s.size)
  const anchor = s.nearest(chin)
  const origin = at().fromArray(s.P, 3 * anchor)
  for (let i = 0; i < 128; i++) {
    const start = origin.clone().add(at(r(-0.014, 0.014), r(0.001, 0.008), r(-0.023, 0.01)))
    const length = r(0.029, 0.069)
    const direction = at(r(0.02, 0.24), -1, r(0.02, 0.31)).normalize()
    const mid = start.clone().addScaledVector(direction, length * 0.54)
    const end = start
      .clone()
      .addScaledVector(direction, length)
      .add(at(-0.002, 0, -0.013))
    g.cord([start, mid, end], [0.0015, 0.0011, 0.00011], color(0xd0bb9d, r(0.65, 1.19)), 3)
    pin(origin, anchor)
  }
}
function earTufts(s, g, r) {
  for (const [x, y, z] of [
    [-0.081, 0.994, 0.168],
    [-0.049, 0.987, 0.321],
  ]) {
    const center = at(x, y, z).multiply(s.size)
    const p = at().fromArray(s.P, s.nearest(center) * 3)
    for (let i = 0; i < 23; i++) {
      const a = p.clone().add(at(r(-0.003, 0.003), -0.004, r(-0.003, 0.003)))
      const b = a.clone().add(at(-0.004, r(0.008, 0.025), r(-0.005, 0.005)))
      g.cord([a, b], [0.00067, 0.00005], color(0x3e2d24, r(0.72, 1.32)), 3)
    }
  }
}
function faceDisk(s, g) {
  const c = at(-0.138 * s.size.x, 0, 0.2725)
  const rot = new T.Euler(0, 1.082, 0)
  const rows = [
    [0.824, 0.092, 0.001, 0.002],
    [0.833, 0.097, 0.007, 0.008],
    [0.844, 0.095, 0.012, 0.014],
    [0.864, 0.092, 0.016, 0.014],
    [0.878, 0.088, 0.016, 0.011],
    [0.89, 0.083, 0.01, 0.006],
  ]
  g.loft(
    'y',
    rows.map(([y, z, w, d]) => [y * s.size.y, z, w, d, -0.009]),
    (p, a, t) => color(0xb19375, 0.57 + 0.31 * t + 0.09 * Math.sin(3 * a)),
    13,
    3,
    (p) => p.applyEuler(rot).add(c),
  )
}
export function details(s, id) {
  const g = new Forms(),
    joint = []
  function pin(p, i = s.nearest(p)) {
    while (joint.length * 3 < g.pos.length) joint.push(i)
  }
  if (mystacial[id]) vibrissae(s, g, pin, dice(15272), mystacial[id])
  if (id === 'panda') panda(s, g)
  if (id === 'barnowl') faceDisk(s, g)
  if (id === 'goat') goat(s, g, pin, dice(1373))
  if (id === 'bobcat') earTufts(s, g, dice(894))
  nose(s, g, id)
  return g.pos.length ? s.project(g, joint) : null
}
