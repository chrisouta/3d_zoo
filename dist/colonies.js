import * as T from './three.module.min.js'
import { v, TAU, PI, rng, geometry, matrix, instances, lite, smooth, mix, mesh } from './space.js'
import { Anatomy } from './anatomy.js'
import { underwater } from './caustic.js'

// Accretion along a radial growth edge. The cupped plates and sponge chimneys
// share a triangle strip, but have different sections and different openings.
function skeleton(type, seed) {
  const r = rng(seed),
    n = lite ? 24 : 48,
    p = [],
    c = [],
    ix = [],
    u = []
  const sponge = type === 1
  const section = sponge
    ? [
        [0.21, 0, 0.26],
        [0.27, 0.16, 0.5],
        [0.275, 0.58, 0.82],
        [0.31, 0.92, 1],
        [0.306, 1, 1.54],
        [0.243, 1, 1.79],
        [0.22, 0.941, 0.52],
        [0.178, 0.67, 0.124],
        [0.0002, 0.634, 0.043],
      ]
    : [
        [0.013, 0, 0.19],
        [0.36, 0.164, 0.31],
        [0.78, 0.247, 0.64],
        [0.99, 0.38, 0.81],
        [1, 0.42, 1.27],
        [0.976, 0.433, 1.72],
        [0.86, 0.341, 0.94],
        [0.72, 0.31, 0.84],
        [0.5, 0.291, 0.81],
        [0.31, 0.268, 0.67],
        [0.18, 0.26, 0.711],
        [0.0001, 0.32, 0.819],
      ]
  let a = r(0, 9),
    d = r(0.38, 1.78)
  for (let [j, [rad, h, l]] of section.entries())
    for (let k = 0; k < n; k++) {
      let t = (TAU * k) / n
      const relief =
        (0.09 * Math.cos(4 * t + a) +
          0.06 * Math.sin(9 * t - a) +
          0.034 * Math.cos(17 * t + d) +
          0.04 * Math.cos(2 * t)) *
        rad
      let s = rad + relief * 0.69
      p.push(
        Math.cos(t) * s + (sponge ? 0.263 * h * h : 0),
        h + relief * (sponge ? 0.66 : 1.016),
        Math.sin(t) * s,
      )
      let tip = sponge ? j === 4 || j === 5 : j === 5
      let v = l * (1 + 0.13 * Math.sin(12 * t + 0.73 * j) + 0.06 * Math.sin(33 * t))
      c.push(v, v * (tip ? 1.64 : 1), v * (tip ? 1.87 : 0.95))
      u.push(k / n, h)
      if (j) {
        let i = j * n + k,
          m = j * n + ((k + 1) % n)
        ix.push(i - n, i, m - n, m - n, i, m)
      }
    }
  return geometry({ p, c, ix, u })
}
function growingTips(type, seed) {
  const r = rng(seed),
    b = new Anatomy(null),
    mat = 1
  const flat = type === 3,
    levels = lite ? 3 : 4
  function branch(a, dir, length, w, level) {
    let end = a.clone().addScaledVector(dir, length)
    const val = mix(0.39, 1.25, (levels - level) / levels)
    const tint = new T.Color(val, val * (level ? 0.91 : 1.36), val * (level ? 0.84 : 1.36))
    b.shaft(mat, tint, a, end, w, w * 0.69, 0, 6)
    if (!level) return
    const az = r(0, TAU)
    const shoots = flat ? 2 : level > 2 ? 3 : 2
    for (let j = 0; j < shoots; j++) {
      let theta = az + (TAU * j) / shoots
      let change = flat
        ? v((j ? 1 : -1) * r(0.26, 1.086), r(0.046, 0.64), r(-0.147, 0.147))
        : v(0.83 * Math.cos(theta), r(0.11, 0.73), 0.83 * Math.sin(theta))
      let nd = dir.clone().multiplyScalar(0.84).add(change).normalize()
      if (nd.y < 0.15) nd.y += 0.262
      let origin = j ? end : end.clone().lerp(a, 0.21)
      branch(origin, nd, length * r(0.58, 0.914), w * r(0.574, 0.831), level - 1)
    }
  }
  for (let side of [-1, 0, 1])
    branch(
      v(),
      v(side * 0.736, 1, flat ? 0.005 : side * r(-1, 1)).normalize(),
      0.32,
      flat ? 0.032 : 0.041,
      levels,
    )
  const g = geometry(b.buffers(mat))
  return g
}
const prototypes = new Map()
function colonyMesh(type) {
  if (!prototypes.has(type)) {
    let g = type < 2 ? skeleton(type, 392112 + type) : growingTips(type, 4631 + type)
    g.userData.shared = true
    prototypes.set(type, g)
  }
  return prototypes.get(type)
}
const palette = [
  0xc47a4e, 0xd29e8b, 0xbdaf7b, 0xa87595, 0x879cb2, 0x935f75, 0x928651, 0xc48b62, 0xe6a08e, 0x99604e,
  0xaf7963,
]
function polyp() {
  const mat = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.71, side: T.DoubleSide })
  mat.onBeforeCompile = (s) => {
    s.vertexShader =
      'varying vec3 reefPt;\n' +
      s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nreefPt=position;')
    s.fragmentShader =
      'varying vec3 reefPt;\n' +
      s.fragmentShader.replace(
        '#include <normal_fragment_maps>',
        `
     #include <normal_fragment_maps>
     vec3 grid=reefPt*86.;
     vec3 cell=sin(grid+2.*sin(grid.yzx*1.3));
     float fleck=.45+.24*dot(cell,vec3(.6,1.,.7));
     diffuseColor.rgb*=.74+.56*fleck;
     normal=normalize(normal+.165*cell);
     totalEmissiveRadiance+=diffuseColor.rgb*vec3(.236,.086,.056);
   `,
      )
  }
  return underwater(mat, false, 1.15, 1.07)
}
export function partitions(root, seed) {
  const r = rng(seed * 37 + 9812),
    items = [[], [], [], []]
  function grow(x, y, z, s, form, tilt = 0) {
    const n = form === 0 ? r(3, 8) : form === 1 ? r(3, 6) : form === 2 ? r(2, 5) : 2
    const paint = new T.Color(palette[Math.floor(r(0, palette.length))]).multiplyScalar(r(1.12, 2.09))
    let a = r(-0.67, 0.67)
    for (let j = 0; j < n; j++) {
      let t = 2.39996 * j
      let rad = s * (form === 0 ? 0.224 : form === 1 ? 0.31 : 0.427) * Math.sqrt(j / n)
      const k =
        s *
        (form === 0
          ? 0.693 * (1 - (j / n) * 0.64)
          : form === 3
            ? r(0.53, 1.19)
            : form === 1
              ? r(0.28, 0.592)
              : r(0.37, 0.77))
      const h = y + (form === 0 ? s * (0.124 * j - 0.074) : -0.031)
      let az = form === 3 ? a + r(-0.41, 0.41) : t
      let c = paint.clone().multiplyScalar(r(0.65, 1.41))
      items[form].push([
        matrix(
          x + Math.sin(t) * rad,
          h,
          z + Math.cos(t) * rad,
          k * r(0.72, 1.23),
          k,
          k * r(0.85, 1.12),
          az,
          tilt + r(-0.19, 0.25),
          r(-0.12, 0.12),
        ),
        c,
      ])
    }
  }
  function finish() {
    const mat = polyp()
    for (let [type, q] of items.entries()) {
      if (!q.length) continue
      const batch = instances(root, colonyMesh(type), mat, q, false, true)
      batch.userData.nursery = true
    }
  }
  return { grow, finish }
}
export function reefFront(root, bed, nursery, seed, small, floor) {
  const r = rng(11571 + seed)
  const polyps = partitions(root, seed)
  const N = small ? 3 : lite ? 13 : 27
  for (let j = 0; j < N; j++) {
    let x = small ? (j % 2 ? 1 : -1) * r(0.67, 1.77) : r(-30, 30)
    let z = small ? -r(0.78, 1.67) : -r(1.84, 6.37)
    if (!small && j < 8) {
      z = -r(1.99, 3.16)
    }
    if (!small && j < 11) {
      x = [-18.27, -17.37, -16.43, -15.36, -14.61, -13, -12.59, -12.13, -11, -10.01, -9][j]
      z = [-1.61, -2.96, -2.83, -3.48, -3.94, -3.74, -2.74, -3.32, -3.71, -2.52, -1.73][j]
    }
    let width = small ? r(0.27, 0.56) : r(0.71, 1.78)
    let top = small ? floor + r(0.12, 0.38) : r(0.13, 1.7)
    if (!small && Math.abs(x + 13.66) < 4.1 && z > -3.04) top = r(0.03, 0.68)
    if (!small && j < 11) {
      top = [0.73, 1.32, 0.92, 0.64, 0.57, 0.44, 0.71, 0.73, 1.22, 0.6, 0.73][j]
      width = r(1.18, 1.62)
    }
    if (!small && Math.abs(x - 5) < 2.2) top = Math.min(top, 0.63)
    if (!small && Math.abs(x - 15) < 9) top = Math.min(top, 0.54)
    let y = bed(x, z)
    let dy = top - y
    nursery.rock(
      j % 2 ? 'stone' : 'flint',
      x,
      y + dy * 0.387,
      z,
      width * 1.95,
      dy * 1.2,
      width * 1.39,
      r(0, TAU),
      new T.Color(0.761, 0.834, 0.977),
      r(-0.07, 0.14),
      r(-0.22, 0.22),
      j % 3,
      false,
    )
    // The structure grows on ledges, leaving the upper part of the water column open.
    for (let k = 0; k < (small ? 3 : lite ? 4 : 8); k++) {
      const depth = k % 2 === 0 ? 0.22 : 0.63
      let a = r(-1.459, 1.459)
      let X = x + width * Math.sin(a) * depth,
        Z = z + width * Math.cos(a) * depth * 0.91
      const h = top - dy * (k % 2 ? r(0.14, 0.36) : r(0.021, 0.124))
      const size = width * r(0.276, 0.73)
      polyps.grow(X, h, Z, size, (k + Math.floor(x * x)) % 4, r(-0.19, 0.19))
    }
  }
  polyps.finish()
}
export function backwater(root, bed, nursery, seed) {
  const r = rng(1435 + seed),
    bits = new T.IcosahedronGeometry(0.5, 1)
  const pebbles = new T.MeshStandardMaterial({ roughness: 0.8, vertexColors: false })
  const items = []
  for (let j = 0; j < 34; j++) {
    let x = r(-31, 31),
      z = -r(1.4, 9.6),
      h = bed(x, z)
    if (z > -4.15) z = -r(4.25, 9.6)
    let s = r(0.52, 1.8)
    nursery.rock(
      j % 3 ? 'branches' : 'trunk',
      x,
      h + 0.56 * s,
      z,
      s * 3.21,
      s * 1.74,
      s * 1.37,
      r(-1.02, 1.03),
      0xd4bea1,
      r(-0.2, 0.24),
      r(-0.14, 0.29),
      0,
      false,
    )
    for (let k = 0; k < 9; k++) {
      let X = x + r(-2, 2),
        Z = z + r(-0.81, 0.81),
        t = r(0.13, 1.12)
      items.push([
        matrix(X, bed(X, Z) + 0.105 * t, Z, t * 1.39, t, t * 1.06, r(0, TAU)),
        new T.Color(0.26, 0.216, 0.123).multiplyScalar(r(0.75, 1.67)),
      ])
    }
  }
  underwater(pebbles, true, 0.73, 1.2)
  instances(root, bits, pebbles, items, false, true)
}
