import * as T from './three.module.min.js'
import { at, color, dice, mix, Forms } from './landforms.js'

// Intersect the actual rest surface with one transverse plane. A plate can
// then follow the contour over both flanks, even on an asymmetric specimen.
function section(s, axis, l) {
  const { samples: I, P } = s,
    segments = []
  for (let i = 0; i < I.length; i += 3) {
    let a = null
    for (let k = 0; k < 3; k++) {
      const j = I[i + k],
        m = I[i + ((k + 1) % 3)]
      const v = P[3 * j + axis],
        w = P[3 * m + axis]
      if (v < l === w < l) continue
      const t = (l - v) / (w - v),
        id = t < 0.5 ? j : m
      const x = mix(P[3 * j], P[3 * m], t),
        y = mix(P[3 * j + 3 - axis], P[3 * m + 3 - axis], t)
      const b = { x, y, id }
      if (a) segments.push([a, b])
      a = b
    }
  }
  return {
    front(x) {
      let h = -Infinity,
        id
      for (const [a, b] of segments) {
        if (x < a.x === x < b.x) continue
        const t = (x - a.x) / (b.x - a.x)
        const y = mix(a.y, b.y, t)
        if (y > h) {
          h = y
          id = t < 0.5 ? a.id : b.id
        }
      }
      return { h, id }
    },
    radial(theta, mid) {
      const u = Math.sin(theta),
        v = Math.cos(theta)
      let dist = 0
      for (const [a, b] of segments) {
        const x = a.x * v - (a.y - mid) * u,
          y = b.x * v - (b.y - mid) * u
        if (x < 0 === y < 0) continue
        const t = x / (x - y)
        if (t < 0 || t > 1) continue
        dist = Math.max(dist, mix(a.x, b.x, t) * u + (mix(a.y, b.y, t) - mid) * v)
      }
      return { dist, u, v }
    },
  }
}
function trunk(s, g, ids, r) {
  const { size } = s
  for (let i = 0; i < 42; i++) {
    const y = 0.091 + i * 0.012 + r(-0.0021, 0.0021)
    const slice = section(s, 1, y * size.y)
    const center = (-0.052 + 0.052 * y * y + 0.021 * y) * size.x
    const w = (0.009 + 0.038 * y) * r(0.74, 1.08)
    const points = [],
      weights = []
    for (let k = -5; k <= 5; k++) {
      const x = center + (w * k) / 5
      const { h, id } = slice.front(x)
      if (h < 0.403 || id === undefined) continue
      points.push(at(x, y * size.y + 0.0018 * Math.pow(k * 0.2, 2), h - 0.00064))
      weights.push(id)
    }
    if (points.length < 5) continue
    const tone = color(0x87705d, r(0.87, 1.37))
    for (let k = 0; k < 2; k++) {
      const line = points.map((p) => p.clone().add(at(0, k * 0.0013, 0)))
      const radii = line.map((p, j) => 0.00047 + 0.00088 * Math.sin((j * Math.PI) / (line.length - 1)))
      g.cord(line, radii, k ? tone.clone().multiplyScalar(1.34) : tone, 4)
      for (const id of weights) for (let f = 0; f < 4; f++) ids.push(id)
    }
  }
}
function shell(s, g, ids, r) {
  // Nine flexible transverse bands carry small, closely spaced ossicles.
  for (let i = 0; i < 9; i++) {
    const z = -0.063 + i * 0.024
    const slice = section(s, 2, z)
    const mid = 0.609 * s.size.y
    for (let j = -13; j <= 13; j++) {
      const a = j * 0.114
      const { dist, u, v } = slice.radial(a, mid)
      if (!dist) continue
      const p = at(u * dist, mid + v * dist, z)
      const c = color(0x836849, r(0.67, 1.11))
      const h = 0.116 * dist
      g.ellipsoid(
        p.clone().addScaledVector(at(u, v, 0), -0.0021),
        at(0.42 * h, 0.0033, 0.0081),
        c,
        new T.Euler(0, 0, -a),
        7,
        4,
      )
    }
  }
}
function osteoderms(s, g, ids, r) {
  // Paired rows over the trunk taper towards the tail. Each raised keel
  // is attached to the nearest dorsal joint rather than a world-space line.
  for (let i = 0; i < 25; i++) {
    const z = -0.235 + i * 0.02
    const center = (0.126 + 0.24 * z - 0.392 * z * z) * s.size.x
    const slice = section(s, 2, z)
    const width = z < -0.071 ? 1 : 3
    for (let j = -width; j <= width; j++) {
      const step = 0.017 + 0.003 * Math.cos(21 * z)
      const x = center + step * j
      const { h, id } = slice.front(x)
      if (h < 0.078 || id === undefined) continue
      const { h: a } = slice.front(x - 0.006),
        { h: b } = slice.front(x + 0.006)
      if (Math.min(a, b) < 0.067) continue
      const main = Math.abs(j) < 2
      const height = (main ? 0.0059 : 0.0034) * r(0.74, 1.11)
      const c = color(0x252731, r(0.73, 1.18))
      const lean = Math.atan2(b - a, 0.012)
      const rot = new T.Euler(0, 0, lean)
      const p = at(x, h - 0.0011, z)
      const width = step * 0.429
      // A broad shield with a narrow longitudinal keel and a trailing point.
      const corners = [
        [-1, -0.068, -0.56],
        [0, 0.14, -0.69],
        [1, -0.068, -0.56],
        [0.95, -0.023, 0.37],
        [0, 0.14, 0.53],
        [-0.95, -0.023, 0.37],
        [0, 1, -0.31],
        [0, 0.56, 0.26],
      ]
      const base = g.pos.length / 3
      for (const [u, v, w] of corners) {
        const q = at(u * width, v * height, w * 0.017)
          .applyEuler(rot)
          .add(p)
        g.vertex(q, c.clone().multiplyScalar(0.92 + 0.42 * v))
      }
      for (const k of [0, 6, 1, 1, 6, 2, 2, 6, 3, 3, 6, 7, 3, 7, 4, 4, 7, 5, 5, 7, 6, 5, 6, 0])
        g.face.push(base + k)
      while (ids.length * 3 < g.pos.length) ids.push(id)
    }
  }
}
const make = { alligator: osteoderms, asian: trunk, armadillo: shell }
export function plates(s, id) {
  const fn = make[id]
  if (!fn) return null
  const g = new Forms(),
    joints = []
  fn(s, g, joints, dice(96425))
  return g.pos.length ? s.project(g, joints) : null
}
