// Common ostrich. Coordinates in metres, male standing height 2.4 m.
// Shoulder, middle neck and poll follow the same three joints as the park's
// original observation sequence. The two smaller birds have brown plumage.
import * as T from './three.module.min.js'
import { at, Forms, color, dice, mix, clamp, TAU, plumeAtlas } from './landforms.js'
import { finishSurface } from './landfinish.js'
import { landMotion } from './landmotion.js'
const cache = new Map()
const charcoal = color(0x302728)
const rot = (x = 0, y = 0, z = 0) => new T.Euler(x, y, z)

// Braced tarsus and asymmetric third and fourth digits. Only the large
// medial digit bears a massive keratin nail.
function feet(g, s, r) {
  const tones = (p, a) => color(0xb6a294, r(0.81, 1.08)).lerp(color(0x876b61), 0.3 * Math.max(0, Math.sin(a)))
  for (const side of [-1, 1]) {
    const x = 0.129 * side,
      step = side < 0 ? 0.054 : -0.067
    const leg = [
      [0.029, 0.002 + step, 0.023, 0.041, x],
      [0.051, -0.002 + step, 0.037, 0.048, x],
      [0.081, -0.025 + step, 0.033, 0.039, x],
      [0.116, -0.036 + step, 0.028, 0.03, x],
      [0.236, -0.058 + step, 0.024, 0.027, x + 0.004 * side],
      [0.414, -0.091 + step, 0.025, 0.033, x + 0.007 * side],
      [0.522, -0.113 + step, 0.034, 0.045, x + 0.006 * side],
      [0.553, -0.113 + step, 0.041, 0.046, x + 0.005 * side],
      [0.591, -0.104 + step, 0.037, 0.041, x],
      [0.682, -0.086 + step, 0.042, 0.054, x],
      [0.764, -0.068 + step, 0.053, 0.069, x],
      [0.858, -0.039 + step, 0.069, 0.086, x + 0.009 * side],
      [0.956, -0.021 + step, 0.088, 0.107, x + 0.021 * side],
      [1.038, -0.012 + step, 0.105, 0.115, x + 0.026 * side],
      [1.124, 0.003 + step, 0.084, 0.08, x + 0.022 * side],
    ]
    g.loft('y', leg, (p, a) => tones(p, a).lerp(color(0xe4d2bf), 0.29 * clamp((p.y - 0.64) * 4)), 20, 4)
    for (let j = 0; j < 34; j++) {
      const y = 0.104 + j * 0.0118
      let h = 2
      while (leg[h][0] < y) h++
      const b = leg[h],
        a = leg[h - 1],
        f = (y - a[0]) / (b[0] - a[0])
      const z = mix(a[1], b[1], f),
        w = mix(a[2], b[2], f),
        d = mix(a[3], b[3], f),
        u = mix(a[4], b[4], f)
      // Overlapping anterior scutes catch a thin highlight along each ridge.
      for (let k = 0; k < 2; k++) {
        const points = []
        for (let n = -3; n <= 3; n++) {
          const t = n * 0.32
          points.push(
            at(u + w * 0.986 * Math.sin(t), y + 0.004 * Math.abs(t) + k * 0.002, z + d * 0.978 * Math.cos(t)),
          )
        }
        s.cord(
          points,
          [0.00037, 0.0008, 0.0011, 0.00122, 0.0011, 0.0008, 0.00037],
          color(k ? 0xb6a295 : 0x876f66, r(0.78, 1.15)),
          4,
        )
      }
    }
    for (const small of [true, false]) {
      const z = step - 0.012
      const w = small ? 0.0186 : 0.034
      const baseX = x + (small ? 0.019 : -0.011) * side
      const len = small ? 0.16 : 0.217
      const point = (t) => baseX + (small ? 0.089 : -0.007) * side * t
      const digit = [
        [0, 0.045, 0.58, 0.023],
        [0.157, 0.041, 0.92, 0.032],
        [0.315, 0.029, 0.87, 0.024],
        [0.495, 0.026, 0.88, 0.023],
        [0.681, 0.026, 0.786, 0.021],
        [0.848, 0.018, 0.73, 0.017],
        [0.951, 0.017, 0.571, 0.016],
        [1, 0.013, 0.21, 0.01],
      ]
      g.loft(
        'z',
        digit.map(([t, h, q, d]) => [z + t * len, h, q * w, d, point(t)]),
        tones,
        14,
        2,
      )
      for (let j = 0; j < (small ? 7 : 11); j++) {
        const t = 0.202 + j * (small ? 0.101 : 0.067)
        const h = 0.031 + 0.045 * Math.pow(1 - t, 1.83)
        const p = at(point(t), h, z + t * len)
        g.ellipsoid(
          p,
          at(w * (0.914 - 0.383 * t), 0.003, 0.009),
          color(0x9a8072, r(0.89, 1.17)),
          rot(0.14, small ? side * 0.52 : 0),
          7,
          4,
        )
      }
      if (!small) {
        const end = z + len
        g.loft(
          'z',
          [
            [end - 0.035, 0.027, 0.016, 0.009, point(0.85)],
            [end - 0.006, 0.019, 0.018, 0.014, point(1)],
            [end + 0.023, 0.014, 0.014, 0.012, point(1)],
            [end + 0.043, 0.007, 0.004, 0.004, point(1)],
            [end + 0.047, 0.006, 0.001, 0.002, point(1)],
          ],
          (p, a) => color(0x544943, r(0.7, 1.08)),
          12,
          3,
        )
      }
    }
  }
}

