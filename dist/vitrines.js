import { ripple } from './landscape.js'
import * as T from './three.module.min.js'
import {
  geometry,
  colorMap,
  PI,
  TAU,
  DEG,
  half,
  width,
  v,
  group,
  mesh,
  shade,
  lite,
  matrix,
  instances,
  rng,
  Build,
  surface,
  unlit,
  shadowMap,
} from './space.js'
import { finishes, gate, decking, panel, plaque, bench } from './promenade.js'
import { specimenCase } from './terrarium.js'
import { cases } from './cases.js'
import { catalog } from './catalog.js'
import { Nursery } from './garden.js'
import { areas } from './plan.js'
export function pool(root, mat, x, y, z, w, h, rx = -PI / 2, yaw = 0) {
  const m = mesh(root, new T.PlaneGeometry(w, h), mat, x, y, z, false, false)
  m.rotation.order = 'YXZ'
  m.rotation.set(rx, yaw, 0)
  m.renderOrder = 4
  return m
}
export function wash(color, opacity = 0.32) {
  return new T.MeshBasicMaterial({
    map: shadowMap(),
    color,
    transparent: true,
    blending: T.AdditiveBlending,
    opacity,
    depthWrite: false,
  })
}
export function exhibitPane(blue = 0xbfd8dd) {
  const glass = new T.MeshPhysicalMaterial({
    color: blue,
    metalness: 0.27,
    transparent: true,
    depthWrite: false,
    opacity: 0.039,
    roughness: 0.25,
    envMapIntensity: 0.44,
    side: T.DoubleSide,
  })
  glass.forceSinglePass = true
  return glass
}
const glass = exhibitPane()
function casework(root, i, b, unit, halo) {
  let { x, w, h, d, side, floor, id } = unit
  const { gold, black, oak, iron, white, cap, trim } = finishes()
  const casing = surface('wood_dark', 0xc6b399, 2.4, 0.6, 0.01),
    marble = surface('travertine', 0xd0c5a9, 1.45)
  const W = w + 0.19,
    H = floor + h,
    Z = 2.58 + d * 0.5,
    F = 2.58
  const z = Z * side
  const large = w > 2
  b.box(black, x, 0.073, z, W - 0.066, 0.142, d + 0.18)
  b.box(casing, x, floor * 0.5 + 0.045, z, W, floor - 0.106, d + 0.198)
  b.box(gold, x, floor - 0.076, z, W + 0.04, 0.014, d + 0.23)
  b.box(marble, x, floor - 0.023, z, W + 0.074, 0.037, d + 0.27)
  b.box(trim, x, floor - 0.003, z, W + 0.04, 0.013, d + 0.236)
  if (floor > 0.6) {
    for (let a of [-1, 1]) {
      let c = x + a * W * 0.249
      b.box(iron, c, floor * 0.52, (F - 0.103) * side, W * 0.48, floor - 0.274, 0.025)
      b.box(casing, c, floor * 0.52, (F - 0.131) * side, W * 0.448, floor - 0.312, 0.039)
      b.box(gold, x + a * 0.086, floor * 0.705, (F - 0.173) * side, 0.074, 0.018, 0.038)
    }
  }
  const f = large ? 0.049 : 0.021
  for (let s of [-1, 1]) {
    for (let end of [-1, 1]) {
      b.box(black, x + s * w * 0.5, floor + h * 0.5, z + end * d * 0.5, f, h, f)
      if (end === -side)
        b.box(gold, x + s * w * 0.5, floor + h * 0.5, z + end * (d * 0.5 + f * 0.51), f * 0.23, h, f * 0.08)
    }
    b.box(glass, x + s * 0.499 * w, floor + h * 0.5, z, 0.0034, h, d)
    if (large) b.box(black, x + s * 0.245 * w, floor + h * 0.5, F * side, 0.034, h, 0.043)
  }
  b.box(glass, x, floor + h * 0.5, F * side, w, h, 0.002)
  b.box(black, x, H + 0.064, z, W, 0.131, d + 0.156)
  b.box(gold, x, H + 0.034, z, W + 0.009, 0.009, d + 0.16)
  b.box(casing, x, H + 0.15, z, W + 0.045, 0.034, d + 0.18)
  for (let s of [-1, 1]) {
    b.box(white, x, H - 0.018, z + s * d * 0.39, w * 0.91, 0.033, 0.042)
    b.box(black, x, H - 0.047, z + s * d * 0.428, w * 0.931, 0.062, 0.021)
  }
  b.box(black, x, floor - 0.013, F * side, w + 0.074, 0.067, 0.087)
  if (large) x += Math.min(1.31, w * 0.35)
  const rack = large ? 0.914 : floor + 0.002

  for (let s of [-1, 1]) {
    b.box(black, x + s * 0.196, rack * 0.5 - 0.086, side * 2.38, 0.034, rack - 0.17, 0.045)
    b.box(gold, x + s * 0.196, 0.027, side * 2.33, 0.147, 0.052, 0.137)
  }
  plaque(root, id, x, rack, side * 2.267, side > 0 ? PI : 0, -0.701, 0.71, true, i)
  pool(root, halo, x, 0.013, side * 2.03, w * 0.48 + 1.43, 2.16)
}
function portrait(root, b, unit, i) {
  const a = catalog[unit.id],
    s = unit.side
  const x = unit.w * 0.5 + 0.986,
    z = s * 2.959,
    ang = s === 1 ? PI : 0
  const { black, gold } = finishes()
  const hi = 1.81,
    H = 1.738,
    W = 1.15
  b.box(black, x, hi, z, W + 0.047, H + 0.047, 0.071)
  b.box(gold, x, hi, z - s * 0.038, W + 0.012, H + 0.012, 0.009)
  const photo = a.photo
  const im = new Image()
  let refresh
  let imageReady = false
  const board = panel(
    root,
    W,
    H,
    x,
    hi,
    z - s * 0.05,
    ang,
    0,
    (ctx, l, w, h) => {
      ctx.fillStyle = '#f3efe3'
      ctx.fillRect(0, 0, w, h)
      const text = a[['zh', 'en', 'ja'][l]]
      if (imageReady) {
        const rectW = w - 80,
          rectH = 878,
          m = Math.max(rectW / im.naturalWidth, rectH / im.naturalHeight)
        const cw = rectW / m,
          ch = rectH / m
        ctx.drawImage(
          im,
          (im.naturalWidth - cw) / 2,
          (im.naturalHeight - ch) / 2,
          cw,
          ch,
          40,
          40,
          rectW,
          rectH,
        )
      }
      ctx.fillStyle = '#273932'
      ctx.textAlign = 'left'
      ctx.font = '71px Marcellus,"Noto Serif SC","Noto Serif JP",serif'
      ctx.fillText(text.animal, 66, 1054, w - 132)
      ctx.fillStyle = '#847244'
      ctx.font = 'italic 48px Georgia,serif'
      ctx.fillText(a.latin, 69, 1134, w - 132)
      ctx.fillStyle = '#c0b398'
      ctx.fillRect(66, 1198, w - 132, 3)
      ctx.font = '42px "Noto Sans SC","Noto Sans JP",sans-serif'
      ctx.fillStyle = '#334339'
      let line = '',
        y = 1296
      for (let word of text.ref.split(l === 1 ? ' ' : '')) {
        if (ctx.measureText(line + word).width > w - 132) {
          ctx.fillText(line, 67, y, w - 132)
          line = ''
          y += 65
        }
        line += word + (l === 1 ? ' ' : '')
      }
      ctx.fillText(line, 67, y, w - 132)
    },
    unit.id,
    true,
    lite ? 448 : 726,
  )
  if (photo) {
    im.onload = () => {
      imageReady = true
      board.userData.repaint?.()
    }
    im.src = photo.image
  }
}
const drum = new T.CylinderGeometry(1, 1, 1, 80)
const circle = new T.CircleGeometry(1, 100)
circle.userData.shared = true
for (let k = 0; k < circle.attributes.uv.count; k++) {
  const pos = circle.attributes.position
  circle.attributes.uv.setXY(k, pos.getX(k) * 13, pos.getY(k) * 13)
}
const urn = new T.CylinderGeometry(1, 0.58, 1, 20)
const floret = new T.SphereGeometry(1, 6, 4)
const petal = new T.SphereGeometry(1, 7, 5, 0, TAU, 0.12, 2.944)
for (let g of [drum, urn, floret, petal]) g.userData.shared = true
function ring(b, m, x, y, z, R, width, height, a = 0, c = TAU) {
  const n = Math.ceil((c - a) * R * 1.91)
  for (let j = 0; j < n; j++) {
    const angle = a + ((j + 0.5) * (c - a)) / n
    b.box(
      m,
      x + R * Math.cos(angle),
      y,
      z + R * Math.sin(angle),
      width,
      height,
      ((c - a) * R) / n + 0.012,
      -angle,
    )
  }
}
function flowerBeds(tree, b, X, x, y, z, r, i, scale = 1) {
  const flower = surface(null, 0xffffff, 1, 0.59)
  const pistil = surface(null, 0xeeb637)
  const stem = surface(null, 0x47611d)
  const colors =
    i === 18
      ? [0xf2c141, 0xe86853, 0xe7b1d6, 0xa181bd, 0xff8023]
      : i === 17
        ? [0xc493d7, 0xeeedf1, 0x9698c1]
        : [0xf09d41, 0xc7502c, 0xffdec1, 0xeea42f]
  const color = new T.Color(colors[Math.floor(r(0, colors.length))])
  for (let a = 0; a < (lite ? 5 : 11); a++) {
    const u = x + r(-0.46, 0.46) * scale,
      w = z + r(-0.4, 0.42) * scale,
      Y = y + scale * r(0.39, 0.98)
    const radius = scale * r(0.04, 0.127)
    b.pole(stem, v(u + r(-0.1, 0.1), y, w), v(u, Y, w), 0.0065)
    const step = r(0, TAU),
      n = i === 18 ? 8 : 6
    b.add(floret, pistil, matrix(u, Y + 0.019, w, 0.37 * radius, 0.33 * radius, 0.37 * radius))
    for (let j = 0; j < n; j++) {
      const t = step + (TAU * j) / n,
        dx = radius * Math.sin(t) * 0.61,
        dz = radius * Math.cos(t) * 0.61
      b.add(
        petal,
        flower,
        matrix(u + dx, Y + radius * 0.19, w + dz, radius * 0.293, radius * 0.109, radius * 0.526, t, -0.301),
        color,
      )
    }
  }
  tree.plant('fern', x, y - 0.049, z, scale * r(0.64, 1.4), r(0, TAU), 0xbacd8d)
}
function specimenBed(root, b, tree, i, side, r) {
  const { black, oak, white, gold, iron, cap, trim } = finishes()
  const X = side * 16.75
  const pond = i === 17 || (i === 5 && side < 0) || (i === 4 && side > 0)
  const blossom = i === 18
  const rim = surface('travertine', 0xe1d4be, 1.726, 0.749, 0, 0.413)
  const foot = surface(
    'terrazzo',
    i === 4 ? 0x655943 : i === 17 ? 0x295446 : 0x5b6648,
    2.297,
    0.639,
    0.027,
    0.332,
  )
  const base = surface(pond ? 'pebbles' : 'leafgrass', pond ? 0x183839 : 0x66492e, 1.379, 0.832, 0, 0.41)
  const tiled = surface(
    'travertine',
    i === 4 ? 0xe9d1ae : i === 17 ? 0xc9c9bc : 0xece2c5,
    1.661,
    0.623,
    0,
    0.401,
  )
  const bowl = (m, h, rad, dy) => b.add(drum, m, matrix(X, h, 0, rad, dy, rad))
  // Inlaid stone under the path, with darker rings cut into the floor.
  b.add(circle, tiled, matrix(X, 0, 0, 16.53, 16.53, 1, 0, -PI / 2))
  for (let R of [5.08, 6.81, 6.91, 9.31, 9.366, 10.82]) {
    ring(b, R === 6.91 || R === 9.31 ? gold : foot, X, 0.004, 0, R, 0.046, 0.008)
  }
  for (let k = 0; k < 66; k++) {
    const t = (k * TAU) / 66
    for (let j = 0; j < 3; j++) {
      const u = t + (j % 2) * 0.04,
        d = [6.081, 8.1, 10.741][j]
      b.box(foot, X + Math.cos(u) * d, 0.001, Math.sin(u) * d, [1.588, 2.348, 2.654][j], 0.004, 0.0071, -u)
    }
  }
  bowl(foot, 0.126, 4.934, 0.264)
  ring(b, gold, X, 0.261, 0, 4.936, 0.057, 0.032)
  ring(b, rim, X, 0.309, 0, 4.897, 0.303, 0.084)
  b.add(circle, base, matrix(X, 0.263, 0, 4.792, 4.792, 1, 0, -PI / 2))
  const mulch = surface('moss_wood.jpg', 0x8f8455, 1.263)
  for (let j = 0; j < (lite ? 38 : 88); j++) {
    let a = r(0, TAU),
      d = r(2.04, pond ? 3.499 : 4.314)
    const s = r(0.258, 0.651),
      u = X + Math.cos(a) * d,
      w = Math.sin(a) * d
    b.add(floret, mulch, matrix(u, 0.218, w, s, r(0.164, 0.351), s * 0.787, r(0, TAU)))
    if (j % 2) tree.rock('grass', u, 0.399, w, s * 1.754, s * 0.73, s * 1.76, a, 0x92b864, 0, 0, j % 3, false)
  }
  if (pond) {
    const sheet = ripple(root, X, 0.306, 0, 9.41, 9.41, 0x0d4845, 0.93)
    sheet.geometry.dispose()
    sheet.geometry = new T.CircleGeometry(4.745, 72)
    for (let n = 0; n < 27; n++) {
      let a = r(0, TAU),
        d = r(3.51, 4.372),
        l = r(0.088, 0.365)
      let u = X + Math.cos(a) * d,
        w = Math.sin(a) * d
      b.add(
        floret,
        surface(null, n % 3 === 0 ? 0x4c7722 : 0x6e9739),
        matrix(u, 0.313, w, l, 0.017, l * 0.953),
      )
      if (n % 6 === 0)
        for (let k = 0; k < 9; k++) {
          const a = (k * TAU) / 9
          b.add(
            petal,
            surface(null, 0xefceb7),
            matrix(u + Math.sin(a) * 0.061, 0.363, w + Math.cos(a) * 0.061, 0.043, 0.028, 0.092, a, -0.754),
          )
        }
    }
  }
  // Every island has a different canopy and understory.
  for (let n = 0; n < 10; n++) {
    const theta = (n * TAU) / 10,
      a = r(0.26, 2.7)
    const x = X + a * Math.cos(theta),
      z = a * Math.sin(theta),
      s = r(0.76, 2.67)
    tree.rock(
      i === 4 && side < 0 ? 'stone' : 'moss',
      x,
      0.191 + s * 0.222,
      z,
      1.34 * s,
      s,
      1.08 * s,
      r(0, TAU),
      0xdad1ae,
      0,
      r(-0.31, 0.24),
      n % 3,
    )
  }
  if (i === 4 && side < 0) {
    tree.rock('trunk', X, 0.901, 1.11, 5.27, 2.26, 3.473, 1.383)
    tree.rock('branches', X - 0.246, 1.511, 1.21, 3.632, 3.847, 3.17, 0.851)
  } else {
    const kind = i === 17 ? 'oak2' : i === 18 ? 'oak' : 'oak2'
    tree.plant(
      kind,
      X,
      0.221,
      0,
      i === 18 ? 0.62 : 0.943,
      r(0, TAU),
      0xc6e49e,
      side > 0 ? 1.302 : 0.94,
      undefined,
      true,
    )
  }
  for (let n = 0; n < (lite ? 28 : 57); n++) {
    const t = r(0, TAU),
      d = r(0.82, pond ? 3.176 : 4.477),
      s = r(0.49, 2.113)
    const x = X + Math.cos(t) * d,
      z = Math.sin(t) * d
    tree.plant(
      n % 6 === 0 ? 'shrubb' : n % 3 === 0 ? 'fern' : 'pachira',
      x,
      0.21,
      z,
      s,
      r(0, TAU),
      n % 2 ? 0xa0cb6e : 0x97a94e,
      s * r(0.84, 1.741),
    )
  }
  for (let j = 0; j < (blossom ? 29 : i === 17 ? 6 : 11); j++) {
    let t = (TAU * (j + r(0, 0.5))) / (blossom ? 29 : i === 17 ? 6 : 11),
      d = pond ? r(2.81, 3.36) : r(3.381, 4.124)
    flowerBeds(tree, b, X, X + Math.cos(t) * d, 0.341, Math.sin(t) * d, r, i, r(0.821, 1.51))
  }
  for (let k of [-1, 1]) {
    for (let sign of [-1, 1]) {
      const u = sign * k
      const theta = (k > 0 ? PI : 0) + sign * 0.447
      const mount = group(
        root,
        X + Math.cos(theta) * 4.967,
        0.007,
        Math.sin(theta) * 4.967,
        -theta + PI * 0.5,
      )
      const board = new Build(mount)
      bench(board, 0, 0, -1)
      board.finish()
    }
  }
  // Pendant lamps and hanging baskets mark each of the curved walks.
  const spread = (i === 4 ? 10 : i === 18 ? 12.4 : i === 17 ? 9.8 : 10.8) + side * 1.6
  for (let n = 0; n < 18; n++) {
    const a = (n * TAU) / 18
    const x = X + 9.74 * Math.cos(a),
      z = 9.74 * Math.sin(a)
    const y = 4.17 + 0.463 * Math.sin(3 * a + side)
    const top = 4.98 + spread * 0.813
    b.pole(iron, v(x, y + 0.22, z), v(x, top, z), 0.018)
    b.add(urn, cap, matrix(x, y + 0.226, z, 0.371, 0.29, 0.371))
    b.pole(gold, v(x, y + 0.35, z), v(x, y + 0.392, z), 0.39)
    b.ball(white, x, y + 0.047, z, 0.237, 0.203, 0.237)
    if (n % 2 === 0) {
      tree.plant('fern', x, y + 0.37, z, 1.263, a, 0xadc883)
      tree.plant('pachira', x, y + 0.352, z, 0.504, a, 0xb8d39c, 0.844)
    }
  }
  for (let n = 0; n < 50; n++) {
    const a = (n * TAU) / 50
    if (Math.abs(Math.sin(a)) < 0.266) continue
    const x = X + 15.6 * Math.cos(a),
      z = 15.6 * Math.sin(a)
    const size = r(0.88, 1.52)
    if (i === 4 && side < 0 && z > 0) continue
    const face = -a + PI * 0.5
    b.box(foot, x, 0.167, z, 2.226, 0.367, 0.851, face)
    b.box(rim, x, 0.361, z, 2.242, 0.169, 0.907, face)
    b.box(base, x, 0.443, z, 2.04, 0.065, 0.761, face)
    tree.plant(n % 3 ? 'pachira' : 'shrubb', x, 0.387, z, size, r(0, TAU), 0xa3bc72, size * r(1.6, 3.15))
    tree.plant('fern', x, 0.367, z, size, r(0, TAU), 0xafb687, size * 1.377)
    if (n % 2 === 0) tree.plant('shrub', x, 0.379, z, size, r(0, TAU), 0xa4c98d, size * 0.928)
  }
}
function gallery(block, i) {
  const root = block.root,
    b = new Build(root),
    tree = new Nursery(root)
  const { black, iron, oak, trim, gold, white } = finishes()
  const shades = [],
    halos = wash(0xffd694, 0.214),
    r = rng(7531 * i)
  for (const side of [-1, 1]) specimenBed(root, b, tree, i, side, r)
  b.box(trim, 0, 3.805, 0, 1.227, 0.248, 6.3)
  for (const side of [-1, 1]) {
    b.box(black, 0, 1.902, side * 3, 0.347, 3.816, 0.362)
    b.box(gold, 0, 2.76, side * 3, 0.364, 0.094, 0.371)
    b.box(white, 0, 3.672, 1.4 * side, 0.049, 0.043, 1.116)
  }
  for (let unit of cases[i]) {
    const { x, z, face, d, w } = unit,
      sz = Math.sin(face),
      cz = Math.cos(face)
    const front = 2.58 + d * 0.5
    const mount = group(root, x + front * sz, 0.009, z + front * cz, face)
    const frame = new Build(mount)
    const a = { ...unit, side: -1, x: 0, z: -front }
    if (unit.w < 2) {
      const W = w + 2.293
      const slab = surface(
        'terrazzo',
        i === 4 ? 0x756951 : i === 18 ? 0x8e6e49 : 0x31554b,
        1.61,
        0.751,
        0.042,
        0.33,
      )
      frame.box(slab, 0.741, 1.312, -3.173 - d * 0.51, W, 2.62, 0.189)
      const rib = surface('walnut', i === 4 ? 0x9c7656 : 0x95836a, 1.91)
      for (let u = -W * 0.5 + 0.12; u < W * 0.5; u += 0.098) {
        frame.box(rib, u + 0.741, 1.312, -3.065 - d * 0.51, 0.034, 2.613, 0.073)
      }
      const vase = surface('terrazzo', i === 18 ? 0xa37e56 : 0x626355, 1.876)
      frame.add(urn, vase, matrix(-w * 0.5 - 0.683, 0.362, -2.94, 0.388, 0.714, 0.382))
      frame.pole(gold, v(-w * 0.5 - 0.683, 0.646, -2.94), v(-w * 0.5 - 0.683, 0.675, -2.94), 0.385)
      let u = x + sz * (d * 0.5 - 0.36) - cz * (w * 0.5 + 0.683),
        q = z + cz * (d * 0.5 - 0.36) + sz * (w * 0.5 + 0.683)
      tree.plant('pachira', u, 0.693, q, 0.684, face, 0xc7cf97, 1.116)
      tree.plant('fern', u, 0.694, q, 0.644, face, 0xcedc8c, 0.831)
      frame.box(white, 0.739, 2.61, -2.925 - d * 0.51, W - 0.144, 0.016, 0.037)
      frame.box(trim, 0.741, 2.719, -3.08 - d * 0.51, W + 0.153, 0.151, 0.541)
      frame.box(gold, 0.741, 2.653, -2.79 - d * 0.51, W + 0.161, 0.033, 0.052)
      frame.box(slab, w * 0.5 + 0.946, 1.26, -3.097, 1.279, 2.52, 0.229)
      frame.box(iron, w * 0.5 + 0.946, 0.19, -3.024, 1.471, 0.383, 0.716)
      portrait(mount, frame, a, i)
    }
    casework(mount, i, frame, a, halos)
    frame.finish(true, true)
    shades.push([x + sz * d * 0.51, 0.012, z + cz * d * 0.51, w + 2.036, 1.681, face])
  }
  b.finish(false, true)
  shade(root, shades, 0.563)
  return tree.finish()
}
export async function buildHall(block, i) {
  block.arch = group(block.root)
  let base = gallery({ root: block.arch }, i)
  const jobs = cases[i].map((unit, j) => specimenCase(block, unit, j))
  await Promise.all([base, ...jobs])
}
