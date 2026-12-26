import * as T from './three.module.min.js'
import { cuticle } from './leaf.js'
import { rng, mesh, geometry, Build, PI, TAU, v, mix, clamp, surface, wind, time } from './space.js'

// A humid layer under the upper canopy. Each leaf grows from its own midrib.
// The same surface pattern is also visible through the observation lens in the gallery.
export function canopy(root, ground, lite) {
  const r = rng(1319613)
  const p = [],
    c = [],
    u = [],
    ix = []
  const b = new Build(root)
  const twig = surface('bark', 0x7c7048, 0.46, 0.91, 0, 0.39)
  const pole = surface('bark_brown_02.jpg', 0x9a9882, 1.62, 0.82)
  function leaf(origin, azimuth, slope, length, width, fold, bend, col, detail = 5) {
    // Integrate a sloping, arched leaf from the stem to the drip tip.
    const A = Math.cos(azimuth),
      B = Math.sin(azimuth)
    const H = Math.cos(slope),
      V = Math.sin(slope)
    const l = length,
      twist = r(-0.43, 0.43)
    for (let k = 0; k <= detail; k++) {
      const t = k / detail,
        tip = Math.sin(t * PI),
        half = width * Math.pow(Math.max(0.0001, tip * (1.24 - 0.61 * t)), 0.685)
      const sag = bend * t * t * l,
        x = origin.x + A * l * H * t,
        z = origin.z + B * l * H * t
      const y = origin.y + V * l * t - sag
      for (let j = -1; j <= 1; j++) {
        let id = p.length / 3
        const dist = j * half * (1 + Math.sin(32 * t + 1.5 * j) * 0.032)
        const rise = Math.abs(dist) * fold + twist * dist * t
        p.push(x - B * dist, y + rise, z + A * dist)
        u.push(t, 0.5 + j * 0.5)
        const ao = (0.49 + 0.51 * Math.pow(t, 0.504)) * (1 + 0.084 * Math.abs(j))
        c.push(col.r * ao, col.g * ao, col.b * ao)
        if (k && j > -1) ix.push(id - 4, id - 3, id, id - 4, id, id - 1)
      }
    }
  }
  const palmColor = new T.Color(0.365, 0.708, 0.42)
  function fan(origin, angle, len, arch, incline) {
    const central = Math.sin(incline),
      stride = Math.cos(incline)
    const tone = palmColor.clone().multiplyScalar(r(0.54, 1.31))
    const sections = lite ? 9 : 17
    let last = origin
    for (let j = 1; j <= sections; j++) {
      const t = j / sections
      const q = origin
        .clone()
        .add(
          v(
            len * stride * t * Math.cos(angle),
            len * t * (central - arch * t),
            len * stride * t * Math.sin(angle),
          ),
        )
      b.pole(twig, last, q, len * (0.0094 - 0.007 * t), 0xa6b869)
      last = q
      if (j < sections * 0.164) continue
      for (let dir of [-1, 1]) {
        let l = len * (0.07 + 0.23 * Math.sin(PI * t)) * r(0.852, 1.05)
        leaf(
          q,
          angle + dir * (1.32 - 0.82 * t * t),
          r(-0.09, 0.211),
          l,
          len * (lite ? 0.026 : 0.0158) * r(0.61, 1.13),
          0.34,
          r(0.17, 0.49),
          tone,
          lite ? 2 : 5,
        )
      }
    }
  }
  function philodendron(origin, s) {
    let m = r(0, TAU)
    for (let j = 0; j < 11; j++) {
      const a = m + j * 2.3999
      const l = s * r(0.43, 1) * (0.83 + j / 28)
      const d = r(0.41, 1.6) - 0.067 * j
      const f = origin.clone().add(v(l * 0.27 * Math.cos(a), l * 0.326, l * 0.27 * Math.sin(a)))
      b.pole(twig, origin, f, l * 0.012)
      leaf(
        f,
        a,
        d,
        l,
        l * r(0.129, 0.273),
        r(-0.41, 0.63),
        0.31 + 0.033 * j,
        new T.Color(r(0.36, 0.77), r(0.68, 1.31), r(0.64, 0.88)),
        lite ? 6 : 13,
      )
    }
  }
  function vine(eye, tip, arc, span) {
    const n = lite ? 13 : 28
    const tint = new T.Color(r(0.26, 0.55), r(0.56, 0.93), r(0.32, 0.55))
    let last = eye
    let phase = r(0, TAU)
    for (let j = 1; j <= n; j++) {
      const t = j / n,
        amount = Math.sin(t * PI)
      const s = eye.clone().lerp(tip, t)
      s.y -= arc * amount
      s.x += Math.sin(t * 10 + phase) * 0.091 * amount
      s.z += Math.cos(t * 9 + phase) * 0.124 * amount
      b.pole(twig, last, s, span * (1 - t * 0.46))
      let len = r(0.118, 0.334) * (0.94 - 0.44 * t)
      if (r() < 0.87)
        leaf(s, phase + j * 2.39996, r(-0.84, 0.58), len, len * r(0.19, 0.34), r(-0.33, 0.39), 0.28, tint, 5)
      last = s
    }
  }
  for (let [x, z, s] of [
    [-31, -10, 1.17],
    [-18.78, -12.27, 0.89],
    [-13.98, -9.94, 0.72],
    [-6.52, -10.9, 0.926],
    [-2, -9.45, 0.714],
    [4, -13, 1.1],
    [17.77, -10.6, 1.05],
    [29.5, -8.58, 0.916],
  ]) {
    const y = ground(x, z)
    const bend = r(-0.89, 0.89)
    let top = v(x + bend, y + s * r(4.5, 8.2), z - 0.473)
    const base = v(x, y - 0.1, z)
    let a = base
    for (let j = 1; j <= 13; j++) {
      let q = base.clone().lerp(top, j / 13)
      q.x += 0.246 * Math.sin((PI * j) / 13)
      b.pole(pole, a, q, (0.164 - 0.006 * j) * s, j % 2 ? 0xebe3c4 : 0xb9b88f)
      a = q
    }
    const angle = r(0, TAU)
    for (let j = 0; j < (lite ? 6 : 12); j++) {
      fan(top, angle + j * 2.3999, s * r(2.67, 4.36), r(0.36, 0.87), r(0.19, 1.26))
    }
    for (let k = 0; k < 3; k++) philodendron(v(x + r(-1, 1), y, z + r(-1, 1)), r(0.66, 1.62))
    for (let k = 0; k < (lite ? 2 : 6); k++) {
      const anchor = top.clone().add(v(r(-1.14, 1.47), r(-0.46, 0.42), r(-1, 1)))
      vine(anchor, anchor.clone().add(v(r(-0.37, 0.31), -r(1.23, 4.63), r(-0.28, 0.28))), 0, r(0.009, 0.03))
    }
  }
  for (let k = 0; k < (lite ? 9 : 25); k++) {
    let x = r(-32, 25),
      z = -r(8, 18),
      a = r(5.8, 10)
    if (x > 1 && x < 15 && z > -12) continue
    vine(v(x, a, z), v(x + r(3.47, 9.89), a + r(-1.3, 2.39), z + r(-2, 2)), r(1.64, 4.86), r(0.016, 0.052))
  }
  for (let k = 0; k < (lite ? 31 : 93); k++) {
    let z = -r(10.37, 19.37),
      x = r(-36, 36),
      y = ground(x, z)
    if (y < -0.52) continue
    philodendron(v(x, y - 0.011, z), r(0.84, 2.11))
  }
  for (let x of [
    -31.36, -28.024, -21.083, -14.79, -12.83, -6.54, -1.94, 5.39, 14.85, 17.42, 20.098, 27.902, 31.98,
  ]) {
    let z = r(-5.72, -4.12)
    for (let j = 0; j < 4; j++) {
      let a = x + r(-0.73, 0.73)
      philodendron(v(a, ground(a, z) - 0.019, z), r(0.68, 1.294))
    }
  }
  const mat = new T.MeshStandardMaterial({
    map: cuticle(3),
    color: 0xe0d9c7,
    side: T.DoubleSide,
    vertexColors: true,
    roughness: 0.51,
  })
  mat.onBeforeCompile = (s) => {
    s.uniforms.tForest = time
    s.uniforms.wForest = wind
    s.vertexShader =
      'uniform float tForest,wForest;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        `
    #include <begin_vertex>
    transformed.y+=sin(tForest*1.84+position.x*1.34+position.z*1.12)*uv.x*.023*wForest;
    transformed.x+=cos(tForest*1.33+position.z*2.14)*uv.x*.012*wForest;
  `,
      )
    s.fragmentShader = s.fragmentShader.replace(
      '#include <opaque_fragment>',
      `
   outgoingLight+=diffuseColor.rgb*vec3(.089,.136,.08);
   #include <opaque_fragment>
  `,
    )
  }
  mesh(root, geometry({ p, u, c, ix }), mat)
  b.finish()
}