function face(g, eyes, bristles, r, male) {
  const top = male ? 0xb5a28b : 0xb3a38c
  const crown = (p, a) => {
    const cheek = clamp((2.326 - p.y) * 24)
    const orbital = Math.exp(-((p.z - 0.436) ** 2 / 0.0018 + (p.y - 2.342) ** 2 / 0.00039))
    return color(top, r(0.72, 1.26)).lerp(color(0xc9b5a0), cheek).lerp(color(0x624f41), orbital)
  }
  // A softly tapered cranium and the gular skin underneath the lower bill.
  g.loft(
    'z',
    [
      [0.334, 2.321, 0.006, 0.01],
      [0.342, 2.324, 0.032, 0.034],
      [0.36, 2.322, 0.044, 0.052],
      [0.392, 2.32, 0.054, 0.062],
      [0.423, 2.332, 0.057, 0.054],
      [0.45, 2.339, 0.053, 0.041],
      [0.473, 2.332, 0.047, 0.034],
      [0.491, 2.319, 0.04, 0.021],
      [0.512, 2.314, 0.024, 0.012],
      [0.533, 2.311, 0.008, 0.006],
    ],
    crown,
    32,
    5,
  )
  // Bristles around the poll, shorter down over the cheek and brow.
  for (let k = 0; k < 1640; k++) {
    const a = r(0, TAU),
      v = r(-0.69, 0.998),
      u = Math.sqrt(1 - v * v)
    const p = at(0.054 * Math.cos(a) * u, 0.057 * v, 0.074 * Math.sin(a) * u)
    if (p.z > 0.043 && v < 0.48) continue
    const n = p.clone().normalize(),
      hair = r(0.003, 0.011)
    const root = p.add(at(0, 2.33, 0.41))
    const tip = root
      .clone()
      .addScaledVector(n, hair)
      .add(at(r(-0.004, 0.004), r(-0.002, 0.003), -hair * 0.67))
    tip.y = Math.min(2.3999, tip.y)
    bristles.cord([root, tip], [0.00048, 0.00004], color(k % 5 === 0 ? 0x776a5d : 0xddccb5, r(0.48, 1.19)), 3)
  }
  // The dorsal and mandibular shields flank the dark, slightly curved gape.
  const beak = [
    [0.428, 0.031, 2.317, 0.012, 0.007],
    [0.449, 0.04, 2.317, 0.016, 0.009],
    [0.465, 0.044, 2.317, 0.018, 0.01],
    [0.49, 0.039, 2.318, 0.023, 0.012],
    [0.516, 0.035, 2.319, 0.019, 0.011],
    [0.544, 0.03, 2.317, 0.014, 0.01],
    [0.571, 0.022, 2.315, 0.012, 0.008],
    [0.584, 0.013, 2.313, 0.01, 0.006],
    [0.589, 0.003, 2.312, 0.004, 0.003],
  ]
  for (let k of [-1, 0, 1]) {
    const rows = beak.map(([z, w, y, roof, floor]) => {
      const h = k === 0 ? 0.0015 : k > 0 ? roof * 0.51 : floor * 0.49
      return [z, y + k * (h + 0.00041), k === 0 ? w * 0.99 : k > 0 ? w : w * 0.953, h]
    })
    g.loft(
      'z',
      rows,
      (p, a) => {
        if (!k) return color(0x33262b)
        const base = male ? 0xb88e7e : 0xb2a193
        return color(base, r(0.84, 1.08)).lerp(
          color(0x302a2b),
          0.42 * clamp((p.z - 0.484) * 9) + 0.56 * clamp((p.z - 0.548) * 43),
        )
      },
      24,
      3,
    )
  }
  for (const side of [-1, 1]) {
    const cheek = [
      at(side * 0.052, 2.316, 0.408),
      at(side * 0.0545, 2.316, 0.426),
      at(side * 0.05, 2.317, 0.443),
      at(side * 0.0496, 2.317, 0.455),
      at(side * 0.0458, 2.317, 0.467),
      at(side * 0.039, 2.318, 0.49),
      at(side * 0.0345, 2.319, 0.516),
    ]
    g.cord(
      cheek,
      [0.00029, 0.00093, 0.00109, 0.0014, 0.00145, 0.0016, 0.00146],
      [0x947965, 0x6a5343, 0x4e3b2e, 0x34251f, 0x302728, 0x302728, 0x302728].map((h) => color(h)),
      6,
    )
    const ridge = cheek.map((p) => p.clone().add(at(-side * 0.0015, 0.0031, 0)))
    g.cord(ridge, [0.0004, 0.0021, 0.002, 0.0016, 0.002, 0.0017, 0.0004], color(0x9f846e), 6)
    // Bill nostril with a shallow horn rim.
    const nostril = at(side * 0.029, 2.329, 0.513)
    g.ellipsoid(nostril, at(0.004, 0.006, 0.009), color(0xc69b86), rot(0.09, 0, side * 0.39), 12, 7)
    g.ellipsoid(
      nostril.add(at(side * 0.002, 0.002, 0)),
      at(0.0037, 0.0039, 0.0065),
      charcoal,
      rot(0.09, 0, side * 0.39),
      12,
      7,
    )
    const origin = at(side * 0.051, 2.344, 0.432)
    const normal = at(side * 0.923, 0.076, 0.376).normalize(),
      front = at(-side * 0.377, 0, 0.926)
    const eyeRotation = rot(0, -side * 0.389, 0.064 * side)
    const layer = (shift, w, h, d, c, batch = eyes) => {
      const pos = origin.clone().addScaledVector(normal, shift)
      batch.ellipsoid(pos, at(w, h, d), color(c), eyeRotation, 22, 12)
    }
    layer(-0.0047, 0.011, 0.021, 0.027, 0x675342, g)
    layer(0.0009, 0.008, 0.018, 0.021, 0x342928, g)
    layer(0.003, 0.0086, 0.0164, 0.0194, 0x140e0e)
    layer(0.006, 0.0068, 0.0141, 0.0165, 0x54351d)
    layer(0.009, 0.0051, 0.0114, 0.0131, 0x100f10)
    const glint = origin.clone().addScaledVector(normal, 0.0131).addScaledVector(front, 0.005)
    glint.y += 0.006
    eyes.ellipsoid(glint, at(0.0017, 0.00175, 0.0019), color(0xfaf8ed), null, 8, 6)
    for (let upper of [true, false]) {
      const eyelid = [],
        sizes = []
      for (let n = 0; n <= 16; n++) {
        const a = (Math.PI * n) / 16
        const p = origin
          .clone()
          .addScaledVector(front, 0.021 * Math.cos(a))
          .addScaledVector(normal, 0.006)
        p.y += (upper ? 0.0138 : -0.016) * Math.sin(a)
        eyelid.push(p)
        sizes.push((upper ? 0.00393 : 0.0023) * (0.35 + 0.65 * Math.sin(a)))
        if (upper && n > 0 && n < 16) {
          const q = p.clone().addScaledVector(normal, r(0.007, 0.013))
          q.y += r(0.003, 0.009)
          q.z += r(-0.004, 0.004)
          bristles.cord([p, q], [0.00088, 0.00002], charcoal, 4)
        }
      }
      g.cord(eyelid, sizes, color(upper ? 0x786052 : 0xa27d66), 7)
    }
    // The two brow pads shade the eye, tapering into the bill.
    g.cord(
      [
        at(side * 0.045, 2.358, 0.395),
        at(side * 0.049, 2.367, 0.422),
        at(side * 0.046, 2.364, 0.445),
        at(side * 0.035, 2.349, 0.467),
        at(side * 0.021, 2.329, 0.495),
      ],
      [0.002, 0.007, 0.008, 0.006, 0.003],
      color(0x94826e),
      8,
    )
  }
}

