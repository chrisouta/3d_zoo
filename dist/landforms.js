// Additional anatomy is built in the same bind space as the animal. Each
// batch has a single material and draw call, including all its individual barbs.
import * as T from './three.module.min.js'
export const at = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z)
export const TAU = 2 * Math.PI
export const mix = (a, b, t) => a + (b - a) * t
export const clamp = (t) => Math.max(0, Math.min(1, t))
export const color = (c, gain = 1) => new T.Color(c).multiplyScalar(gain)
export function dice(seed) {
  return (a = 0, b = 1) => mix(a, b, (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296)
}

const curve = (a, b, c, d, t) =>
  b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)))
function section(rows, t) {
  const i = Math.min(Math.floor(t), rows.length - 2)
  const [a, b, c, d] = [
    rows[Math.max(i - 1, 0)],
    rows[i],
    rows[i + 1],
    rows[Math.min(i + 2, rows.length - 1)],
  ]
  return b.map((v, j) => curve(a[j], v, c[j], d[j], t - i))
}
const flat = at(0, 0, 0)
export class Forms {
  constructor() {
    this.pos = []
    this.tint = []
    this.face = []
    this.uv = []
    this.norm = []
  }
  vertex(p, c, u = 0, v = 0, n = flat) {
    const i = this.pos.length / 3
    this.pos.push(p.x, p.y, p.z)
    this.tint.push(c.r, c.g, c.b)
    this.uv.push(u, v)
    this.norm.push(n.x, n.y, n.z)
    return i
  }
  quad(a, b, c, d) {
    this.face.push(a, b, d, b, c, d)
  }
  // Loft a series of elliptical cross sections. Rows are longitudinal station,
  // centre height (or depth), horizontal radius, second radius and lateral offset.
  loft(axis, rows, paint, sides = 20, between = 3, sculpt = null) {
    const vertical = axis === 'y',
      steps = (rows.length - 1) * between
    let base = this.pos.length / 3
    for (let j = 0; j <= steps; j++) {
      let [station, mid, w, h, x = 0] = section(rows, j / between)
      w = Math.max(w, 0.00006)
      h = Math.max(h, 0.00006)
      for (let k = 0; k < sides; k++) {
        let a = (k * TAU) / sides
        const p = vertical
          ? at(x + w * Math.cos(a), station, mid - h * Math.sin(a))
          : at(x + w * Math.cos(a), mid + h * Math.sin(a), station)
        if (sculpt) sculpt(p, a, j / steps)
        const c = paint.isColor ? paint : paint(p, a, j / steps)
        this.vertex(p, c, k / sides, j / steps)
        if (j) {
          const u = base + (j - 1) * sides + k,
            v = base + (j - 1) * sides + ((k + 1) % sides)
          this.quad(u, v, v + sides, u + sides)
        }
      }
    }
    for (let k = 1; k < sides - 1; k++) {
      const end = base + steps * sides
      this.face.push(base, base + k + 1, base + k, end, end + k, end + k + 1)
    }
  }
  ellipsoid(center, scale, c, rot = null, n = 12, m = 8) {
    const base = this.pos.length / 3
    for (let j = 0; j <= m; j++)
      for (let k = 0; k < n; k++) {
        const a = (j / m - 0.5) * Math.PI,
          b = (k * TAU) / n
        const p = at(Math.cos(a) * Math.cos(b), Math.sin(a), -Math.cos(a) * Math.sin(b))
        const normal = p.clone().divide(scale).normalize()
        p.multiply(scale)
        if (rot) {
          p.applyEuler(rot)
          normal.applyEuler(rot)
        }
        this.vertex(p.add(center), c, k / n, j / m, normal)
        if (j) {
          const u = base + (j - 1) * n + k,
            v = base + (j - 1) * n + ((k + 1) % n)
          this.quad(u, v, v + n, u + n)
        }
      }
  }
  // Parallel-transport the section to avoid a twist where the strand turns.
  cord(points, radii, c, sides = 6) {
    let u = at(1, 0, 0)
    const start = this.pos.length / 3
    for (let i = 0; i < points.length; i++) {
      let d = points[Math.min(i + 1, points.length - 1)]
        .clone()
        .sub(points[Math.max(0, i - 1)])
        .normalize()
      if (i === 0 && Math.abs(u.dot(d)) > 0.88) u = at(0, 0, 1)
      const v = d.clone().cross(u).normalize()
      u = v.clone().cross(d).normalize()
      for (let k = 0; k < sides; k++) {
        const a = (TAU * k) / sides
        const p = u.clone().multiplyScalar(Math.cos(a)).addScaledVector(v, Math.sin(a))
        this.vertex(
          points[i].clone().addScaledVector(p, radii[i]),
          Array.isArray(c) ? c[i] : c,
          k / sides,
          i / (points.length - 1),
          p,
        )
        if (i) {
          const x = start + (i - 1) * sides + k,
            y = start + (i - 1) * sides + ((k + 1) % sides)
          this.quad(x, y, y + sides, x + sides)
        }
      }
    }
  }
  // Curved shaft with a folded vane. Partial vertex normals allow a soft
  // silhouette with a definite central ridge instead of crossing flat planes.
  vane(start, end, bend, n, width, shade, tile = 0, steps = 4, fold = 0.11) {
    const across = end.clone().sub(start).cross(n).normalize()
    n = across.clone().cross(end.clone().sub(start)).normalize()
    const base = this.pos.length / 3
    for (let i = 0; i <= steps; i++) {
      const t = i / steps
      const center = start
        .clone()
        .lerp(end, t)
        .addScaledVector(bend, t * (1 - t) * 4)
      const g = shade.clone().multiplyScalar(0.64 + 0.46 * t)
      for (let k = -1; k <= 1; k++) {
        const pos = center
          .clone()
          .addScaledVector(across, width * k)
          .addScaledVector(n, -Math.abs(k) * fold * width)
        const normal = n
          .clone()
          .addScaledVector(across, k * fold * 2)
          .normalize()
        this.vertex(
          pos,
          g,
          ((tile % 4) + 0.5 + 0.484 * k) / 4,
          (Math.floor(tile / 4) + 0.007 + 0.986 * t) / 4,
          normal,
        )
        if (i && k < 1) {
          const j = base + (i - 1) * 3 + k + 1
          this.quad(j, j + 1, j + 4, j + 3)
        }
      }
    }
  }
  geometry(authored = false) {
    const geo = new T.BufferGeometry()
    geo.setAttribute('position', new T.Float32BufferAttribute(this.pos, 3))
    geo.setAttribute('color', new T.Float32BufferAttribute(this.tint, 3))
    geo.setAttribute('uv', new T.Float32BufferAttribute(this.uv, 2))
    geo.setIndex(this.face)
    if (authored) {
      geo.setAttribute('normal', new T.Float32BufferAttribute(this.norm, 3))
      geo.computeBoundingSphere()
      return geo
    }
    geo.computeVertexNormals()
    const array = geo.attributes.normal.array
    for (let k = 0; k < array.length; k += 3)
      if (this.norm[k] || this.norm[k + 1] || this.norm[k + 2]) {
        array[k] = this.norm[k]
        array[k + 1] = this.norm[k + 1]
        array[k + 2] = this.norm[k + 2]
      }
    geo.computeBoundingSphere()
    return geo
  }
}

