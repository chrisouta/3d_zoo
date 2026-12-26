import { PI, TAU, Build, group, surface, v, mix, matrix, geometry, mesh } from './space.js'
import { finishes, panel } from './promenade.js'
import { hamlets, HUB, deckLevel, pointOn } from './delta.js'

// A portal is seen from both directions. Each profile is drawn in a plane
// normal to the tangent of the approach. Positive local Z faces the visitor.
const approach = { WA: [0, 0.61], WL: [1, 0.62], WR: [2, 0.66], trail17: [3, 0.097], WU: [4, 0.58] }
export function districtGate(root, path) {
  const entrance = approach[path.id]
  if (!entrance) return
  const [k, fraction] = entrance,
    d = path.length * fraction
  const [x, z, height] = pointOn(path, d),
    [tx, tz] = pointOn(path, d + 1.23)
  const h = deckLevel(path, d, height)
  const place = group(root, x, h, z, Math.atan2(x - tx, z - tz))
  const site = hamlets[k],
    b = new Build(place)
  const { black, white, oak, gold, cap, iron, trim } = finishes()
  const bone = surface(
    'travertine',
    [0xc28145, 0xc3b7ab, 0x84917c, 0xe6d6b7, 0xb7c9c6][k],
    1.54,
    0.71,
    0.13,
    0.376,
  )
  const cedar = surface(
    k === 3 ? 'bronze' : 'wood_dark',
    [0xe0bb99, 0xbfceba, 0xb2996a, 0xc08d50, 0x91b6b5][k],
    1.38,
    0.42,
    k === 3 ? 0.46 : 0,
    0.321,
  )
  const skin = surface(
    k === 0 ? 'bark' : 'roof_metal',
    [0xcf8246, 0x477084, 0x4e8365, 0x5d9c8b, 0x5698b2][k],
    1.01,
    0.428,
    0.21,
    0.23,
  ).clone()
  const frame = surface(null, [0x723619, 0x375364, 0x25543f, 0x68513a, 0x105769][k], 1, 0.42, 0.219)
  // Twin piers leave the whole width of the deck clear, even on the curved bridge.
  const span = path.r + 0.692
  for (let side of [-1, 1]) {
    const X = side * span
    for (let n = 0; n < 4; n++) {
      const radius = 1.006 - 0.083 * n
      b.box(bone, X, -0.664 + n * 0.471, 0, radius, 0.459, 1.9 - 0.062 * n)
    }
    for (let s of [-1, 1]) {
      let Z = s * 0.488
      b.pole(cedar, v(X, 0.97, Z), v(X, 4.405, Z), 0.226)
      for (let [y, r, d] of [
        [1.14, 0.281, 0.261],
        [1.317, 0.252, 0.045],
        [3.581, 0.272, 0.052],
        [4.072, 0.281, 0.31],
      ])
        b.pole(y > 1.31 && y < 4 ? gold : iron, v(X, y, Z), v(X, y + d, Z), r)
      b.pole(cedar, v(X, 2.978, Z), v(X * 0.586, 4.196, Z), 0.089)
      b.pole(gold, v(X, 3.376, Z), v(X * 0.776, 4.181, Z), 0.063)
      b.box(iron, X, 2.753, s * 0.724, 0.274, 0.158, 0.33)
      b.box(gold, X, 2.374, s * 0.854, 0.063, 0.758, 0.06)
      b.box(white, X, 2.361, s * 0.862, 0.196, 0.592, 0.198)
      b.box(black, X, 2.031, s * 0.874, 0.273, 0.069, 0.28)
      b.box(gold, X, 1.97, s * 0.874, 0.203, 0.037, 0.207)
      if (s === 1) b.box(cedar, X, 4.192, 0, 0.382, 0.246, 2.712)
    }
    b.box(frame, X, 2.547, 0, 0.291, 2.729, 0.784)
    for (let j = -2; j <= 2; j++) b.box(gold, X - side * 0.155, 2.677, j * 0.104, 0.027, 2.263, 0.029)
  }
  // Five roof sections evoke strata, a ridgeline, a leaf, a glass barrel and waves.
  function profile(u, t) {
    const a = Math.abs(u),
      e = 1 - t * t
    return [
      4.77 - 0.439 * a + 0.137 * e,
      6.222 - 1.752 * a + 0.141 * e,
      4.473 + 0.99 * a * a + 0.587 * e + 0.116 * Math.cos(8.7 * a),
      4.397 + 1.584 * Math.sqrt(Math.max(0, 1 - a * a)) + 0.057 * e,
      4.93 + 0.491 * Math.cos(PI * u * 1.73 + 0.514) + 0.203 * e,
    ][k]
  }
  function roof(u, t, offset = 0) {
    return v(u * (span + 1.015), profile(u, t) + offset, t * (k === 2 ? 1.179 + 0.633 * (1 - u * u) : 1.412))
  }
  const p = [],
    ix = [],
    uv = []
  const nx = 36,
    nz = 8
  for (let j = 0; j <= nx; j++)
    for (let n = 0; n <= nz; n++) {
      const a = p.length / 3,
        pt = roof((j * 2) / nx - 1, (n * 2) / nz - 1)
      p.push(...pt.toArray())
      uv.push((j / nx) * 5, (n / nz) * 1.92)
      if (j && n) ix.push(a - nz - 2, a - nz - 1, a - 1, a - 1, a - nz - 1, a)
      if (j && (n === 0 || n === nz)) {
        let u = (j * 2) / nx - 1,
          t = (n * 2) / nz - 1
        for (let [y, mat, w] of [
          [-0.082, cedar, 0.11],
          [0.021, gold, 0.042],
        ]) {
          b.pole(mat, roof(u, t, y), roof(u - 2 / nx, t, y), w)
        }
      }
      if (n && j % 3 === 0) {
        let u = (j * 2) / nx - 1,
          t = (n * 2) / nz - 1
        b.pole(k === 3 ? gold : cedar, roof(u, t, -0.03), roof(u, t - 2 / nz, -0.03), 0.058)
      }
    }
  skin.side = 2
  mesh(place, geometry({ p, ix, u: uv }), skin)
  for (let s of [-1, 1]) {
    b.box(cedar, 0, 4.146, s * 0.612, span * 2 + 0.72, 0.234, 0.195)
    b.box(gold, 0, 4.271, s * 0.619, span * 2 + 0.821, 0.048, 0.224)
    for (let j = -6; j <= 6; j++) {
      const q = roof(j / 8, s * 0.44),
        rise = q.y - 4.1
      b.box(cedar, q.x, q.y - 0.5 * rise, q.z, 0.074, rise, 0.079)
    }
  }
  b.box(frame, 0, 3.578, 0, 3.59, 0.884, 0.21)
  b.box(gold, 0, 3.118, 0, 3.68, 0.041, 0.269)
  for (let s of [-1, 1]) {
    const name =
      s === 1 ? site.name : k === 3 ? hamlets[2].name : ['湖心导览亭', 'Lake Pavilion', '湖の案内所']
    const code = s === 1 ? String.fromCharCode(65 + k) : k === 3 ? 'C' : 'W'
    panel(
      place,
      3.56,
      0.848,
      0,
      3.583,
      0.11 * s,
      s === 1 ? 0 : PI,
      0,
      (ctx, l, w, h) => {
        ctx.fillStyle = s === 1 ? site.tone : '#1e4238'
        ctx.fillRect(0, 0, w, h)
        ctx.lineWidth = 3
        ctx.strokeStyle = '#e7c992'
        ctx.strokeRect(12, 12, w - 24, h - 24)
        ctx.fillStyle = '#ffe2ad'
        ctx.textAlign = 'center'
        ctx.font = '135px Marcellus'
        ctx.fillText(code, 139, 169)
        ctx.fillRect(248, 48, 3, h - 96)
        ctx.font = '83px Marcellus,"Noto Serif SC","Noto Serif JP",serif'
        ctx.fillStyle = '#fffae9'
        ctx.fillText(name[l], 626, 123, 679)
        ctx.fillStyle = '#ffe2ad'
        ctx.font = '39px Marcellus,"Noto Sans SC",sans-serif'
        ctx.fillText(name[l === 1 ? 0 : 1], 626, 195, 642)
      },
      'zone-' + (s === 1 ? site.lead : k === 3 ? 4 : HUB),
      true,
    )
  }
  b.finish(true, true)
}