function body(g, coat, r, male) {
  const dark = male ? 0x37363d : 0x746258
  const light = male ? 0x524943 : 0xa58c75
  const neck = (p, a) => {
    const blush = clamp((1.93 - p.y) * 2.1) * 0.39
    return color(male ? 0xb3a297 : 0xc0ad98, r(0.81, 1.1))
      .lerp(color(0xb1847c), blush)
      .lerp(color(0xc9b5a0), clamp((p.y - 2.141) * 8))
      .lerp(color(dark), clamp((1.506 - p.y) * 21))
  }
  const joints = [
    [1.236, 0.196, 0.137, 0.102],
    [1.34, 0.279, 0.124, 0.116],
    [1.46, 0.365, 0.078, 0.084],
    [1.59, 0.424, 0.054, 0.058],
    [1.76, 0.445, 0.047, 0.05],
    [1.939, 0.439, 0.045, 0.045],
    [2.082, 0.409, 0.043, 0.045],
    [2.198, 0.391, 0.046, 0.048],
    [2.248, 0.392, 0.044, 0.047],
    [2.27, 0.397, 0.043, 0.051],
    [2.283, 0.404, 0.043, 0.059],
    [2.299, 0.409, 0.044, 0.069],
    [2.317, 0.418, 0.042, 0.067],
    [2.347, 0.411, 0.032, 0.031],
  ]
  g.loft('y', joints, neck, 40, 9, (p, a, t) => {
    const n = 0.00042 * Math.sin(311 * p.y + Math.cos(a * 2.7)) + 0.0003 * r(-1, 1)
    p.x += n * Math.cos(a)
    p.z -= n * Math.sin(a)
  })
  // The neck down is shorter than the crest. Individual tapered barbs
  // work all the way up to the face without rectangular card edges.
  for (let i = 0; i < 4880; i++) {
    const y = r(1.47, 2.3),
      a = r(0, TAU)
    let j = 1
    while (joints[j][0] < y) j++
    const head = joints[j],
      base = joints[j - 1],
      t = (y - base[0]) / (head[0] - base[0])
    const rx = mix(base[2], head[2], t),
      rz = mix(base[3], head[3], t)
    const root = at((rx - 0.001) * Math.cos(a), y, mix(base[1], head[1], t) + (rz - 0.001) * Math.sin(a))
    const n = at(Math.cos(a), 0, Math.sin(a)),
      across = at(Math.sin(a), 0, -Math.cos(a))
    const tip = root
      .clone()
      .addScaledVector(n, r(0.002, 0.0056))
      .add(at(0, r(-0.012, -0.003), r(-0.003, 0.002)))
    const c = color(i % 9 === 1 ? 0x8c796a : 0xdfcdb6, r(0.56, 1.17))
    const v = g.vertex(root.clone().addScaledVector(across, 0.000729), c, 0, 0, n)
    g.vertex(root.clone().addScaledVector(across, -0.000729), c, 0, 0, n)
    g.vertex(tip, c, 0, 0, n)
    g.face.push(v, v + 1, v + 2)
  }
  // A deep, heavy abdomen beneath both folded wings.
  g.loft(
    'z',
    [
      [-0.529, 1.151, 0.033, 0.03],
      [-0.43, 1.165, 0.137, 0.148],
      [-0.281, 1.182, 0.222, 0.234],
      [-0.088, 1.194, 0.264, 0.296],
      [0.08, 1.182, 0.251, 0.285],
      [0.214, 1.186, 0.202, 0.253],
      [0.319, 1.226, 0.163, 0.194],
      [0.369, 1.245, 0.108, 0.142],
      [0.403, 1.26, 0.051, 0.081],
      [0.413, 1.28, 0.01, 0.031],
    ],
    () => color(dark, r(0.6, 1.04)),
    32,
    4,
  )
  // Rough body plumage follows the tangents of the back and abdomen.
  for (let j = 0; j < 598; j++) {
    const f = r(-0.89, 0.83),
      phi = r(0, TAU),
      core = Math.sqrt(1 - f * f)
    const n = at(core * Math.cos(phi), core * Math.sin(phi), f)
    const p = n
      .clone()
      .multiply(at(0.263, 0.298, 0.451))
      .add(at(0, 1.189, -0.036))
    const end = p.clone().add(at(0.036 * n.x, -0.088 + 0.074 * Math.abs(n.y), -0.098 + 0.045 * n.z))
    coat.vane(
      p,
      end,
      n.clone().multiplyScalar(0.032),
      n,
      r(0.027, 0.063),
      color(dark, r(0.73, 1.75)),
      4 + (j % 4),
      3,
      0.12,
    )
  }
  // A narrow feather collar leading into the exposed neck.
  for (let j = 0; j < 196; j++) {
    const phi = r(0, TAU),
      n = at(Math.cos(phi), 0, Math.sin(phi))
    const root = at(0, r(1.436, 1.51), 0.367).addScaledVector(n, r(0.05, 0.074))
    const end = root
      .clone()
      .addScaledVector(n, r(0.041, 0.089))
      .add(at(0, r(-0.204, -0.063), -0.037))
    coat.vane(
      root,
      end,
      n.clone().multiplyScalar(0.021),
      n,
      r(0.019, 0.032),
      color(male && j % 11 === 1 ? 0x887568 : dark, r(0.65, 1.21)),
      j % 4,
      3,
      0.11,
    )
  }
  for (let side of [-1, 1]) {
    // Overlapping rows of secondaries and coverts. White remiges are
    // visible beneath the dark outer wing of the adult male.
    for (let row = 0; row < 5; row++) {
      for (let j = 0; j < 24; j++) {
        const u = (j + r(-0.55, 0.55)) / 24
        const z = 0.221 - 0.51 * u
        const y = 1.392 - 0.067 * row + 0.026 * Math.sin(Math.PI * u) + r(-0.029, 0.025)
        const v = 1 - ((y - 1.189) / 0.324) ** 2 - ((z + 0.046) / 0.474) ** 2
        const x = Math.sqrt(Math.max(0.147, v)) * 0.249
        const root = at(side * x, y, z),
          end = at(side * (x + 0.021), y - 0.094 + r(-0.042, 0.042) + 0.076 * u, z - r(0.189, 0.335))
        const n = at(side, (y - 1.206) * 3.54, (z + 0.04) * 1.48).normalize()
        const base =
          male && row >= 3 && u > 0.234 ? (row === 3 ? 0xddcdb3 : 0xf8ead3) : row < 2 ? light : dark
        coat.vane(
          root,
          end,
          n.clone().multiplyScalar(r(0.032, 0.068)),
          n,
          r(0.041, 0.067),
          color(base, r(0.66, 1.24)),
          j % 4,
          5,
          0.24,
        )
      }
    }
    for (let j = 0; j < 78; j++) {
      const u = r(),
        y = r(1.099, 1.383),
        z = 0.256 - 0.382 * u
      const v = 1 - ((y - 1.189) / 0.33) ** 2 - ((z + 0.046) / 0.466) ** 2
      const x = Math.sqrt(Math.max(0.132, v)) * 0.259,
        n = at(side, (y - 1.19) * 3, (z + 0.04) * 2).normalize()
      const root = at(side * x, y, z),
        end = at(side * (x + 0.043), y - 0.108 + 0.06 * u, z - r(0.118, 0.217))
      coat.vane(
        root,
        end,
        n.clone().multiplyScalar(0.057),
        n,
        0.053,
        color(male ? 0x403e40 : 0x897262, r(0.62, 1.59)),
        j % 4,
        3,
        0.19,
      )
    }
  }
  // White primary feathers trail along the two sides of the folded wing.
  if (male)
    for (const side of [-1, 1])
      for (let i = 0; i < 32; i++) {
        const u = i / 31,
          z = 0.104 - 0.22 * u
        const root = at(side * (0.274 - 0.041 * u), 1.195 - 0.095 * u + r(-0.061, 0.036), z)
        const end = at(side * (0.289 - 0.088 * u), root.y - 0.068 + r(-0.054, 0.02), z - r(0.325, 0.441))
        coat.vane(
          root,
          end,
          at(side * 0.048, -0.057, 0),
          at(side, 0.02, -0.31).normalize(),
          r(0.022, 0.048),
          color(0xf1dfc4, r(0.72, 1.11)),
          i % 4,
          6,
          0.16,
        )
      }
  // Relaxed plumes arch back from the rump. Their fine tips turn downward.
  for (let j = 0; j < 64; j++) {
    const x = r(-0.14, 0.14),
      side = Math.sign(x),
      outside = Math.abs(x) / 0.14
    const root = at(x, 1.239 + r(-0.03, 0.026), -0.351)
    const n = at(side * outside, 1 - outside, 0.03).normalize()
    const end = at(x * 1.23, r(1.119, 1.36), r(-0.681, -0.532))
    const base = male ? (j % 7 === 1 ? 0xa69277 : 0xf6e9d4) : 0xb19c85
    coat.vane(
      root,
      end,
      at(side * 0.029, r(0.097, 0.154), -0.052),
      n,
      r(0.031, 0.068),
      color(base, r(0.53, 1.22)),
      j % 4,
      5,
      0.22,
    )
  }
}
function create(male) {
  const g = new Forms(),
    details = new Forms(),
    eyes = new Forms(),
    coat = new Forms(),
    r = dice(male ? 48213 : 61071)
  body(g, coat, r, male)
  feet(g, details, r)
  face(g, eyes, details, r, male)
  return [g, details, eyes, coat].map((b) => {
    const geo = b.geometry()
    if (b === g || b === coat) {
      const attr = geo.attributes.position,
        data = new Float32Array(attr.count * 4)
      for (let i = 0; i < attr.count; i++) {
        const y = attr.getY(i),
          z = attr.getZ(i)
        data[i * 4] = attr.getX(i)
        data[i * 4 + 1] = y
        data[i * 4 + 2] = z
        data[i * 4 + 3] =
          b === coat ? 0.77 : y > 2.285 && z > 0.491 ? 0.256 : y > 1.47 ? 1 : y < 1 ? 0.75 : 0.46
      }
      geo.setAttribute('coatLocal', new T.BufferAttribute(data, 4))
    }
    geo.userData.shared = true
    return geo
  })
}

