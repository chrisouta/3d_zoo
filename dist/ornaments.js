// Display hair, palmated antlers and muzzle details use the same local
// frame and pivots as the animal's underlying rest-pose skeleton.
import * as T from './three.module.min.js'
import { v, group, mesh, lite, mix, smooth as s, noise, rng } from './space.js'
import { hue, loft, paint, velvet } from './pelt.js'
import { Anatomy } from './anatomy.js'
const { abs, sin, cos, hypot } = Math
function follow(r, joint) {
  const bone = r.body.getObjectByName(joint)
  const root = group(bone)
  root.matrixAutoUpdate = false
  root.matrix
    .copy(bone.matrixWorld)
    .invert()
    .multiply(r.body.matrixWorld)
    .scale(v(r.h, r.h, r.h))
  return root
}
const dark = hue(0x291e1a),
  bark = hue(0x503225),
  honey = hue(0xaa6935),
  yellow = hue(0xf1bd69),
  black = hue(0x171518)
function mane(r) {
  const skull = follow(r, 'head'),
    neck = follow(r, 'neck')
  const base = paint(0.958)
  const brush = (p, c, u, a, center, X, Y) => {
    const flame = noise(a * 5, 8 * p.z - 0.13 * sin(a * 22))
    const shade = s(0.58, 0.994, p.y + 0.065 * flame + 0.04 * sin(27 * p.z + 8 * a))
    c.copy(bark)
      .lerp(black, 1 - shade)
      .lerp(honey, shade * (0.31 + 0.47 * flame) + 0.16 * s(0.491, 0.706, p.z))
      .lerp(yellow, 0.124 * flame * s(0.563, 0.699, p.z))
      .multiplyScalar(0.73 + 0.34 * noise(p.z * 47, a * 63) + 0.11 * sin(a * 52 + p.z * 31))
    p.addScaledVector(X, 0.01 * cos(a) * sin(20 * a + 13 * p.z)).addScaledVector(
      Y,
      0.016 * sin(a) * cos(16 * a + 17 * p.z),
    )
  }
  const ruff = loft(
    [
      [-0.017, 0.643, 0.126, 0.024, 0.044],
      [-0.008, 0.656, 0.207, 0.157, 0.18],
      [0.006, 0.67, 0.28, 0.198, 0.221],
      [0.017, 0.699, 0.371, 0.21, 0.243],
      [0.021, 0.705, 0.465, 0.17, 0.174],
      [0.021, 0.744, 0.531, 0.04, 0.109],
    ],
    brush,
    57,
    79,
    v(1, 0, 0),
    v(0, 0, 1),
  )
  velvet(
    neck,
    ruff,
    {
      count: 23700,
      length: 0.104,
      width: 0.00225,
      halo: 0.593,
      variation: 0.598,
      comb(p, d) {
        d.set(p.x * 0.413, -1.34 + s(0.751, 0.881, p.y) * 1.78, -1.073 + 0.74 * s(0.296, 0.467, p.z))
        return 0.928 + 0.39 * noise(p.x * 19, p.z * 21)
      },
    },
    base,
  )
  const cap = loft(
    [
      [0.026, 0.723, 0.347, 0.097, 0.14],
      [0.034, 0.751, 0.409, 0.189, 0.196],
      [0.038, 0.78, 0.473, 0.207, 0.225],
      [0.043, 0.817, 0.527, 0.203, 0.212],
      [0.046, 0.836, 0.592, 0.183, 0.201],
      [0.049, 0.865, 0.63, 0.156, 0.159],
      [0.049, 0.889, 0.667, 0.132, 0.119],
      [0.051, 0.895, 0.68, 0.069, 0.074],
      [0.051, 0.895, 0.691, 0.001, 0.001],
    ],
    brush,
    69,
    87,
    v(1, 0, 0),
    v(0, 0, 1),
  )
  velvet(
    skull,
    cap,
    {
      count: 30800,
      length: 0.076,
      width: 0.002,
      halo: 0.66,
      seed: 2956,
      variation: 0.687,
      comb(p, d) {
        const up = s(0.888, 0.988, p.y)
        d.set((p.x - 0.047) * 1.19, -1.39 + 2.01 * up, -0.64 - 0.823 * up)
        return (0.91 + 0.44 * noise(22 * p.z, 18 * p.x)) * s(0.688, 0.584, p.z)
      },
    },
    base,
  )
}
function moose(r) {
  const root = follow(r, 'poll'),
    bone = paint(0.869),
    m = new Anatomy(root)
  const fawn = hue(0x835234),
    birch = hue(0xb59367),
    end = hue(0xf7e4c3)
  const nose = paint(0.471)
  const rand = rng(4769)
  for (const dir of [-1, 1]) {
    const brush = (p, c, u, a) => {
      const grain =
        0.838 + 0.11 * noise(a * 41, u * 15) + 0.15 * noise(p.z * 92, p.y * 76) + 0.09 * sin(17 * a + u * 5)
      c.copy(bark)
        .lerp(fawn, 0.28 + 0.4 * u)
        .lerp(birch, s(0.694, 0.952, p.y) * 0.71)
      c.multiplyScalar(grain)
    }
    const palm = loft(
      [
        [0.034, 0.76, 0.481, 0.019, 0.016],
        [0.087, 0.758, 0.479, 0.022, 0.021],
        [0.133, 0.782, 0.468, 0.021, 0.034],
        [0.196, 0.803, 0.446, 0.016, 0.079],
        [0.235, 0.822, 0.424, 0.016, 0.117],
        [0.268, 0.848, 0.405, 0.014, 0.122],
        [0.298, 0.883, 0.387, 0.01, 0.101],
        [0.315, 0.916, 0.379, 0.007, 0.062],
        [0.318, 0.927, 0.377, 0.001, 0.003],
      ].map(([x, ...k]) => [x * dir, ...k]),
      (p, c, u, a, o, X) => {
        const q = (p.z - o.z) / 0.123
        p.y += q * q * 0.021 + 0.007 * sin(p.z * 119 + 3 * u) + 0.009 * sin(p.z * 63 + dir)
        brush(p, c, u, a)
      },
      74,
      54,
      v(0, 1, 0),
    )
    mesh(root, palm, bone)
    // Tines start inside the blade and narrow along a curved centre line.
    const tips = [
      [0.139, 0.78, 0.488, 0.128, 0.817, 0.592],
      [0.176, 0.794, 0.479, 0.221, 0.831, 0.637],
      [0.225, 0.823, 0.488, 0.274, 0.875, 0.604],
      [0.262, 0.848, 0.471, 0.343, 0.928, 0.563],
      [0.282, 0.865, 0.441, 0.362, 0.987, 0.477],
      [0.291, 0.874, 0.399, 0.35, 1.022, 0.398],
      [0.296, 0.879, 0.352, 0.371, 0.988, 0.308],
      [0.28, 0.852, 0.321, 0.316, 0.933, 0.213],
      [0.235, 0.82, 0.328, 0.264, 0.865, 0.197],
      [0.212, 0.81, 0.355, 0.183, 0.86, 0.252],
    ]
    tips.forEach(([x, y, z, X, Y, Z], i) => {
      if (dir === 1 && i === 7) return
      const off = rand(-0.018, 0.014)
      const steps = [0, 0.203, 0.464, 0.716, 0.908, 1].map((t) => {
        const w = 0.021 * (1 - t) ** 0.81 + 0.00022
        return [
          dir * (mix(x, X, t) + 0.01 * sin(t * 3.14)),
          mix(y, Y + off, t) - 0.019 * sin(t * 3.14),
          mix(z, Z + off, t),
          w,
          w * (1.297 - 0.37 * t),
        ]
      })
      mesh(
        root,
        loft(
          steps,
          (p, c, u, a) => {
            brush(p, c, u, a)
            c.lerp(end, 0.88 * s(0.41, 0.999, u))
          },
          19,
          11,
          abs(Z - z) > 0.067 ? v(0, 1, 0) : v(0, 0, 1),
        ),
        bone,
      )
    })
    m.ellipsoid(bone, bark, dir * 0.084, 0.756, 0.481, 0.009, 0.026, 0.027, 0, 0, 0.24 * dir)
    m.ellipsoid(nose, black, dir * 0.032, 0.558, 0.585, 0.008, 0.011, 0.021, -0.469, dir * 0.458)
    m.ellipsoid(bone, dark, dir * 0.034, 0.551, 0.58, 0.009, 0.005, 0.023, -0.451, dir * 0.427)
    const ear = loft(
      [
        [0.042, 0.724, 0.462, 0.007, 0.009],
        [0.074, 0.744, 0.437, 0.018, 0.024],
        [0.11, 0.769, 0.422, 0.024, 0.033],
        [0.133, 0.789, 0.412, 0.016, 0.02],
        [0.15, 0.815, 0.401, 0.001, 0.001],
      ].map(([x, ...k]) => [x * dir, ...k]),
      (p, c, u, a) => {
        c.copy(dark)
          .lerp(fawn, s(0.275, 0.894, u))
          .lerp(birch, 0.55 * s(0.3, 0.897, cos(a)))
        p.z -= 0.007 * cos(a * 2)
      },
      23,
      24,
      v(0, 0, 1),
    )
    mesh(root, ear, bone)
  }
  m.finish()
  const bell = loft(
    [
      [0, 0.681, 0.445, 0.029, 0.026],
      [0, 0.591, 0.433, 0.051, 0.056],
      [0.004, 0.532, 0.429, 0.027, 0.039],
      [0.008, 0.476, 0.442, 0.001, 0.001],
    ],
    (p, c, u) => c.copy(bark).lerp(black, 1 - u),
    31,
    24,
  )
  velvet(
    root,
    bell,
    {
      count: 2591,
      length: 0.028,
      width: 0.0013,
      comb(p, d) {
        d.set(0, -1, -0.38)
      },
    },
    bone,
  )
}
function bison(r) {
  const root = follow(r, 'poll')
  const b = new Anatomy(root)
  const glossy = paint(0.48),
    matte = paint(),
    brown = hue(0x473229)
  const fleece = loft(
    [
      [0, 0.548, -0.461, 0.074, 0.08],
      [0, 0.53, -0.534, 0.149, 0.174],
      [0, 0.541, -0.59, 0.161, 0.182],
      [0, 0.567, -0.644, 0.133, 0.141],
      [0, 0.575, -0.685, 0.103, 0.071],
      [0, 0.571, -0.702, 0.001, 0.001],
    ],
    (p, c, u, a) =>
      c
        .copy(brown)
        .lerp(dark, 0.6 * noise(a * 6, p.z * 7))
        .multiplyScalar(0.68 + 0.65 * noise(p.y * 68, a * 20)),
    39,
    51,
  )
  velvet(
    root,
    fleece,
    {
      count: 17024,
      length: 0.053,
      width: 0.00268,
      halo: 0.71,
      seed: 612,
      comb(p, d) {
        d.set(p.x * 1.6, -1.029, 0.167)
        return 0.984 - 0.939 * s(-0.617, -0.683, p.z) * s(0.571, 0.492, p.y)
      },
    },
    matte,
  )
  const nostril = hue(0x221b1b)
  b.ellipsoid(glossy, nostril, 0, 0.427, -0.739, 0.066, 0.049, 0.043, 0.174)
  for (let side of [-1, 1]) {
    b.ellipsoid(
      glossy,
      black,
      side * 0.037,
      0.437,
      -0.775,
      0.015,
      0.009,
      0.008,
      0,
      -side * 0.448,
      -side * 0.237,
    )
    b.ellipsoid(
      matte,
      brown,
      side * 0.15,
      0.552,
      -0.533,
      0.066,
      0.031,
      0.023,
      0.175,
      side * 0.491,
      -side * 0.31,
    )
    b.ellipsoid(
      matte,
      dark,
      side * 0.164,
      0.554,
      -0.55,
      0.048,
      0.021,
      0.013,
      0.175,
      side * 0.491,
      -side * 0.31,
    )
  }
  b.finish()
}
export function ornaments(r, parts) {
  if (r.name === 'lion') {
    mane(r)
    throat(r)
  }
  if (r.name === 'otter') otter(r)
  if (r.name === 'hog') quills(r)
  if (r.name === 'moose') moose(r)
  if (r.name === 'bison') bison(r)
}
function throat(r) {
  const neck = follow(r, 'neck'),
    head = follow(r, 'head')
  const ruff = loft(
    [
      [0.022, 0.506, 0.312, 0.041, 0.013],
      [0.03, 0.578, 0.414, 0.173, 0.114],
      [0.034, 0.653, 0.516, 0.181, 0.113],
      [0.04, 0.692, 0.619, 0.134, 0.112],
      [0.042, 0.757, 0.679, 0.092, 0.092],
      [0.047, 0.79, 0.702, 0.002, 0.001],
    ],
    (p, c, u, a) => {
      const t = noise(a * 7, u * 3)
      c.copy(black)
        .lerp(bark, 0.28 + t * 0.6)
        .lerp(honey, s(0.62, 0.821, p.y) * 0.57)
        .multiplyScalar(0.759 + 0.472 * noise(a * 41, u * 27))
    },
    43,
    61,
    v(1, 0, 0),
    v(0, 0, 1),
  )
  velvet(neck, ruff, {
    count: 17300,
    length: 0.103,
    width: 0.00216,
    seed: 3276,
    halo: 0.62,
    comb(p, d) {
      d.set(p.x * 1.24, -1, -0.369)
      return 0.88 + 0.321 * noise(p.z * 31, p.x * 5)
    },
  })
  for (let sign of [-1, 1]) {
    const fringe = loft(
      [
        [0.096, 0.979, 0.612, 0.018, 0.021],
        [0.129, 0.938, 0.621, 0.041, 0.056],
        [0.161, 0.881, 0.619, 0.052, 0.079],
        [0.165, 0.823, 0.618, 0.061, 0.079],
        [0.163, 0.742, 0.613, 0.052, 0.067],
        [0.161, 0.644, 0.577, 0.014, 0.026],
        [0.147, 0.604, 0.551, 0.001, 0.001],
      ].map(([x, y, z, w, h]) => [0.042 + x * sign, y, z, w, h]),
      (p, c, u, a) => {
        c.copy(bark)
          .lerp(honey, s(0.89, 0.15, u) * 0.88)
          .multiplyScalar(0.612 + 0.726 * noise(p.z * 65, 9 * u))
      },
      44,
      33,
    )
    velvet(head, fringe, {
      count: 5460,
      length: 0.079,
      width: 0.00213,
      seed: 245 + sign,
      variation: 0.58,
      comb(p, d) {
        d.set(sign * 0.17, -1, -0.53)
        return 0.76 + 0.33 * noise(p.x * 36, p.z * 21)
      },
    })
  }
}
function otter(r) {
  const root = follow(r, 'muzzle'),
    b = new Anatomy(root)
  const wet = paint(0.29),
    rim = paint(0.71)
  const buff = hue(0xb39472)
  b.ellipsoid(wet, dark, 0, 0.976, -0.699, 0.032, 0.018, 0.015, -0.311)
  for (let side of [-1, 1]) {
    b.ellipsoid(wet, black, 0.014 * side, 0.977, -0.712, 0.007, 0.004, 0.004, -0.114, side * -0.161)
    b.ellipsoid(rim, bark, 0.097 * side, 0.866, -0.474, 0.018, 0.026, 0.023, 0.344)
    b.ellipsoid(rim, dark, 0.111 * side, 0.865, -0.48, 0.006, 0.014, 0.011, 0.293)
    b.ellipsoid(rim, buff, 0.024 * side, 0.946, -0.678, 0.028, 0.022, 0.028, 0.72)
  }
  b.finish()
}
function quills(r) {
  const root = follow(r, 'withers'),
    b = new Anatomy(root)
  const n = r.name,
    bristle = paint(0.911)
  const rand = rng(1413),
    hog = n === 'hog'
  const line = hog
    ? [
        [0.012, 0.824],
        [0.084, 0.834],
        [0.161, 0.847],
        [0.26, 0.819],
        [0.317, 0.792],
      ]
    : [
        [-0.019, 0.943],
        [0.024, 0.972],
        [0.071, 0.966],
        [0.12, 0.932],
        [0.162, 0.886],
        [0.224, 0.834],
        [0.266, 0.795],
      ]
  for (let k = 0; k < line.length - 1; k++) {
    for (let j = 0; j < (lite ? 43 : 164); j++) {
      const t = rand(),
        z = (mix(line[k][0], line[k + 1][0], t) * r.d) / r.h,
        y = mix(line[k][1], line[k + 1][1], t)
      const x = hog ? 0.004 + rand(-0.026, 0.026) : 0.079 - 0.253 * z + rand(-0.029, 0.025)
      const span = rand(0.073, 0.159) * s(0.35, 0.219, (z * r.h) / r.d)
      b.curve(
        bristle,
        j % 7 ? black : bark,
        [
          v(x, y - 0.127, z),
          v(x, y - 0.023, z - 0.012),
          v(x + rand(-0.021, 0.021), y + span * 0.43, z - span * 0.58),
          v(x + rand(-0.033, 0.033), y + span * 0.56, z - span),
        ],
        0.00269,
        0.00021,
        4,
        4,
      )
    }
  }
  b.finish(false)
}
