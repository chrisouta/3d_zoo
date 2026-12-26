// Vertex-painted sections and tapered guard hairs. All positions are in the
// local bind frame. A comb function sets the direction of growth on each part.
import * as T from './three.module.min.js'
import { v, lite, clamp, smooth, TAU, rng, mesh } from './space.js'
const pi = Math.PI
const { sin, cos, sqrt, abs, min, max } = Math
export const hue = (x) => new T.Color(x)

export function paint(roughness = 0.91) {
  return new T.MeshStandardMaterial({ vertexColors: true, roughness })
}
export function spline(rows, t, j) {
  let i = Math.floor(t)
  const f = t - i
  const get = (k) => rows[clamp(i + k, 0, rows.length - 1)][j]
  const a = get(-1),
    b = get(0),
    c = get(1),
    d = get(2)
  return b + 0.5 * f * (c - a + f * (2 * a - 5 * b + 4 * c - d + f * (3 * b - 3 * c + d - a)))
}
// Sample a closed loop for each cross-section. Winding is defined by the
// direction of travel along the surface, and normals are shared over the seam.
export function skin(rows, cols, fn, flip = false) {
  const pos = [],
    rgb = [],
    tex = [],
    ix = [],
    point = v(),
    c = hue(0xffffff)
  for (let i = 0; i <= rows; i++) {
    const u = i / rows
    for (let j = 0; j < cols; j++) {
      const a = (j / cols) * TAU
      fn(point, c, u, a, i, j)
      pos.push(point.x, point.y, point.z)
      rgb.push(c.r, c.g, c.b)
      tex.push(u, j / cols)
      if (!i) continue
      const k = i * cols + j,
        n = i * cols + ((j + 1) % cols)
      if (flip) ix.push(k - cols, k, n - cols, n - cols, k, n)
      else ix.push(k - cols, n - cols, k, n - cols, n, k)
    }
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  geo.setAttribute('color', new T.Float32BufferAttribute(rgb, 3))
  geo.setAttribute('uv', new T.Float32BufferAttribute(tex, 2))
  geo.setIndex(ix)
  geo.computeVertexNormals()
  return geo
}
// Stations [X, Y, Z, width radius, height radius]. One fixed transverse
// direction keeps loops from twisting at an inflection in the spine.
export function loft(keys, brush, segments = 40, rings = 40, across = v(1, 0, 0), fixedAxis) {
  const axis = v(),
    X = v(),
    Y = v(),
    o = v()
  const at = (s, t) => s.set(spline(keys, t, 0), spline(keys, t, 1), spline(keys, t, 2))
  return skin(segments, rings, (p, c, u, a, i, j) => {
    const t = u * (keys.length - 1)
    if (!j) {
      at(axis, t + 0.005)
        .sub(at(o, t - 0.005))
        .normalize()
      if (fixedAxis) axis.copy(fixedAxis)
      Y.crossVectors(axis, across).normalize()
      X.crossVectors(Y, axis).normalize()
      at(o, t)
    }
    const w = max(0.00001, spline(keys, t, 3)),
      h = max(0.00001, spline(keys, t, 4))
    p.copy(o)
      .addScaledVector(X, cos(a) * w)
      .addScaledVector(Y, sin(a) * h)
    brush(p, c, u, a, o, X, Y)
  })
}

export function furMaterial() {
  const m = paint(0.94)
  m.side = T.DoubleSide
  m.shadowSide = T.FrontSide
  m.forceSinglePass = true
  m.customProgramCacheKey = () => 'fineCoat'
  m.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader.replace(
      '#include <normal_fragment_begin>',
      `
      #include <normal_fragment_begin>
      // Both sides of a flat strand are lit by the underlying surface.
      normal *= faceDirection;
    `,
    )
  }
  return m
}
const down = v(0, -1, 0)
export function groom(
  geo,
  {
    count,
    length,
    width = length * 0.066,
    seed = 836,
    comb = (_, d) => d.copy(down),
    halo = 0.4,
    variation = 0.4,
    low = 0.36,
    follow = false,
  },
) {
  const { position, normal, color } = geo.attributes,
    idx = geo.index?.array
  const n = Math.floor((idx?.length || position.count) / 3)
  const areas = new Float64Array(n)
  const A = v(),
    B = v(),
    C = v(),
    P = v(),
    N = v(),
    D = v(),
    S = v(),
    T0 = v(),
    col = hue(0)
  const vertex = (i, k) => (idx ? idx[i * 3 + k] : i * 3 + k)
  const read = (i, k, t) => t.fromBufferAttribute(position, vertex(i, k))
  let area = 0
  for (let i = 0; i < n; i++) {
    read(i, 0, A)
    area += read(i, 1, B)
      .sub(A)
      .cross(read(i, 2, C).sub(A))
      .length()
    areas[i] = area
  }
  const random = rng(seed)
  const total = Math.max(1, Math.round(count * (lite ? low : 1)))
  const out = [],
    rgb = [],
    norm = [],
    tex = [],
    joints = [],
    weights = []
  const { uv, skinIndex, skinWeight, coatLocal } = geo.attributes
  const rest = v(),
    influences = new Map()
  for (let i = 0, j = 0; i < total; i++) {
    let sample = (area * (i + random())) / total
    while (j + 1 < n && areas[j] < sample) j++
    const a = vertex(j, 0),
      b = vertex(j, 1),
      c = vertex(j, 2)
    const v1 = sqrt(random()),
      u = 1 - v1,
      y = v1 * random(),
      z = v1 - y
    const interp = (target, attr) =>
      target
        .fromBufferAttribute(attr, a)
        .multiplyScalar(u)
        .addScaledVector(T0.fromBufferAttribute(attr, b), y)
        .addScaledVector(T0.fromBufferAttribute(attr, c), z)
    interp(P, position)
    interp(N, normal).normalize()
    if (color) {
      interp(B, color)
      col.setRGB(B.x, B.y, B.z)
    } else col.setRGB(1, 1, 1)
    if (coatLocal) interp(rest, coatLocal)
    const density = comb(P, D.set(0, 0, 0), N, col, random, j, rest)
    if (density === 0 || D.lengthSq() < 1e-12) continue
    D.normalize().addScaledVector(N, -D.dot(N))
    D.x += random(-0.17, 0.17)
    D.y += random(-0.16, 0.16)
    D.z += random(-0.18, 0.18)
    D.addScaledVector(N, halo * random(0.51, 1.28)).normalize()
    const l = length * (density ?? 1) * random(0.49, 1.23)
    const w = width * (lite ? 1.38 : 1) * random(0.44, 1.32)
    S.crossVectors(D, N).normalize()
    A.copy(P)
      .addScaledVector(N, -0.09 * l)
      .addScaledVector(S, -w)
    B.copy(P)
      .addScaledVector(N, -0.09 * l)
      .addScaledVector(S, w)
    C.copy(P).addScaledVector(D, l)
    out.push(A.x, A.y, A.z, B.x, B.y, B.z, C.x, C.y, C.z)
    N.addScaledVector(S, random(-0.15, 0.15)).addScaledVector(D, random(-0.18, 0.18)).normalize()
    if (follow && uv) {
      const U = u * uv.getX(a) + y * uv.getX(b) + z * uv.getX(c)
      const V = u * uv.getY(a) + y * uv.getY(b) + z * uv.getY(c)
      tex.push(U, V, U, V, U, V)
    }
    if (follow && skinWeight) {
      influences.clear()
      for (let node = 0; node < 3; node++) {
        const vi = node === 0 ? a : node === 1 ? b : c
        const share = node === 0 ? u : node === 1 ? y : z
        for (let k = 0; k < 4; k++) {
          const joint = skinIndex.getComponent(vi, k),
            w = share * skinWeight.getComponent(vi, k)
          if (w > 0.00001) influences.set(joint, (influences.get(joint) || 0) + w)
        }
      }
      const top = [...influences].sort((a, b) => b[1] - a[1]).slice(0, 4)
      let total = 0
      for (const row of top) total += row[1]
      for (let k = 0; k < 12; k++) {
        const p = top[k % 4]
        joints.push(p ? p[0] : 0)
        weights.push(p ? p[1] / total : 0)
      }
    }
    const bright = random(1 - variation, 1 + variation)
    for (let k = 0; k < 3; k++) {
      const t = bright * (k === 2 ? random(1.07, 1.52) : 0.891)
      rgb.push(col.r * t, col.g * t, col.b * t)
      norm.push(N.x, N.y, N.z)
    }
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(out, 3))
  g.setAttribute('normal', new T.Float32BufferAttribute(norm, 3))
  g.setAttribute('color', new T.Float32BufferAttribute(rgb, 3))
  if (tex.length) g.setAttribute('uv', new T.Float32BufferAttribute(tex, 2))
  if (weights.length) {
    g.setAttribute('skinIndex', new T.Uint16BufferAttribute(joints, 4))
    g.setAttribute('skinWeight', new T.Float32BufferAttribute(weights, 4))
  }
  return g
}

export function velvet(parent, geo, options, material = paint(), plush = furMaterial()) {
  mesh(parent, geo, material)
  const hairs = groom(geo, options)
  mesh(parent, hairs, plush, 0, 0, 0, false, true)
  return hairs
}