export function struthio({ body, raw, h, w, d, opt, phase }) {
  raw.visible = false
  const male = h > 2.31
  if (!cache.has(male)) cache.set(male, create(male))
  for (const [i, geo] of cache.get(male).entries()) {
    const plume = i >= 3
    const mat = new T.MeshStandardMaterial({
      vertexColors: true,
      side: plume ? T.DoubleSide : T.FrontSide,
      roughness: i === 2 ? 0.18 : 0.863,
      map: plume ? plumeAtlas() : null,
      alphaTest: plume ? 0.173 : 0,
    })
    const m = new T.Mesh(geo, mat)
    m.name = ['struthio', 'scutes', 'iris', 'flight feathers'][i]
    m.scale.setScalar(h / 2.4)
    body.add(m)
    m.castShadow = opt.shadow !== false && i !== 1
    m.receiveShadow = true
    m.updateWorldMatrix(true, false)
    if (!opt.profile && opt.motion !== false) landMotion(m, body, 'ostrich', phase, w, h, d, 'idle')
    if (i === 0) finishSurface(m, [2.72, 1.56, 0.00218], h / 2.4, [0.14, 0.059, 0.183, 0.618])
    if (i === 3) finishSurface(m, [1.32, 1.18, 0.0031, 0.0038], h / 2.4, [0.69, 0.06, 0.05, 0.2])
  }
}
