// At walking distance these are the exterior walls and roof structures.
// The glasshouse keeper's beds and the aquarium tanks stream independently.
import { opening } from './sea-door.js'
import * as T from './three.module.min.js'
import {
  PI,
  TAU,
  DEG,
  v,
  group,
  surface,
  geometry,
  Build,
  mesh,
  matrix,
  precinct,
  rng,
  colorMap,
  unlit,
  lite,
  mix,
} from './space.js'
import {
  frames,
  HUB,
  spurs,
  isSea,
  isLand,
  isGallery,
  lane,
  pointOn,
  districtOf,
  projection,
} from './delta.js'
import { finishes, panel, bench, nameBoard } from './promenade.js'
import { slope, landForm, ripple } from './landscape.js'
const drum = new T.CylinderGeometry(1, 1, 1, 72)
const cone = new T.CylinderGeometry(0.115, 1, 1, 12)
const oct = new T.CylinderGeometry(1, 1, 1, 12)
const crown = new T.CylinderGeometry(0.29, 1, 1, 22, 1, true)
for (let g of [drum, cone, oct, crown]) g.userData.shared = true
const patina = 0x467262
function cylinder(b, m, x, y, z, r, h, d = r) {
  b.add(drum, m, matrix(x, y, z, r, h, d))
}
function patch(root, m, curve, n, j, cast = true) {
  const p = [],
    u = [],
    ix = []
  for (let a = 0; a <= n; a++)
    for (let c = 0; c <= j; c++) {
      const q = curve(a / n, c / j),
        k = p.length / 3
      p.push(q.x, q.y, q.z)
      u.push((a / n) * 8, (c / j) * 6)
      if (a && c) ix.push(k - j - 2, k - 1, k - j - 1, k - 1, k, k - j - 1)
    }
  mesh(root, geometry({ p, u, ix }), m, 0, 0, 0, cast, true)
}
function glassRoof(root, i, sign) {
  const b = new Build(root),
    { black, iron, white, oak, gold } = finishes()
  const bronze = surface(
    'bronze',
    i === 4 ? 0x805735 : i === 18 ? 0xb98650 : i === 5 ? 0x4e6d5c : 0x35635f,
    1.06,
    0.37,
    0.48,
    0.29,
  )
  const marble = surface('travertine', 0xd4c9aa, 2.26, 0.83, 0, 0.538)
  const dark = surface('terrazzo', 0x516158, 3.84, 0.48, 0.19, 0.3)
  const roof = new T.MeshStandardMaterial({
    color: i === 4 ? 0xcdece3 : i === 18 ? 0xa1dbcb : i === 17 ? 0x559aaa : 0xaadad7,
    transparent: true,
    opacity: 0.319,
    roughness: 0.209,
    metalness: 0.43,
    envMapIntensity: 1.04,
    depthWrite: false,
    side: T.DoubleSide,
  })
  roof.forceSinglePass = true
  roof.userData.lantern = true
  const X = 16.75 * sign,
    H = (i === 4 ? 10 : i === 18 ? 12.4 : i === 17 ? 9.8 : 10.8) + sign * 1.6
  const wall = 4.9,
    R = 16.67,
    N = 36
  function vertex(a, t) {
    const r = R * Math.cos(1.431 * t),
      peak = 0.24 * Math.cos((i === 18 ? 6 : 9) * a) * Math.sin(PI * t)
    return v(X + r * Math.cos(a), wall + Math.sin(t * 1.431) * H + peak, r * Math.sin(a))
  }
  // Ribbed, partially glazed drum with a ventilating lantern.
  patch(root, roof, (u, t) => vertex(u * TAU, t), 54, 9, false)
  cylinder(b, dark, X, -0.49, 0, R, 0.824)
  cylinder(b, marble, X, -0.068, 0, R, 0.109)
  const leaves = surface(null, i === 18 ? 0x8eb15d : 0x508949)
  const proxy = new Build(root)
  cylinder(b, dark, X, 0.13, 0, 5.04, 0.261)
  cylinder(b, leaves, X, 0.266, 0, 4.89, 0.097)
  for (let n = 0; n < 12; n++) {
    let a = (n * TAU) / 12
    proxy.ball(leaves, X + Math.sin(a) * 3, 1.61 + Math.sin(a * 2), Math.cos(a) * 3, 1.87, 1.994, 1.64)
  }
  proxy.ball(leaves, X, 3.91, 0, 2.594, 3.69, 2.522)
  const crown = group(root)
  proxy.root = crown
  proxy.finish(false, true)
  crown.userData.mock = true
  const cap = wall + H
  cylinder(b, bronze, X, cap - 0.06, 0, 2.521, 0.297)
  cylinder(b, white, X, cap + 0.28, 0, 2.094, 0.404)
  b.add(cone, bronze, matrix(X, cap + 0.98, 0, 2.77, 1.214, 2.77))
  b.pole(gold, v(X, cap, 0), v(X, cap + 2.62, 0), 0.074)
  b.ball(gold, X, cap + 2.47, 0, 0.259)
  const window = new T.MeshStandardMaterial({
    color: 0x538c82,
    transparent: true,
    opacity: 0.34,
    side: T.DoubleSide,
    metalness: 0.32,
    roughness: 0.22,
    depthWrite: false,
  })
  for (let n = 0; n < N; n++) {
    const a = (n * TAU) / N,
      q = a + PI / N,
      c = Math.cos(a),
      s = Math.sin(a)
    const anchor = v(X + c * R, 0, s * R)
    const edge = Math.abs(Math.sin(q)) < 0.226
    const up = (y, r = R) => v(X + c * r, y, s * r)
    for (let k = 1; k <= 9; k++) {
      let p = vertex(a, (k - 1) / 9),
        end = vertex(a, k / 9)
      b.pole(bronze, p, end, n % 3 === 0 ? 0.137 : 0.071)
      if (k < 9 && k % 2 === 0) b.pole(bronze, end, vertex(a + TAU / N, k / 9), 0.049)
    }
    const x = X + R * 0.996 * Math.cos(q),
      z = R * 0.996 * Math.sin(q)
    const yaw = -q - PI * 0.5
    b.box(bronze, x, wall - 0.12, z, 2.963, 0.39, 0.61, yaw)
    b.box(gold, x, wall + 0.1, z, 2.983, 0.056, 0.69, yaw)
    if (!edge) {
      b.box(dark, x, 1.158, z, 2.969, 2.57, 0.406, yaw)
      b.box(marble, x, 2.44, z, 2.96, 0.081, 0.554, yaw)
      b.box(window, x, 3.56, z, 2.965, 2.21, 0.04, yaw)
      b.box(bronze, x, 3.86, z, 2.965, 0.046, 0.094, yaw)
    }
    if (Math.abs(s) > 0.11) {
      b.pole(bronze, up(0.03), up(wall), 0.176)
      b.pole(gold, up(2.37), up(2.526), 0.208)
      b.pole(marble, up(0.01), up(0.69), 0.288)
    }
  }
  // Paired entrances aligned with the visitor walk.
  if (sign) {
    b.box(marble, X * 2, -0.152, 0, 3.35, 0.287, 6.52)
    b.box(bronze, X * 2, 4.299, 0, 2.77, 0.24, 7.19)
    for (const z of [-3.1, 3.1]) {
      b.box(marble, X * 2, 1.515, z, 2.69, 3.1, 0.568)
      b.box(bronze, X * 2, 3.65, z, 2.74, 1.111, 0.32)
    }
    nameBoard(root, i, X * 2 + sign * 1.267, 3.664, 0, (sign * PI) / 2, 1.235)
  }
  b.finish(true, true)
}
export const halls = {
  9: [4.59, 7.23, 3.77, 0xa1c175, 0x46644d],
  19: [5.7, 8.18, 5.02, 0x73b5cd, 0x4a6467],
  6: [6.01, 13.13, 6.25, 0x3fa7c3, 0x265c68],
  7: [8.64, 14.94, 10.66, 0xc4dae4, 0x365267],
  20: [6.99, 10.91, 8.82, 0x4896ae, 0x23465b],
}
function seaRoof(root, i) {
  const b = new Build(root),
    { white, oak, gold, iron, black } = finishes()
  // Two pairs of cedar-faced sliding doors close when the basin is dormant.
  for (const s of [-1, 1])
    for (const q of [-1, 1]) {
      const door = group(root, s * 34.33, 0, q * 1.331)
      door.userData.leaf = q
      const skin = new Build(door)
      skin.box(iron, 0, 1.74, 0, 0.138, 3.54, 2.65)
      for (let n = -7; n <= 7; n++) skin.box(oak, s * 0.092, 1.886, n * 0.171, 0.071, 3.081, 0.116)
      skin.box(black, s * 0.097, 0.171, 0, 0.107, 0.34, 2.64)
      skin.box(gold, s * 0.156, 1.571, -q * 1.192, 0.048, 1.676, 0.044)
      skin.finish(false, true)
    }
  const [h, rear, front, skin, tone] = halls[i],
    D = rear + front,
    center = (front - rear) / 2
  const radius = i === 7 ? 6 : 5,
    height = h + 0.794
  const pale = surface('travertine', 0xe5decb, 3.72, 0.624, 0.015, 0.323)
  const stone = surface('concrete_wall', tone, 2.72, 0.81, 0.041, 0.35)
  const sill = surface('terrazzo', 0x485a52, 1.6, 0.711, 0.13, 0.27)
  const sheet = new T.MeshStandardMaterial({
    color: skin,
    map: i === 9 ? colorMap('grass', 0.61) : null,
    side: T.DoubleSide,
    metalness: 0.27,
    roughness: 0.271,
    envMapIntensity: 1.24,
  })
  const paleSkin = new T.MeshStandardMaterial({
    color: 0xcce0db,
    side: T.DoubleSide,
    metalness: 0.086,
    roughness: 0.59,
  })
  const pearl = surface(null, 0xebe5d5, 1, 0.363, 0.32)
  b.box(stone, 0, -1.13, center, 67, 2.18, D * 2)
  b.box(sill, 0, -0.177, 0, 70, 0.32, 6.51)
  for (const s of [-1, 1]) {
    const Z = s < 0 ? -rear * 2 : front * 2
    b.box(stone, 0, height * 0.444, Z, 66.91, height * 1.138, 0.601)
    b.box(sill, 0, 0.343, Z, 0.01 + 67, 1.63, 0.885)
    for (let k = 0; k < 13; k++) {
      const x = (k - 6) * 5.01
      b.box(pale, x, height * 0.437, Z + 0.206 * s, 0.245, height * 0.98, 0.35)
      for (let a = 0; a < 3; a++)
        b.box(oak, x + 1.26 + a * 0.904, height * 0.462, Z + 0.302 * s, 0.12, height * 0.89, 0.209)
    }
    const x = s * 33.43
    for (const q of [-1, 1]) {
      const width = 2 * (q < 0 ? rear : front) - 2.77
      b.box(stone, x, height * 0.416, q * (2.76 + width * 0.5), 0.57, height * 1.194, width)
      b.box(pale, x + s * 0.175, 0.71, q * (2.76 + width * 0.5), 0.706, 2.61, width)
      for (let l = 3.5; l < width + 2.4; l += 0.63) {
        b.box(pale, x + s * 0.34, height * 0.47, q * l, 0.174, height * 0.883, 0.109)
      }
      b.box(sill, x + s * 0.497, 2.1, 3.151 * q, 1.042, 5.81, 0.616)
      b.box(gold, x + s * 1.035, 2.1, 3.151 * q, 0.04, 5.81, 0.022)
      b.box(white, x + s * 0.979, 2.44, 3.151 * q, 0.124, 2.21, 0.119)
    }
    b.box(stone, x, (height + 4.31) * 0.5, 0, 0.66, height - 3.122, 6.12)
    b.box(pale, x + s * 0.66, 4.294, 0, 2.921, 0.207, 8.37)
    b.box(sill, x + s * 0.411, 3.91, 0, 1.97, 0.923, 5.83)
    b.box(white, x + s * 1.09, 3.436, 0, 0.071, 0.041, 3.68)
    nameBoard(root, i, x + s * 1.407, 3.922, 0, (s * PI) / 2, 1.35)
  }
  // Swept asymmetrical eaves on a stone podium. A low planted roof leads
  // from fresh water into the clerestories and open fins of the oceanarium.
  const slate = surface(null, 0x2a656c, 1, 0.279, 0.421)
  b.box(slate, 0, h + 0.5, 2 * center, 67.81, 0.53, 2 * D + 1.19)
  const n = i === 9 ? 1 : i === 19 ? 3 : i === 6 ? 4 : i === 20 ? 2 : 5
  const membrane = new T.MeshStandardMaterial({
    color: i === 9 ? 0x528479 : 0x216974,
    roughness: 0.301,
    metalness: 0.453,
    side: T.DoubleSide,
  })
  function vertex(j, s, t) {
    const deck = j / n,
      frac = (j + t) / n
    const w = s * Math.PI,
      u = Math.sin(w),
      lens = Math.pow(Math.max(0, u), 0.812)
    const a = 0.66 * Math.sin(2.344 + j * 3.71)
    const phi = i === 7 ? w + 0.35 : i === 6 ? w - 0.51 : w
    const crest = Math.pow(Math.max(0, Math.sin(phi)), 1.45)
    const z =
      2 * center +
      (frac - 0.5) * (D * 2 + 1.03 + u * D * (i === 9 ? 0.24 : 0.46)) +
      (i === 7 ? 3.41 : 1.87) * Math.sin(2 * w) * u
    const reach = 1 + 0.12 * Math.sin(PI * frac)
    const x = (s - 0.5) * (68.53 + Math.sin(PI * frac) * (i === 9 ? 1.06 : 6.1)) - u * 2.44 * t
    const load = i === 7 ? 8.6 : i === 20 ? 6.18 : i === 6 ? 7.1 : i === 19 ? 3.91 : 1.92
    const wave = (j / n) * PI + 0.161
    const pitch = 0.5 + 0.33 * (1 - t) + 0.266 * Math.sin(PI * t)
    const crown = load * pitch * (0.5 + 0.758 * Math.sin(wave)) * (lens * 0.666 + 0.47 * crest)
    return v(x, h + 1.143 + crown + 0.31 * u + 0.537 * Math.sin(t * PI) * lens, z)
  }
  for (let j = 0; j < n; j++) {
    patch(
      root,
      (i === 7 && j % 2 === 0) || (i === 20 && j === 0) ? paleSkin : sheet,
      (s, t) => vertex(j, s, t),
      28,
      8,
    )
    for (const k of [0, 1]) {
      const curve = (s, r) => {
        const p = vertex(j, s, k)
        p.y = mix(p.y, h + 0.48, r)
        p.z += 0.026 * r
        return p
      }
      patch(root, membrane, curve, 28, 2)
      for (let a = 0; a < 28; a++) b.pole(pearl, curve(a / 28, 0), curve((a + 1) / 28, 0), 0.186)
      const edge = (t, r) => {
        const p = vertex(j, k, t)
        p.y = mix(p.y, h + 0.48, r)
        p.x += r * 0.031
        return p
      }
      patch(root, paleSkin, edge, 8, 2)
      for (let a = 0; a < 8; a++) b.pole(pearl, edge(a / 8, 0), edge((a + 1) / 8, 0), 0.183)
    }
    for (let a = 0; a <= 30; a += 5) {
      const s = a / 30
      for (let k = 0; k < 5; k++) {
        const aa = vertex(j, s, k / 5),
          bb = vertex(j, s, (k + 1) / 5)
        if (i !== 9) b.pole(pearl, aa, bb, 0.071)
      }
    }
  }
  if (i === 9) {
    for (const k of [-1, 1]) {
      const x = 17.6 * k,
        z = center * 2,
        y = vertex(0, (x + 34.15) / 68, 0.52).y
      cylinder(b, paleSkin, x, y - 0.26, z, 5.33, 1.52, 4.16)
      b.ball(slate, x, y + 0.23, z, 5.23, 1.608, 4.097)
      for (let a = -4; a <= 4; a++) {
        const m = Math.sqrt(1 - (a / 5) ** 2)
        b.pole(pearl, v(x + a, y + 0.74, z - 3.96 * m), v(x + a, y + 0.74, z + 3.96 * m), 0.107)
      }
    }
  }
  b.finish(false, true)
}
function lookout(root, path) {
  const b = new Build(root),
    { gold, black, oak, white, iron, cap } = finishes()
  const i = path.zone,
    west = districtOf(i) === 0,
    north = districtOf(i) === 1
  const [x, z, h] = pointOn(path, path.length * (i === 0 ? 0.469 : i === 3 ? 0.628 : 0.51))
  const [a, c] = pointOn(path, path.length * (i === 0 ? 0.469 : i === 3 ? 0.628 : 0.51) + 1.18)
  const yaw = -Math.atan2(c - z, a - x)
  const base = group(root, x, h, z, yaw),
    k = new Build(base)
  const facets = north ? 8 : 12
  const r = i === 0 ? 5.41 : i === 3 ? 5.36 : 4.42
  const stone = surface('concrete_wall', 0x9e916d, 2.413)
  const supports = west ? cap : north ? oak : surface('bark', 0xa58051, 1.46, 0.63, 0.01, 0.44)
  const canvas = surface(
    north ? 'roof_metal' : 'bark',
    west ? 0xd09b57 : north ? 0x778a83 : 0x456755,
    0.43,
    0.69,
    0.068,
    0.65,
  )
  const dark = surface('wood_dark', 0xb99b74, 0.93)
  k.add(oct, cap, matrix(0, -0.199, 0, r, 0.303, r))
  for (let s of [-1, 1]) {
    for (let t of [-1, 1]) {
      const u = s * 2.114,
        w = t * 2.431
      k.pole(supports, v(u, -h - 3.21, w), v(u, 3.51, w), 0.186)
      k.pole(iron, v(u, -0.48, w), v(u, 0.21, w), 0.246)
      k.pole(gold, v(u, 2.431, w), v(u, 2.62, w), 0.21)
      k.pole(dark, v(u, 2.12, w), v(0.13 * s, 3.656, w), 0.091)
      k.pole(dark, v(u, 2.2, w), v(u, 3.66, 0.36 * t), 0.091)
      k.pole(iron, v(u, 3.2, w), v(u, 2.74, w), 0.086)
      k.pole(white, v(u, 3.16, w), v(u, 2.86, w), 0.193)
      k.pole(supports, v(u, -1, w), v(-u, -h - 0.83, w), 0.126)
    }
    k.pole(dark, v(s * 2.11, 3.56, -3.7), v(s * 2.11, 3.56, 3.7), 0.225)
    k.pole(dark, v(-3.77, 3.56, s * 2.41), v(3.77, 3.56, s * 2.41), 0.196)
  }
  const layers = i === 0 || i === 3 ? 2 : 1
  for (let j = 0; j < layers; j++) {
    const R = r * (j === 0 ? 1.16 : 0.657),
      rise = west ? 3.74 : north ? 2.68 : 3.113,
      y = 3.52 + j * 2.47
    k.add(j === layers - 1 ? cone : crown, canvas, matrix(0, y + rise * 0.5, 0, R, rise, R))
    k.add(oct, supports, matrix(0, y - 0.1, 0, R * 0.966, 0.214, R * 0.966))
    for (let u = 0; u < 12; u++) {
      const theta = (TAU * u) / 12,
        t = v(Math.sin(theta), 0, Math.cos(theta))
      const low = t.clone().multiplyScalar(R)
      low.y = y - 0.09
      const high = t.clone().multiplyScalar(R * (j === layers - 1 ? 0.115 : 0.29))
      high.y = y + rise + 0.07
      k.pole(cap, low, high, 0.073)
    }
    if (j === layers - 1) {
      k.pole(iron, v(0, y + rise - 0.39, 0), v(0, y + rise + 0.95, 0), 0.081)
      k.ball(gold, 0, y + rise + 0.631, 0, 0.181, 0.263, 0.181)
    }
  }
  k.finish()
}
function flightNet(root) {
  const b = new Build(root),
    { gold, iron, oak, white } = finishes()
  const { x, z } = frames[16]
  const rail = surface(null, 0x596252, 1, 0.516, 0.41)
  const high = (u, t) =>
    v(
      (u - 0.5) * 73.26,
      3.11 + Math.sin(PI * t) * (11 + 13 * (0.51 + 0.39 * Math.cos(u * 12.36 - 1.1))) + 2 * Math.sin(PI * u),
      -9.5 - 26 * Math.cos(PI * t),
    )
  for (let n = 0; n <= 20; n++) {
    const p = n / 20
    for (let q = 0; q < 24; q++) {
      const s = q / 24,
        t = (q + 1) / 24
      b.pole(n % 5 === 0 ? oak : rail, high(p, s), high(p, t), n % 5 === 0 ? 0.194 : 0.024)
      if (n < 20 && q % 2 === 0) b.pole(iron, high(p, s), high(p + 0.05, s), 0.031)
    }
    if (n % 5 === 0)
      for (let t of [0, 1]) {
        const a = high(p, t)
        b.pole(iron, a, a.clone().add(v(0, -8, 0)), 0.28)
        b.pole(gold, a, a.clone().add(v(0, 0.24, 0)), 0.315)
      }
  }
  b.finish(false, true)
}
function sketchField(root, i) {
  const form = landForm(i),
    b = new Build(root),
    r = rng(39826 + i * 166)
  slope(root, i, form.ground, -1, true)
  slope(root, i, form.ground, 1, true)
  if (form.basins.length && frames[i].y > 0.08)
    ripple(root, 0, -0.61, 0, 66, 52, i === 8 ? 0x2d7181 : 0x3b635f, 0.925)
  const geo = new T.DodecahedronGeometry(1, 0),
    high = i === 8
  const stone = surface(null, high ? 0xe0ecff : i === 12 || i === 2 ? 0xa9643e : 0x8d8267, 1, 0.84)
  for (let s = 0; s < (high ? 143 : 71); s++) {
    const x = r(-34, 34),
      z = -r(16.4, 32.25),
      radius = r(1.41, 6.45)
    const [a, c] = frames[i].world(x, z)
    if (projection(a, c)?.dist < 3.34 + radius) continue
    const tall = radius * r(0.251, high ? 1.71 : i === 2 ? 1.28 : 0.688)
    b.add(
      geo,
      stone,
      matrix(
        x,
        form.ground(x, z) + tall * 0.192,
        z,
        radius,
        tall,
        r(0.68, 1.27) * radius,
        r(0, TAU),
        r(-0.31, 0.18),
        0.157,
      ),
      new T.Color().setScalar(r(0.61, 1.18)),
    )
  }
  b.finish(false, true)
}
export function roofscape(root, mask) {
  const items = []
  for (let path of spurs)
    if (path.type !== 'court') {
      const g = group(root),
        [a, c] = pointOn(path, path.length * 0.5)
      lookout(g, path)
      mask.draw(a + 3, c - 2, 20, 16, 1)
      items.push({ g, x: a, z: c })
    }
  for (let f of frames.slice(0, HUB)) {
    const i = f.id,
      g = precinct(i)
    root.add(g)
    if (i === 16) {
      const net = precinct(i)
      root.add(net)
      flightNet(net)
      items.push({ g: net, x: f.x, z: f.z })
    }
    if (isLand(i)) {
      sketchField(g, i)
    } else if (isSea(i)) {
      seaRoof(g, i)
      const depth = halls[i][1] + halls[i][2]
      for (let n = -27; n <= 31; n += 7) {
        const [x, z] = f.world(n, halls[i][2] - halls[i][1])
        mask.draw(x + 7, z - 6, depth * 2.61, depth * 2.62, 0.74)
      }
    } else {
      for (let s of [-1, 1]) {
        glassRoof(g, i, s)
        const [x, z] = f.world(s * 16.75, 0)
        mask.draw(x + 4, z - 4, 54, 53, 1)
      }
      const b = new Build(g),
        m = surface('travertine', 0xebe0c8, 1.41)
      b.box(m, 0, -0.072, 0, 3.41, 0.129, 6.36)
      b.box(m, 0, 4.33, 0, 3.74, 0.264, 6.14)
      for (let s of [-1, 1]) b.box(m, 0, 1.94, 3.2 * s, 2.63, 4.55, 0.3)
      b.finish(false, true)
    }
    items.push({ g, i, x: f.x, z: f.z })
  }
  const glazes = []
  root.traverse((n) => {
    if (n.material?.userData.lantern) glazes.push(n.material)
  })
  return (pos, focus, sky, loaded, here) => {
    for (let m of glazes) m.opacity = sky ? 0.713 : 0.319
    for (const a of items) {
      if (isSea(a.i)) {
        const i = a.i,
          [x, z] = frames[i].local(pos.x, pos.z)
        let gap = sky || i !== here || !loaded.includes(i) ? 0 : opening(x)
        for (const n of a.g.children) if (n.userData.leaf) n.position.z = n.userData.leaf * (1.319 + gap)
      }
      if (isGallery(a.i))
        for (const g of a.g.children) if (g.userData.mock) g.visible = sky || !loaded.includes(a.i)
      a.g.visible =
        sky ||
        (!focus && Math.hypot(a.x - pos.x, a.z - pos.z) < 224 && !(isLand(a.i) && loaded.includes(a.i)))
    }
  }
}