let atlas
// A shaft and hundreds of curved, variably spaced barbs. The first row
// is loose ostrich plumage, followed by down, folded feathers and fur.
export function plumeAtlas() {
  if (atlas) return atlas
  const canvas = document.createElement('canvas'),
    s = 256
  canvas.width = canvas.height = s * 4
  const c = canvas.getContext('2d')
  const r = dice(63521)
  c.lineCap = 'round'
  for (let i = 0; i < 16; i++) {
    c.save()
    c.translate(s * (i % 4), s * (3 - Math.floor(i / 4)))
    c.beginPath()
    c.rect(1, 1, s - 2, s - 2)
    c.clip()
    const kind = Math.floor(i / 4)
    const gray = (v, a) => 'rgba(' + [v, v, v, a] + ')'
    if (kind === 3) {
      for (let n = 0; n < 233; n++) {
        const x = r(5, 251),
          z = r(-14, 14),
          h = r(6, 127)
        c.beginPath()
        c.moveTo(x, 254)
        c.quadraticCurveTo(x + r(-21, 21), mix(244, h, 0.51), 128 + (x - 128) * r(0.52, 1.05) + z, h)
        c.strokeStyle = gray(Math.floor(r(160, 255)), r(0.45, 0.99))
        c.lineWidth = r(0.75, 2.4)
        c.stroke()
      }
      c.restore()
      continue
    }
    const dense = kind === 2
    const down = kind === 1
    const n = dense ? 260 : down ? 138 : 99
    const spread = r(0.86, 1)
    const twist = r(-5, 5)
    for (let k = 0; k < n; k++)
      for (let dir of [-1, 1]) {
        const t = k / n
        const range = dense
          ? 0.08 + 0.91 * Math.pow(t, 0.68)
          : 0.09 + 0.912 * Math.pow(t, down ? 0.51 : 0.726)
        const broad = spread * Math.pow(Math.sin(Math.PI * range), dense ? 0.405 : 0.527)
        const split = Math.pow(Math.max(0, Math.sin(k * 0.148 + i) + 0.09), 9)
        const width =
          dir * 107 * broad * (1 - (dense ? 0.022 : 0.046) * split) * r(dense ? 0.973 : 0.4, 1.038)
        const x = 128 + twist * t
        const endY = 251 - 243 * range + r(dense ? -1 : -25, dense ? 1 : 11)
        c.beginPath()
        c.moveTo(x, 251 - t * 231)
        c.bezierCurveTo(
          x + width * 0.59,
          257 - t * 238 - 37 * broad,
          x + width * (dense ? 0.87 : 1.04),
          endY + 9 + r(-12, 10),
          x + width,
          endY,
        )
        const value = Math.floor(r(178, 254))
        c.strokeStyle = gray(value, r(dense ? 0.88 : 0.51, 1))
        c.lineWidth = dense ? r(1.43, 2.1) : r(0.85, 1.93)
        c.stroke()
      }
    c.strokeStyle = gray(245, 0.91)
    c.lineWidth = dense ? 2.36 : 1.1
    c.beginPath()
    c.moveTo(128, 251)
    c.lineTo(128 + twist, 11)
    c.stroke()
    c.restore()
  }
  atlas = new T.CanvasTexture(canvas)
  atlas.anisotropy = 4
  return atlas
}
