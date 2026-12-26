import { mmRelief, cornea } from './mini-surface.js'
import { bindParts, event, ramp, timing } from './mini-joints.js'
import * as T from './three.module.min.js'
import { v, group, lite, rng, mesh, PI, TAU, geometry, shade } from './space.js'
import { Anatomy, cuticle } from './anatomy.js'
const chitin = new T.Color(0x7f351c),
  garnet = new T.Color(0x742914),
  maroon = new T.Color(0x59210e),
  bodyTone = new T.Color(0x8c3720)
const feet = new T.Color(0x913821),
  joint = new T.Color(0x4b180d),
  dark = new T.Color(0x261511),
  bristle = new T.Color(0xe9bb83)
const pointShape = new T.SphereGeometry(1, 10, 6)
// The two returning workers follow a closed path with straight runs and
// round ends. Arc length and pivot positions are in metres, anatomy in mm.
const run = 0.0216,
  radius = 0.00415,
  half = run + PI * radius
function route(distance, point) {
  const d = ((distance % (2 * half)) + 2 * half) % (2 * half)
  const side = d < half ? 1 : -1,
    u = d % half
  if (u < run) return point.set(side * (u - run * 0.5), side * PI * 0.5, -side * radius)
  const a = (u - run) / radius
  return point.set(
    side * (run * 0.5 + radius * Math.sin(a)),
    side * PI * 0.5 - a,
    -side * radius * Math.cos(a),
  )
}

function stride(legs, carry, size) {
  const now = v(),
    anchor = v(),
    p = v(),
    dir = v(),
    axis = v(),
    knee = v(),
    move = v()
  const rotation = new T.Quaternion(),
    offset = v(),
    end = v()
  function rotate(mat, from, rest, at, target) {
    rotation.setFromUnitVectors(rest, dir.subVectors(target, at).normalize())
    mat.makeRotationFromQuaternion(rotation)
    offset.copy(from).applyMatrix4(mat)
    mat.setPosition(offset.subVectors(at, offset))
  }
  const unit = size / 8.095,
    step = (2 * half) / 32
  // Anchor the toe to the leaf throughout stance, even on a bend. Swing
  // towards the next foothold, then solve the two leg segments to the ankle.
  function plant(location, toe, result) {
    route(location, anchor)
    const dx = (anchor.x - now.x) / unit + toe.x * Math.cos(anchor.y) + toe.z * Math.sin(anchor.y)
    const dz = (anchor.z - now.z) / unit - toe.x * Math.sin(anchor.y) + toe.z * Math.cos(anchor.y)
    return result.set(
      dx * Math.cos(now.y) - dz * Math.sin(now.y) - toe.x,
      0,
      dx * Math.sin(now.y) + dz * Math.cos(now.y) - toe.z,
    )
  }
  return (t, distance = 0) => {
    route(distance, now)
    const u = timing(t, 8.04)
    for (const { s, w, e, side, phase, j, parts, first, last, L, K } of legs) {
      if (carry) {
        const f = (distance / step + phase) % 1
        const base = distance + (0.27 - f) * step
        plant(base, e, move)
        if (f > 0.54) {
          const v = (f - 0.54) / 0.46
          move.lerp(plant(base + step, e, end), ramp(0, 1, v))
          move.y = 0.487 * Math.sin(PI * v) ** 2
        }
      } else {
        const probe = j === 0 ? event(u, side < 0 ? 0.94 : 4.71, 0.19, 0.119, 0.306) : 0
        move.set(side * 0.221 * probe, 0.382 * probe, 0.372 * probe)
      }
      p.copy(w).add(move)
      axis.subVectors(p, s)
      const length = axis.length()
      axis.normalize()
      const along = (length * length + L * L - K * K) / (2 * length)
      const height = Math.sqrt(Math.max(0, L * L - along * along))
      knee
        .copy(first)
        .addScaledVector(axis, -first.dot(axis))
        .setLength(height)
        .add(s)
        .addScaledVector(axis, along)
      rotate(parts[0].matrix, s, first, s, knee)
      rotate(parts[1].matrix, parts[1].origin, last, knee, p)
      parts[2].matrix.makeTranslation(move.x, move.y, move.z)
    }
  }
}

