import * as T from './three.module.min.js'
const cache = new WeakMap()
const V = T.Vector3
const PI = Math.PI,
  TAU = PI * 2
const { cos, sin, max, pow } = Math
const participants = new Set([
  'clown',
  'seahorse',
  'dory',
  'bluefin',
  'moray',
  'goblin',
  'humpback',
  'rightwhale',
  'dugong',
  'aster',
  'balloon',
  'eagleray',
  'octopus',
  'monkfish',
  'loach',
  'butterflyfish',
])

// Build narrow membranes, tapering rays and skin papillae in body space.
// The same skinning pass used by the source drives all these additions.
// Length is 1 here. Each animal applies its own scale at the mounting point.
function relief(id, W, H, sample) {
  const p = [],
    ix = [],
    c = []
  const color = new T.Color()
  function vertex(v, col, tone = 1) {
    p.push(v.x, v.y, v.z)
    color.set(col).multiplyScalar(tone)
    c.push(color.r, color.g, color.b)
  }
  function patch(rows, columns, emit) {
    for (let j = 0; j <= rows; j++)
      for (let i = 0; i <= columns; i++) {
        const v = p.length / 3
        emit(i / columns, j / rows, i, j)
        if (i && j) ix.push(v - columns - 2, v - columns - 1, v, v - columns - 2, v, v - 1)
      }
  }
  function stem(points, radii, tone, sides = 7) {
    const up = new V(0, 1, 0),
      A = new V(),
      B = new V(),
      axis = new V(),
      P = new V()
    patch(points.length - 1, sides, (t, u, i, j) => {
      if (i === 0) {
        axis.subVectors(points[Math.min(j + 1, points.length - 1)], points[max(j - 1, 0)]).normalize()
        if (!j && Math.abs(axis.y) > 0.92) up.set(1, 0, 0)
        A.crossVectors(up, axis).normalize()
        B.crossVectors(axis, A)
        up.copy(B)
      }
      const r = radii[j]
      P.copy(points[j])
        .addScaledVector(A, r * cos(t * TAU))
        .addScaledVector(B, r * sin(t * TAU))
      vertex(P, tone, 0.71 + 0.29 * u)
    })
  }
  function knob(center, r, squash, hue, rough = 0) {
    const P = new V()
    patch(6, 10, (t, u) => {
      const ph = TAU * t,
        theta = PI * u
      const width = sin(theta) * r * (1 + rough * sin(4 * ph + 3 * theta))
      P.copy(center)
      P.x += cos(ph) * width
      P.z += sin(ph) * width
      P.y -= cos(theta) * r * squash
      vertex(P, hue, (0.66 + 0.39 * u) * (1 + rough * cos(3 * ph) * sin(theta)))
    })
  }
  function plate(s, z, x, r, col, height, jitter = 0) {
    const site = sample(s, z, x, true)
    if (!site) return
    const center = site.point.clone().multiply(new V(W, H, 1))
    center.y -= r * height * 0.17
    knob(center, r, height, col, jitter)
  }
  function anatomy(x, y, z) {
    return new V(x * W, y * H, z)
  }
  function pin(s, z, y) {
    return sample(s, z, y, false)
      ?.point.clone()
      .multiply(new V(W, H, 1))
  }
  function fan(origin, angles, outline, tone, rays, thickness, hue) {
    const point = new V()
    patch(9, rays * 4, (t, u, i) => {
      const [dX, dY, dZ] = angles(t)
      const length = outline(t) * u
      const rib = 0.5 + 0.5 * cos(t * TAU * rays)
      point.copy(origin)
      point.x += length * dX + thickness * u * (rib - 0.5)
      point.y += length * dY
      point.z += length * dZ
      vertex(point, hue?.(t, u) ?? tone, (0.759 + 0.249 * rib) * (0.84 + 0.26 * u))
    })
  }
  if (id === 'clown') {
    for (const s of [-1, 1]) {
      const root = pin(s, 0.246, 0.452)
      if (!root) continue
      root.x -= s * 0.008
      fan(
        root,
        (t) => [
          s * (0.321 + 0.226 * t),
          -0.14 + 0.649 * cos(0.24 + 2.42 * t),
          -0.534 - 0.37 * sin(2.396 * t + 0.29),
        ],
        (t) => 0.159 + 0.016 * sin(PI * t),
        0xf57212,
        14,
        0.0024,
        (t, u) => (u > 0.79 || t < 0.042 ? 0x351e16 : 0xf57317),
      )
    }
  } else if (id === 'seahorse') {
    // An upright seahorse has a small, almost transparent dorsal fan.
    patch(9, 72, (t, u) => {
      const fold = 0.5 + 0.5 * cos(t * TAU * 18)
      const x = -0.286 + 0.056 * sin(PI * t)
      const y = 0.405 + 0.163 * t - 0.036 * u * (1 - t)
      const z = -0.244 - 0.105 * t - (0.043 + 0.109 * sin(PI * t)) * u
      vertex(anatomy(x + 0.012 * fold * u, y, z), u > 0.882 ? 0xd29339 : 0xe9c77e, 0.72 + 0.26 * fold)
    })
    for (const side of [-1, 1]) {
      const root = pin(side, 0.045, 0.838)
      if (root)
        fan(
          root,
          (t) => [side * 0.671, 0.463 * cos(PI * t), -0.514 - 0.271 * t],
          () => 0.097,
          0xffdb91,
          9,
          0.0017,
        )
    }
  } else if (id === 'dory') {
    // The dorsal rays of the preserved specimen lie flattened against its back.
    for (let i = 0; i < 8; i++) {
      const f = i / 7,
        z = 0.151 - 0.205 * f
      const root = anatomy(-0.068 - 0.026 * f, 0.753 - 0.032 * cos(PI * f), z)
      const elbow = root.clone().add(new V(-0.001, 0.067, -0.023 - 0.042 * f))
      const tip = elbow
        .clone()
        .add(new V(0.0012 * sin(i), 0.104 + 0.059 * sin(f * PI) - 0.044 * f, -0.043 - 0.078 * f))
      stem(
        [root, elbow, elbow.clone().lerp(tip, 0.54), tip],
        [0.0038, 0.0029, 0.0017, 0.00029],
        i < 3 ? 0xb6ab83 : 0x968667,
      )
    }
  } else if (id === 'bluefin') {
    for (const s of [-1, 1])
      for (let i = 0; i < 8; i++) {
        const f = i / 7,
          z = -0.207 - 0.135 * f
        const x = -0.046 - 0.037 * f
        const y =
          s === 1
            ? [0.596, 0.574, 0.552, 0.528, 0.512, 0.51, 0.504, 0.496][i]
            : [0.329, 0.352, 0.382, 0.406, 0.426, 0.439, 0.447, 0.457][i]
        const root = anatomy(x, y, z)
        patch(3, 5, (t, u) => {
          const tip = (1 - u) * 0.009
          const v = root
            .clone()
            .add(new V(tip * sin(t * PI) * 0.21, s * u * (0.016 - 0.004 * f), -0.024 * u + tip * (2 * t - 1)))
          vertex(v, t > 0.36 ? 0xd3ad37 : 0x8c792b, 0.83 + 0.14 * u)
        })
      }
  } else if (id === 'goblin' || id === 'moray') {
    const long = id === 'goblin'
    const n = long ? 8 : 9
    for (const s of [-1, 1])
      for (let i = 0; i < n; i++) {
        const f = i / 9
        const z = long ? 0.359 + 0.046 * f : 0.451 + 0.037 * f
        const x = long ? s * (0.057 - 0.049 * f * f) : -0.048 + s * (0.073 - 0.046 * f)
        const y = long
          ? [0.235, 0.229, 0.23, 0.232, 0.235, 0.234, 0.241, 0.246][i]
          : [0.204, 0.18, 0.152, 0.125, 0.11, 0.09, 0.078, 0.073, 0.073][i]
        const length = (long ? 0.018 : 0.0078) * (1 + 0.215 * sin(i * 3.23))
        const point = anatomy(x, y, z)
        const width = long ? 0.00174 : 0.00077
        stem(
          [
            point,
            point.clone().add(new V(0.00038 * s, 0.54 * length, 0.0014)),
            point.clone().add(new V(0.00054 * s, length, -0.00068)),
          ],
          [width, width * 0.52, width * 0.034],
          0xe9daba,
        )
        const upper = anatomy(
          x,
          long
            ? [0.338, 0.314, 0.327, 0.326, 0.348, 0.362, 0.364, 0.375][i]
            : [0.474, 0.523, 0.56, 0.58, 0.599, 0.616, 0.633, 0.639, 0.636][i],
          z,
        )
        stem(
          [
            upper,
            upper.clone().add(new V(-0.00017 * s, -0.6 * length, 0.001)),
            upper.clone().add(new V(-0.00042 * s, -0.931 * length, -0.00075)),
          ],
          [width * 0.97, width * 0.5, width * 0.045],
          0xe9dbc2,
        )
      }
  } else if (id === 'humpback') {
    for (let i = 0; i < 8; i++) {
      const z = 0.326 + 0.0219 * i
      plate(1, z, 0.005, 0.0035 + 0.0004 * cos(i * 2.33), 0x484441, 0.912)
      for (const s of [-1, 1])
        plate(
          s,
          z - 0.005,
          0.144 - (0.061 * i) / 7,
          0.00368 + 0.00104 * sin(i * 1.72 + s),
          0x45423b,
          1.14,
          0.17,
        )
    }
  } else if (id === 'rightwhale') {
    for (const [z, x, r] of [
      [0.472, 0, 0.0137],
      [0.404, 0.005, 0.0096],
      [0.336, 0, 0.0097],
      [0.259, 0.057, 0.0065],
      [0.258, -0.057, 0.0065],
    ]) {
      const n = 14
      for (let i = 0; i < n; i++) {
        const t = i * 2.4,
          f = Math.sqrt(i / n)
        const spread = x + 2.37 * r * sin(t) * f
        plate(
          spread < 0 ? -1 : 1,
          z + r * 1.37 * cos(t) * f,
          Math.abs(spread),
          r * (0.314 + 0.238 * (1 - f)),
          i % 2 ? 0xa9a08c : 0x8d8779,
          0.714,
          0.173,
        )
      }
    }
  } else if (id === 'dugong') {
    for (const s of [-1, 1])
      for (let j = 0; j < 3; j++)
        for (let i = 0; i < 8; i++) {
          const z = 0.447 + 0.0059 * i
          const anchor = pin(s, z, 0.451 + 0.027 * j + 0.007 * cos(i))
          if (!anchor) continue
          const tip = anchor.clone().add(new V(s * (0.004 + 0.002 * sin(i)), 0.003 * (j - 2), 0.0052))
          stem([anchor, anchor.clone().lerp(tip, 0.58), tip], [0.00061, 0.00033, 0.00016], 0xb4a997, 4)
        }
  } else if (id === 'aster') {
    for (let n = 0; n < 5; n++)
      for (const side of [-1, 1])
        for (let i = 0; i < 11; i++) {
          const t = (n * TAU) / 5 + 0.283 + side * 0.087
          const radius = 0.106 + 0.027 * i
          const x = radius * sin(t)
          plate(
            x > 0 ? 1 : -1,
            radius * cos(t),
            Math.abs(x),
            0.0081 - 0.000204 * i,
            i % 4 ? 0x716853 : 0xb65a31,
            0.344,
            0.14,
          )
        }
  } else if (id === 'balloon') {
    for (const s of [-1, 1])
      for (let i = 0; i < 10; i++) {
        const z = 0.196 + 0.0098 * i
        const anchor = pin(s, z, 0.477 + 0.066 * sin(i * 1.693))
        if (!anchor) continue
        const tip = anchor.clone().add(new V(s * 0.021, 0.014 * cos(i * 2.51), -0.031))
        stem([anchor, anchor.clone().lerp(tip, 0.47), tip], [0.0042, 0.0023, 0.00024], 0xb3a577)
      }
  } else if (id === 'eagleray') {
    for (let i = 0; i < 19; i++) plate(1, 0.301 - i * 0.0147, 0.001, 0.0026, 0x6f5842, 0.782)
  } else if (id === 'octopus') {
    for (let j = 0; j < 4; j++)
      for (let i = 0; i < 12; i++) {
        const z = -0.268 - 0.017 * i - 0.004 * sin(i * 2.453 + j)
        const x = 0.112 + 0.084 * sin(j * 1.452 + i * 1.723)
        plate(j % 2 ? 1 : -1, z, x, 0.004 + 0.0016 * cos(i + j), i % 2 ? 0xb4784f : 0x995639, 1.422, 0.183)
      }
  } else if (id === 'monkfish') {
    for (const side of [-1, 1])
      for (let i = 0; i < 15; i++) {
        const z = 0.069 + 0.017 * i
        const anchor = pin(side, z, 0.404 + 0.069 * cos(i * 2.59))
        if (!anchor) continue
        const tip = anchor
          .clone()
          .add(new V(side * (0.014 + 0.008 * sin(3.21 * i)), -0.013, -0.012 + 0.006 * cos(i)))
        stem([anchor, anchor.clone().lerp(tip, 0.46), tip], [0.0029, 0.0023, 0.0005], 0x835b39, 5)
      }
    knob(anatomy(0.004, 0.908, 0.494), 0.0025, 1.43, 0xe7d399, 0.144)
  } else if (id === 'loach') {
    for (const s of [-1, 1])
      for (let j = 0; j < 2; j++) {
        const root = pin(s, 0.466 + 0.006 * j, 0.431 - 0.036 * j)
        if (!root) continue
        const mid = root.clone().add(new V(s * 0.013, -0.012, 0.003))
        const tip = mid.clone().add(new V(s * 0.014, -0.006, -0.011 - 0.009 * j))
        stem([root, mid, tip], [0.00169, 0.00112, 0.00034], 0xc79a6f, 6)
      }
  } else if (id === 'butterflyfish') {
    for (let j = 0; j < 11; j++) {
      const z = 0.093 - 0.0269 * j
      plate(1, z, 0.004, 0.0028, 0xc17a22, 1.71)
    }
  }
  if (!p.length) return
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3))
  g.setAttribute('color', new T.Float32BufferAttribute(c, 3))
  g.setIndex(ix)
  g.computeVertexNormals()
  return g
}

export function additionalRelief(a, parts, survey) {
  if (!participants.has(a.name)) return
  const source = parts[0].geometry
  if (!cache.has(source)) {
    cache.set(
      source,
      relief(a.name, a.w / a.d, a.h / a.d, (...args) => survey(parts, ...args)),
    )
  }
  const g = cache.get(source)
  if (!g) return
  const mat = new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, roughness: 0.487 })
  if (a.name === 'seahorse') {
    mat.transparent = true
    mat.opacity = 0.54
    mat.depthWrite = false
    mat.forceSinglePass = true
  }
  const skull = a.name === 'rightwhale' ? survey(parts, 1, 0.399, 0.015, true)?.joint : null
  const root = skull || a.raw
  const m = new T.Mesh(g, mat)
  m.name = a.name + '-relief'
  m.matrixAutoUpdate = false
  m.matrix.copy(root.matrixWorld).invert().multiply(a.body.matrixWorld)
  m.matrix.scale(new V(a.d, a.d, a.d))
  root.add(m)
}
