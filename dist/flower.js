import * as T from './three.module.min.js'
import { TAU, v, lite, geometry, surface, matrix, smooth } from './space.js'

// Ray florets have a folded trough, a fine vein relief and a split, curled tip.
function ray(r) {
  let p = [],
    ix = [],
    c = [],
    u = []
  const A = 26,
    B = 14
  const curve = r(-0.046, 0.065),
    curl = r(-0.077, 0.082),
    wink = r(-0.046, 0.119)
  for (let i = 0; i <= A; i++)
    for (let j = 0; j <= B; j++) {
      const t = i / A,
        s = (j / B) * 2 - 1
      const reach = 0.156 + 0.709 * t + 0.074 * (1 - s * s) * t * t + 0.016 * t ** 8 * Math.sin(11 * s)
      const half = 0.136 * Math.pow(Math.sin(Math.PI * 0.88 * t), 0.6) * (0.58 + 0.82 * t)
      let h = -0.022 + 0.136 * Math.sin(t * 2.2) + curl * t * t + wink * t * t * t
      h += 0.052 * s * s * t + 0.0061 * Math.sin(s * 9.86 + curve) * Math.sin(t * 2.917)
      h -= 0.012 * Math.sin(t * 5 + s) * s * t
      p.push(half * s + curve * t * t, h, reach)
      u.push((s + 1) * 0.5, t)
      const cast = 0.39 + 0.61 * smooth(0.102, 0.783, t)
      let tone = cast + 0.086 * Math.cos(15 * s + 0.76 * t) * t - 0.079 * Math.sin(13.7 * t + 5 * s)
      c.push(0.36 + 0.64 * cast, tone * (0.46 + 0.47 * cast), tone * (0.1 + 0.74 * cast))
      if (i && j) {
        let k = i * (B + 1) + j
        ix.push(k - B - 2, k - 1, k - B - 1, k - 1, k, k - B - 1)
      }
    }
  return geometry({ p, ix, u, c })
}

function floret() {
  let p = [],
    ix = [],
    c = [],
    u = []
  const A = 7,
    B = 15
  for (let i = 0; i <= A; i++)
    for (let j = 0; j <= B; j++) {
      const t = i / A,
        a = (TAU * j) / B,
        r = 0.57 + 0.34 * t + 0.23 * t * t * Math.sin(5 * a) + 0.34 * t ** 5
      p.push(Math.sin(a) * r, t + t ** 3 * 0.156 * Math.sin(5 * a), Math.cos(a) * r)
      c.push(0.166 + t * 0.827, 0.084 + 0.816 * t * t, 0.062 + 0.66 * t * t)
      u.push(j / B, t)
      if (i && j) {
        let k = i * (B + 1) + j
        ix.push(k - B - 2, k - B - 1, k - 1, k - 1, k - B - 1, k)
      }
    }
  return geometry({ p, ix, c, u })
}
export function inflorescence(b, x, y, z, size, sunflower, r) {
  const petal = new T.MeshStandardMaterial({ side: T.DoubleSide, vertexColors: true, roughness: 0.56 })
  const cases = Array.from({ length: 6 }, () => ray(r))
  const amber = surface(null, 0xa25015, 1, 0.752)
  const density = lite ? 138 : 286
  const centre = new T.SphereGeometry(1, 32, 18)
  // A broad receptacle supports the tarsi of a resting insect. The core
  // and the ring of disc florets follow the same flattened crown.
  const positions = centre.attributes.position
  for (let i = 0; i < positions.count; i++) {
    const up = positions.getY(i)
    if (up > 0) positions.setY(i, Math.sqrt(1 - (1 - up * up) ** 4))
  }
  centre.computeVertexNormals()
  const colour = new T.Color(sunflower ? 0xffd344 : 0xf9c9b7)
  const base = new T.Color(0xd7a364)
  for (let j = 0; j < 2; j++) {
    const n = j === 0 ? 23 : 17
    for (let k = 0; k < n; k++) {
      const a = (k * TAU) / n + r(-0.06, 0.06)
      const length = size * (1 - j * 0.193) * r(0.924, 1.092)
      const tint = colour.clone().lerp(base, r(0, 0.37)).multiplyScalar(r(0.828, 1.118))
      b.add(
        cases[k % 6],
        petal,
        matrix(
          x,
          y + (j * 0.025 + 0.038) * size,
          z,
          length,
          length,
          length,
          a,
          r(-0.147, 0.185) - j * 0.083,
          r(-0.35, 0.35),
        ),
        tint,
      )
    }
  }
  b.add(centre, amber, matrix(x, y + 0.135 * size, z, 0.465 * size, 0.286 * size, 0.465 * size))
  const cluster = floret(),
    grain = new T.IcosahedronGeometry(1, 0)
  const pollen = surface(null, 0xf6b939, 1, 0.66)
  const w = lite ? 0.029 : 0.021
  for (let j = 0; j < density; j++) {
    const t = Math.sqrt((j + 0.2) / density),
      d = t * size * 0.439,
      a = j * 2.39996323
    const height = y + size * (0.108 + 0.234 * Math.sqrt(1 - 0.896 * t ** 8))
    const x0 = x + d * Math.sin(a),
      z0 = z + d * Math.cos(a),
      bloom = 0.593 * t
    const matrix0 = matrix(x0, height, z0, size * w, size * 0.085, size * w, a, bloom)
    const tint = new T.Color(1, r(0.379, 0.665) + 0.117 * t, r(0.023, 0.13))
    b.add(cluster, petal, matrix0, tint)
    for (let n = 0; n < (lite ? 1 : 4); n++) {
      const point = v(
        Math.sin(n * 1.73) * r(0.18, 0.57),
        r(0.923, 1.241),
        Math.cos(n * 1.73) * 0.52,
      ).applyMatrix4(matrix0)
      const s = size * r(0.005, 0.012)
      b.add(
        grain,
        pollen,
        matrix(point.x, point.y, point.z, s, s * 1.257, s, a),
        new T.Color(1, r(0.56, 1.034), r(0.207, 0.776)),
      )
    }
  }
}