// Eight-millimetre worker. Coordinates are millimetres, dorsal is positive Y.
export function leafcutter(pivot, size = 0.008, carry = false) {
  const home = group(pivot),
    head = group(home, 0, 1.85, 2.735)
  home.scale.setScalar(size / 8.095)
  const legs = []
  const shell = cuticle(0.485, 0.096),
    polish = cuticle(0.268, 0.027),
    hairs = cuticle(0.63, 0.018)
  const facets = cornea(new T.MeshStandardMaterial({ vertexColors: true }))
  mmRelief(
    shell,
    [0.107, 0.354, 0.361, 0.302],
    `
    float joint=1.-smoothstep(.021,.119,lightness);
    vec3 cuticle=mix(vec3(.527,.543,.541),vec3(1.183,1.31,1.26),1.-joint);
    float abdominal=1.-smoothstep(-2.01,-1.123,place.z);
    float ridge=sin(21.3*place.z+.71*place.x);
    pigment*=cuticle*(1.+.119*ridge*abdominal);
    raised+=ridge*.12*abdominal;
    coat+=abdominal*.128;
  `,
    'atta',
  )
  mmRelief(polish, [0.089, 0.232, 0.252, 0.369])
  const base = new Anatomy(home),
    b = new Anatomy(head),
    r = rng(7251)
  function hairy(out, center, radii, count, len) {
    const [x, y, z] = center,
      [w, h, d] = radii
    for (let j = 0; j < (carry ? count * 0.09 : lite ? count * 0.23 : count); j++) {
      let a = j * 2.39996,
        t = r(-1, 1),
        q = Math.sqrt(1 - t * t),
        nx = Math.cos(a) * q,
        ny = Math.sin(a) * q
      let s = v(x + w * 0.973 * nx, y + h * 0.973 * ny, z + d * t * 0.973)
      let u = s.clone().addScaledVector(v(nx, ny, t - 0.57), r(0.6, 1.17) * len)
      out.shaft(hairs, bristle, s, u, 0.0067, 0.00047, 0, 3)
    }
  }
  // Stridulatory plates on the gaster, with a petiole and a separate postpetiole.
  base.ellipsoid(shell, garnet, 0, 1.57, -2.504, 1.004, 0.916, 1.417, -0.14)
  for (let k = 0; k < 3; k++) {
    const z = -2.75 - 0.376 * k,
      f = [0.995, 0.898, 0.677][k]
    base.ellipsoid(
      shell,
      k === 1 ? maroon : joint,
      0,
      1.57 - 0.058 * k,
      z,
      1.025 * f,
      0.904 * f,
      0.487,
      -0.115,
    )
  }
  // Narrow lips of the exposed gastral plates overlap from front to back.
  for (const z of [-2.841, -3.22, -3.529]) {
    const f = Math.sqrt(1 - ((z + 2.504) / 1.44) ** 2)
    const ridge = Array.from({ length: 18 }, (_, i) => {
      const a = (i / 17) * PI * 1.257 - 0.404
      return v(f * 1.046 * Math.cos(a), 1.564 + 0.942 * f * Math.sin(a) - 0.085, z - 0.089 * Math.sin(a))
    })
    base.curve(polish, joint, ridge, 0.034, 0.029, 32, 6)
  }
  hairy(base, [0, 1.57, -2.515], [1.007, 0.93, 1.41], 532, 0.098)
  base.ellipsoid(shell, maroon, 0, 1.563, -1.212, 0.438, 0.375, 0.43, 0.24)
  base.ellipsoid(shell, chitin, 0, 1.681, -0.79, 0.294, 0.399, 0.31, -0.25)
  base.shaft(shell, garnet, v(0, 1.425, -0.69), v(0, 1.343, -0.18), 0.175, 0.111)
  base.ellipsoid(shell, chitin, 0, 1.616, 0.068, 0.492, 0.488, 0.577)
  base.ellipsoid(shell, maroon, 0, 1.599, 0.523, 0.47, 0.51, 0.61)
  base.ellipsoid(shell, bodyTone, 0, 1.73, 1.075, 0.696, 0.638, 0.798)
  base.shaft(shell, joint, v(0, 1.62, 1.423), v(0, 1.832, 2.32), 0.365, 0.213)
  hairy(base, [0, 1.72, 1.1], [0.71, 0.651, 0.83], 233, 0.103)
  const moving = []
  const walking = group(home)
  const span = new Anatomy(walking),
    assignments = {}
  shell.name = 'shell'
  polish.name = 'polish'
  hairs.name = 'hairs'
  // Preserve the material batches while marking whole rigid segments.
  function segment(index) {
    for (const [material, data] of span.meshes) {
      const weights = (assignments[material.name] ??= [])
      while (weights.length < data.p.length / 3) weights.push(index)
    }
  }
  for (let side of [-1, 1]) {
    // Dorsal spines and three pairs of legs.
    for (let [x, y, z, w, h, d, k] of [
      [0.431, 2.153, 1.354, 0.78, 2.717, 0.924, 0.135],
      [0.36, 2.227, 0.838, 0.56, 2.6, 0.531, 0.112],
      [0.245, 1.957, 0.026, 0.41, 2.36, -0.485, 0.138],
    ]) {
      base.shaft(shell, chitin, v(x * side, y, z), v(w * side, h, d), k, 0.0063, -0.12, 14)
    }
    for (let [j, [z, k1, k2, end]] of [
      [1.341, [2.03, 2.941, 2.246], [2.213, 0.391, 3.081], [2.627, 0.042, 4.041]],
      [0.785, [2.13, 2.477, 0.45], [3.31, 0.245, 0.966], [4.193, 0.042, 1.106]],
      [0.193, [1.756, 2.702, -1.593], [2.55, 0.236, -2.626], [3.41, 0.042, -3.551]],
    ].entries()) {
      let flip = (q) => v(q[0] * side, q[1], q[2] + side * (j - 1) * 0.162)
      let p = v(0.364 * side, 1.45, z),
        s = v(0.745 * side, 1.284, z - 0.086),
        u = flip(k1),
        w = flip(k2),
        e = flip(end)
      const first = legs.length * 3
      base.shaft(shell, maroon, p, s, 0.146, 0.119, 0.14)
      span.ellipsoid(shell, joint, s.x, s.y, s.z, 0.156, 0.124, 0.119)
      span.shaft(shell, feet, s, u, 0.116, 0.096, 0.29, 14)
      span.ellipsoid(polish, joint, u.x, u.y, u.z, 0.126, 0.131, 0.123)
      segment(first)
      span.shaft(shell, garnet, u, w, 0.082, 0.076, 0.025, 12)
      span.ellipsoid(shell, chitin, w.x, w.y, w.z, 0.087, 0.082, 0.084, 0, 0, 0, pointShape)
      for (let n = 0; n < 24; n++) {
        let q = w.clone().lerp(u, r(0.02, 0.98)),
          tip = q.clone().add(v(side * r(0.07, 0.147), r(-0.197, 0.041), r(-0.133, 0.136)))
        span.shaft(hairs, bristle, q, tip, 0.0062, 0.0005, 0, 3)
      }
      segment(first + 1)
      const middle = w.clone().lerp(e, 0.41)
      middle.y = 0.113
      span.shaft(shell, maroon, w, middle, 0.064, 0.038)
      let q = middle
      for (let n = 1; n <= 5; n++) {
        let f = middle.clone().lerp(e, n / 5)
        f.y = Math.max(0.04, f.y - 0.041)
        span.shaft(shell, n === 5 ? joint : feet, q, f, 0.037, 0.054)
        q = f
      }
      for (let d of [-1, 1])
        span.shaft(shell, dark, e, e.clone().add(v(0.128 * side, -0.039, 0.048 * d)), 0.032, 0.004)
      segment(first + 2)
      legs.push({
        s,
        u,
        w,
        e,
        j,
        side,
        phase: (((side < 0 ? 0 : 1) + j) % 2) * 0.5,
        first: u.clone().sub(s).normalize(),
        last: w.clone().sub(u).normalize(),
        L: s.distanceTo(u),
        K: w.distanceTo(u),
      })
    }
    // Occipital lobes, compound eye, jaw teeth and paired segmented antennae.
    b.ellipsoid(shell, bodyTone, 0.439 * side, 0.044, -0.185, 0.768, 0.892, 0.954, 0.156, 0, 0.15 * side)
    b.ellipsoid(shell, chitin, 0.84 * side, 0.044, 0.158, 0.294, 0.591, 0.62, 0.16)
    b.shaft(shell, garnet, v(0.816 * side, 0.45, -0.72), v(1.023 * side, 0.599, -1.12), 0.16, 0.012)
    b.ellipsoid(facets, dark, 1.084 * side, 0.13, 0.33, 0.149, 0.204, 0.176)
    if (!carry)
      for (let k = 0; k < 72; k++) {
        let a = 2.39996 * k,
          t = Math.sqrt(k / 72),
          u = Math.cos(a) * t,
          w = Math.sin(a) * t
        b.ellipsoid(
          facets,
          dark,
          (1.084 + 0.143 * Math.sqrt(1 - t * t)) * side,
          0.13 + u * 0.191,
          0.33 + w * 0.164,
          0.022,
          0.02,
          0.02,
          0,
          0,
          0,
          pointShape,
        )
      }
    b.curve(
      shell,
      chitin,
      [
        v(0.251 * side, 0.821, -0.331),
        v(0.347 * side, 0.691, 0.156),
        v(0.477 * side, 0.419, 0.611),
        v(0.484 * side, 0.222, 0.786),
      ],
      0.041,
      0.059,
      22,
      7,
    )
    b.ellipsoid(shell, garnet, 0.396 * side, -0.28, 0.708, 0.417, 0.372, 0.425, 0.462)
    b.shaft(polish, maroon, v(0.584 * side, -0.408, 0.91), v(0.283 * side, -0.57, 1.307), 0.241, 0.149)
    b.shaft(polish, dark, v(0.286 * side, -0.583, 1.298), v(-0.054 * side, -0.64, 1.46), 0.142, 0.019)
    b.ellipsoid(polish, maroon, 0.376 * side, -0.521, 1.168, 0.217, 0.138, 0.293, 0.229, -0.551 * side)
    for (let k = 0; k < 6; k++) {
      let q = v((0.412 - 0.068 * k) * side, -0.57, 1.171 + k * 0.052)
      b.shaft(polish, dark, q, q.clone().add(v(-0.17 * side, -0.098, -0.015)), 0.062, 0.004)
    }
    const p = v(0.44 * side, 0.165, 0.79)
    b.ellipsoid(shell, chitin, p.x, p.y, p.z, 0.165, 0.127, 0.136, 0, 0, 0, pointShape)
    let joint0 = group(head, p.x, p.y, p.z),
      ant = new Anatomy(joint0)
    let knee = v(1.743 * side, 0.728, 0.03)
    ant.shaft(shell, garnet, v(), knee, 0.062, 0.047, 0.16)
    ant.ellipsoid(shell, maroon, knee.x, knee.y, knee.z, 0.085, 0.071, 0.068, 0, 0, 0, pointShape)
    let q = knee
    for (let n = 1; n <= 10; n++) {
      let u = n / 10,
        E = v((1.743 + 0.724 * u + 0.26 * Math.sin(u * PI)) * side, 0.728 - 0.97 * u * u, 2.046 * u)
      ant.shaft(polish, n > 7 ? joint : chitin, q, E, 0.035, 0.044, 0.17, 9)
      ant.ellipsoid(polish, garnet, E.x, E.y, E.z, 0.043, 0.044, 0.041, 0, 0, 0, pointShape)
      q = E
    }
    if (!carry) {
      for (let j = 0; j < 38; j++) {
        const u = (j + 0.21) / 38
        const base = v((1.743 + 0.724 * u + 0.26 * Math.sin(u * PI)) * side, 0.728 - 0.97 * u * u, 2.046 * u)
        ant.shaft(
          hairs,
          bristle,
          base,
          base.clone().add(v(r(-0.091, 0.082), r(0.074, 0.131), r(0.014, 0.11))),
          0.0062,
          0.00047,
          0,
          4,
        )
      }
    }
    ant.finish()
    moving.push(joint0)
  }
  b.ellipsoid(shell, garnet, 0, 0.006, 0.255, 0.965, 0.681, 0.751, 0.146)
  b.ellipsoid(shell, maroon, 0, -0.088, 0.873, 0.386, 0.259, 0.143)
  hairy(b, [0, 0.023, -0.12], [1.2, 0.961, 1.176], 691, 0.115)
  if (carry) fragment(head, r)
  base.finish()
  b.finish()
  span.finish()
  const walk = bindParts(home, walking, (joint) => {
    for (const [i, leg] of legs.entries()) {
      leg.parts = [0, 1, 2].map((n) =>
        joint([0, 0, 0], (x, y, z, m, node, k) => Number(assignments[m][k] === 3 * i + n)),
      )
      leg.parts[1].origin = leg.u
    }
    return stride(legs, carry, size)
  })
  return {
    w: 0.008,
    d: 0.009,
    h: 0.00291,
    body: home,
    play(dt, t, distance = 0) {
      walk(t, distance)
      const u = timing(t, 8.04)
      const left = event(u, 0.39, 0.39, 1.08, 0.54)
      const right = event(u, 3.98, 0.59, 1.56, 0.74)
      head.rotation.y = carry ? 0.031 * Math.sin(t * 2) : 0.182 * right - 0.198 * left
      head.rotation.x = carry
        ? 0.041 * Math.sin((distance * PI * 64) / (2 * half))
        : 0.139 * left + 0.091 * right
      for (const [k, g] of moving.entries()) {
        const focus = k === 0 ? left : right
        g.rotation.y = (k === 0 ? 1 : -1) * (0.321 * focus + 0.212 * Math.sin(5.43 * t + 2.25 * k))
        g.rotation.x = 0.143 * Math.cos(t * 3.86 + 1.78 * k) + 0.287 * focus
      }
    },
  }
}
function fragment(head, r) {
  const leaf = group(head, 0, -0.652, 1.362)
  leaf.rotation.set(-0.114, 0.729, -0.337)
  const color = new T.Color(r() > 0.47 ? 0x689032 : 0x7f992d)
  const p = [0.37, 3.46, 0.13],
    c = [color.r, color.g, color.b],
    ix = []
  const outline = [
    [0, 0],
    [-1.25, 0.73],
    [-2.53, 1.764],
    [-2.94, 3],
    [-3.26, 3.37],
    [-3.11, 4.55],
    [-2.56, 5.84],
    [-1.74, 6.574],
    [-0.25, 6.94],
    [0.973, 6.95],
    [1.764, 6.64],
    [2.477, 6.49],
    [2.84, 5.441],
    [3.812, 4.87],
    [3.18, 4.323],
    [3.44, 3.64],
    [2.387, 2.235],
    [1.018, 0.858],
  ]
  for (let [i, [x, y]] of outline.entries()) {
    p.push(x, y, -0.046 * x * x + 0.144 * Math.sin(x * 1.84))
    const tone = color.clone().multiplyScalar(r(0.46, 1.08))
    c.push(tone.r, tone.g, tone.b)
    ix.push(0, i + 1, ((i + 1) % outline.length) + 1)
  }
  mesh(
    leaf,
    geometry({ p, ix, c }),
    new T.MeshStandardMaterial({ side: T.DoubleSide, vertexColors: true, roughness: 0.63 }),
  )
  const veins = new Anatomy(leaf),
    rib = new T.MeshStandardMaterial({ vertexColors: true }),
    pale = new T.Color(0xa1b844)
  veins.shaft(rib, pale, v(), v(0.412, 6.79, 0.118), 0.081, 0.01, 0, 6)
  for (let i = 0; i < 7; i++) {
    const root = v(0.102 + i * 0.047, 1.64 + i * 0.56, 0.067)
    for (let s of [-1, 1])
      veins.shaft(rib, pale, root, v(s > 0 ? 2.33 : -1.93, root.y + 1.413, -0.126), 0.042, 0.006, 0, 4)
  }
  veins.finish()
}
export function trail(root, height) {
  // Two smaller workers following the rear margin of the leaf.
  const strand = group(root, 0, height + 0.000009, -0.01092)
  const workers = [0.0047, 0.00542].map((size, j) => {
    const pivot = group(strand)
    const actor = leafcutter(pivot, size, true)
    shade(pivot, [[0, 0.000034, 0, size * 1.5, size * 1.2]], 0.44)
    return { pivot, actor, phase: j * half, point: v() }
  })
  return (dt, t) => {
    for (const { pivot, actor, phase, point } of workers) {
      const distance = t * 0.0061 + phase
      route(distance, point)
      pivot.position.set(point.x, 0, point.z)
      pivot.rotation.y = point.y
      actor.play(dt, t + phase * 93, distance)
    }
  }
}
