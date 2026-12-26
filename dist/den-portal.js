import { opening } from './threshold-view.js'
import * as T from './three.module.min.js'
import { finishes, panel } from './promenade.js'
import { stopsText, denIn, doorSites as sites } from './stops.js'
import { catalog } from './catalog.js'
import { frames, paths } from './delta.js'
import { group, v, surface, Build, mesh, rng, geometry, unlit, mix, lite, smooth, PI, TAU } from './space.js'
// Local centreline chainage in metres and the side to open. Use the same
// surveyed sample for both the rail cut and the jambs. No enclosure moves.
function point(path, k) {
  const pos = path.points[k],
    frame = frames[path.zone]
  return [...frame.local(pos[0], pos[1]), pos[2] - frame.y]
}
function index(path) {
  return Math.round(((sites[path.zone][0] / frames[path.zone].h + 1) * (path.points.length - 1)) / 2)
}
export function portalGap(path, s, k) {
  return sites[path.zone]?.[1] === s && path === paths[path.zone] && k === index(path)
}
export function buildPortal(root, zone, lang) {
  if (!sites[zone]) return null
  const path = paths[zone],
    k = index(path),
    [, s] = sites[zone],
    id = denIn(zone)
  const [x, z, h] = point(path, k),
    [u, w] = point(path, k - 1),
    [p, q] = point(path, k + 1)
  const a = (s === 1 ? Math.PI : 0) - Math.atan2(q - w, p - u)
  const at = (d) => [x + Math.sin(a) * d, z + Math.cos(a) * d, h]
  const [X, Z] = at(-2.93),
    gate = group(root, X, h, Z, a)
  entrance(gate, id, path, k, s, lang)
  return {
    id,
    group: gate,
    doorway: opening(gate),
    anchor: v(X, h + 1.5, Z),
    view: at(zone === 0 ? 1.26 : 1.75),
  }
}

// Combine the dressed stone, vaulted lining and baked shadow gradients by finish.
function faces(root, source, lit = true) {
  const p = [],
    u = [],
    ix = [],
    c = []
  function quad(a, b, d, e, color, dd = color) {
    const j = p.length / 3,
      w = a.distanceTo(b),
      h = a.distanceTo(e)
    ix.push(j, j + 1, j + 2, j, j + 2, j + 3)
    const x = a.x + a.z * 0.5,
      y = a.y + a.z * 0.7
    u.push(x, y, x + w, y, x + w, y + h, x, y + h)
    p.push(...a, ...b, ...d, ...e)
    c.push(...color, ...color, ...dd, ...dd)
  }
  quad.end = () => {
    const mat = source.clone()
    mat.side = T.DoubleSide
    mat.vertexColors = true
    mat.userData.shared = false
    mesh(root, geometry({ p, u, ix, c }), mat, 0, 0, 0, lit, lit)
  }
  return quad
}
const color = (hex, shade = 1) => new T.Color(hex).multiplyScalar(shade)
const rise = 1.47
function arch(face, inner, outer, z, depth, paint, offset = 0, count = 25, joint = 0) {
  const pt = (i, r, z) => v(Math.cos(i) * r, rise + Math.sin(i) * r + offset, z)
  for (let i = 0; i < count; i++) {
    const a = (PI * i) / count + joint,
      b = (PI * (i + 1)) / count - joint
    const base = paint(i)
    for (let d of [z, z - depth])
      face(pt(a, inner, d), pt(a, outer, d), pt(b, outer, d), pt(b, inner, d), base)
    for (let r of [inner, outer])
      face(pt(a, r, z), pt(b, r, z), pt(b, r, z - depth), pt(a, r, z - depth), base)
    if (joint)
      for (let t of [a, b])
        face(pt(t, inner, z), pt(t, outer, z), pt(t, outer, z - depth), pt(t, inner, z - depth), base)
  }
}
function entrance(root, id, path, k, side, lang) {
  const { oak, iron, black, cap, trim, gold } = finishes()
  const b = new Build(root),
    rand = rng(3914 + path.zone * 73)
  const dry = id === 'meerkat' || id === 'wombat'
  const stone = surface(dry ? 'sandstone' : 'travertine', 0xffffff, 1.26, 0.89, 0, 0.68)
  const rock = faces(root, stone)
  const brass = faces(root, gold)
  const lamp = unlit(0xffda8c)
  const amber = faces(root, lamp, false)
  const cream = dry ? 0xffdbac : 0xe6dbbc
  // A continuous stone apron meets the exact cut ends of the sloping deck.
  const worldToGate = (j) => {
    const [x, z, h] = point(path, j),
      [p, q] = point(path, j - 1),
      [u, w] = point(path, j + 1)
    const dir = Math.atan2(w - q, u - p)
    const span = side * (path.r + 0.33)
    return v(x - span * Math.sin(dir), h, z + span * Math.cos(dir))
      .sub(root.position)
      .applyAxisAngle(v(0, 1, 0), -root.rotation.y)
  }
  const ends = [-1, 0, 1].map((n) => worldToGate(k - n * side))
  const apron = ends.map((a) => a.clone().add(v(0, 0.029, 0.172)))
  for (let j = 0; j < 2; j++) {
    const a = apron[j],
      d = apron[j + 1]
    const base = (side) => v(side * 1.092, 0.014, -0.015)
    const inner = (h) => v(1.067 * h, ends[h + 1].y + 0.031, 0.201)
    rock(a, d, inner(j), inner(j - 1), color(cream))
    rock(inner(j - 1), inner(j), base(j), base(j - 1), color(cream))
    const edge = j === 1 ? 1 : -1
    rock(
      apron[edge + 1],
      inner(edge),
      inner(edge).add(v(0, -0.2, 0)),
      apron[edge + 1].clone().add(v(0, -0.2, 0)),
      color(cream, 0.56),
    )
    rock(
      inner(edge),
      base(edge),
      base(edge).add(v(0, -0.24, 0)),
      inner(edge).add(v(0, -0.23, 0)),
      color(cream, 0.56),
    )
    brass(
      inner(j - 1).add(v(0, 0.001, 0)),
      inner(j).add(v(0, 0.001, 0)),
      inner(j).add(v(0, 0.016, -0.025)),
      inner(j - 1).add(v(0, 0.016, -0.025)),
      color(0xffe6c6),
    )

    rock(a, d, d.clone().add(v(0, -0.17, 0)), a.clone().add(v(0, -0.17, 0)), color(cream, 0.55))
  }
  const creamLight = color(0xffdeac)
  // The barrel and steps continue on the far side of the open threshold.
  for (const s of [-1, 1]) {
    const x = s * 0.86
    b.pole(iron, v(x, -0.01, 0.18), v(x, 0.94, 0.18), 0.031)
    b.pole(cap, v(x, 0.93, 0.18), v(x, 0.93, -0.025), 0.043)
    b.ball(gold, x, 0.93, 0.2, 0.046)
  }
  // Segmented sandstone voussoirs, timber reveals and thin brass inlays.
  arch(rock, 1.092, 1.496, 0.07, 0.45, () => color(cream, 0.31))
  arch(rock, 1.119, 1.46, 0.133, 0.505, () => color(cream, rand(0.73, 1.16)), 0, 17, 0.0056)
  arch(brass, 1.087, 1.112, 0.154, 0.139, () => color(0xffde96, 1.64))
  arch(brass, 1.46, 1.489, 0.117, 0.075, () => color(0xffd497))
  arch(amber, 1.058, 1.073, 0.115, 0.038, () => creamLight)
  arch(rock, 1.047, 1.092, 0.089, 0.126, () => color(0x462e19))
  for (let s of [-1, 1]) {
    b.box(trim, s * 1.259, -0.193, -0.166, 0.429, 3.319, 0.492)
    b.box(gold, s * 1.1, 0.728, 0.136, 0.024, 1.48, 0.036)
    b.box(lamp, s * 1.065, 0.796, 0.103, 0.015, 1.34, 0.038)
    for (let j = 0; j < 5; j++) b.box(stone, s * 1.29, 0.147 + j * 0.294, -0.113, 0.34, 0.283, 0.491)
    b.box(stone, s * 1.322, -0.68, -0.131, 0.458, 1.79, 0.63)
    // Banked wing walls with a sheltered lamp on each pier.
    b.box(stone, s * 1.317, 1.504, -0.115, 0.435, 0.081, 0.595)
    b.box(black, s * 1.293, 1.249, 0.167, 0.172, 0.482, 0.065)
    b.box(lamp, s * 1.293, 1.249, 0.225, 0.129, 0.332, 0.094)
    for (let d of [-1, 1]) {
      b.box(gold, s * 1.293, 1.249 + 0.176 * d, 0.219, 0.172, 0.031, 0.159)
      b.box(black, s * 1.293 + 0.065 * d, 1.249, 0.275, 0.015, 0.356, 0.015)
    }
    b.box(black, s * 1.293, 1.462, 0.212, 0.214, 0.048, 0.224)
    b.box(oak, s * 0.814, 2.535, 0.113, 0.087, 0.536, 0.091)
    b.box(stone, s * 1.872, -0.564, -0.383, 0.812, 2.2, 0.731)
    b.box(cap, s * 1.872, 0.534, -0.384, 0.845, 0.057, 0.778)
    b.box(gold, s * 1.872, 0.546, -0.011, 0.852, 0.011, 0.061)
    b.box(trim, s * 1.872, 0.574, -0.384, 0.776, 0.046, 0.68)
    for (let j = 0; j < 10; j++) b.box(oak, s * (1.498 + j * 0.082), 0.236, -0.007, 0.054, 0.494, 0.051)
    b.box(iron, s * 1.872, 0.039, 0.023, 0.839, 0.11, 0.053)
  }
  rock.end()
  brass.end()
  amber.end()
  const width = 2.452
  b.box(cap, 0, 2.736, 0.178, width + 0.13, 0.699, 0.138)
  b.box(gold, 0, 2.736, 0.246, width + 0.044, 0.596, 0.027)
  b.box(black, 0, 3.089, 0.188, width + 0.235, 0.051, 0.327)
  b.box(lamp, 0, 3.057, 0.318, width + 0.045, 0.014, 0.026)
  for (let s of [-1, 1]) {
    b.box(gold, s * 1.243, 2.738, 0.264, 0.017, 0.586, 0.014)
    b.box(iron, s * 1.264, 2.734, 0.142, 0.054, 0.662, 0.237)
    for (let d of [-1, 1]) b.ball(gold, s * 1.241, 2.734 + d * 0.251, 0.277, 0.012)
  }
  panel(
    root,
    width,
    0.56,
    0,
    2.736,
    0.263,
    0,
    0,
    (ctx, l, W, H) => sign(ctx, l ?? lang, W, H, id),
    null,
    true,
    1024,
  )
  b.finish()
  bank(root, id, rand)
}
function sign(c, l, W, H, id) {
  const animal = catalog[id][['zh', 'en', 'ja'][l]].animal
  const title = stopsText.den[l]
  c.fillStyle = { meerkat: '#633723', wombat: '#2b4747', badger: '#223b39', rabbit: '#344731' }[id]
  c.fillRect(0, 0, W, H)
  c.strokeStyle = '#e7c479'
  c.lineWidth = 7
  c.lineJoin = c.lineCap = 'round'
  c.beginPath()
  c.moveTo(52, 163)
  c.lineTo(52, 107)
  c.arc(119, 107, 67, PI, TAU)
  c.lineTo(186, 163)
  c.moveTo(52, 163)
  c.lineTo(87, 163)
  c.lineTo(87, 180)
  c.lineTo(120, 180)
  c.lineTo(120, 197)
  c.lineTo(186, 197)
  c.moveTo(119, 82)
  c.lineTo(119, 142)
  c.moveTo(95, 118)
  c.lineTo(119, 142)
  c.lineTo(143, 118)
  c.stroke()
  {
    // Pair a small track with the stairs pictogram. Rabbits have elongated hind prints.
    c.save()
    c.translate(908, 120)
    c.rotate(-0.246)
    c.fillStyle = '#e7c479'
    const toe = (x, y, w, h, ang) => {
      c.beginPath()
      c.ellipse(x, y, w, h, ang, 0, TAU)
      c.fill()
    }
    if (id === 'rabbit') {
      toe(-18, -31, 13, 35, -0.18)
      toe(18, -30, 13, 35, 0.18)
      toe(3, 22, 10, 14, 0.2)
      toe(-7, 55, 10, 14, 0.2)
    } else {
      const count = id === 'meerkat' ? 4 : 5
      for (let j = 0; j < count; j++) {
        const d = j - (count - 1) / 2
        toe(27 * d, -41 + d * d * 5, 10, 17, d * 0.25)
        if (id === 'badger') toe(29 * d, -61 + d * d * 5, 3.1, 10, d * 0.24)
      }
      toe(-20, 17, 29, 25, -0.2)
      toe(20, 17, 29, 25, 0.2)
      toe(0, 7, 28, 26, 0)
    }
    c.restore()
  }
  c.fillStyle = '#fffbec'
  c.font = '600 88px "Noto Serif SC","Noto Serif JP",Georgia,serif'
  c.fillText(title, 232, 111, 564)
  c.fillStyle = '#f9d993'
  c.font = '500 58px Arial,"Noto Sans SC","Noto Sans JP",sans-serif'
  c.fillText(animal, 235, 193, 567)
}

// A planted earth bank wraps the stairwell. Its front rim follows the
// masonry, then rounds over the vault and tapers back to the existing soil.
function bank(root, id, r) {
  const dry = id === 'meerkat' || id === 'wombat'
  const bank = faces(
    root,
    surface(dry ? 'sparse_grass.jpg' : 'aerial_grass_rock.jpg', dry ? 0xffdda3 : 0xabc885, 2.4),
  )
  const leaves = faces(root, surface(null, 0xffffff))
  const stone = faces(root, surface('sandstone', dry ? 0xffdcad : 0xc2b69a, 0.86, 0.81))
  const ground = id === 'rabbit' || id === 'wombat' ? -1.57 : -0.92
  const turf = (angle, t) => {
    const stretch = Math.sin(PI * t)
    const pos = Math.sin(angle)
    const bulge = stretch * (0.17 * Math.sin(angle * 5.47 + t * 5) + 0.084 * Math.sin(angle * 14 - t * 9))
    const width = 1.392 + stretch * (2.3 - 0.47 * pos) + bulge
    const x = width * Math.cos(angle)
    const start = mix(
      rise + 1.42 * pos,
      ground + Math.pow(pos, 0.96) * (rise + 1.414 - ground),
      smooth(0.04, 0.31, t),
    )
    const y = ground + (start - ground + bulge + 0.21 * stretch) * (1 - smooth(0.3, 1, t))
    const z = -0.19 - (1 - pos) * 0.26 - 4.1 * t + 0.11 * Math.sin(angle * 3.1) * stretch
    return v(x, y, z)
  }
  for (let i = 0; i < 32; i++) {
    const a = (PI * i) / 32,
      b = (PI * (i + 1)) / 32
    for (let j = 0; j < 20; j++) {
      let t = j / 20,
        u = (j + 1) / 20
      const tint = (q) => color(0xffffff, mix(0.32, 1.08, smooth(0, 0.27, q)) * (0.51 + 0.49 * Math.sin(a)))
      bank(turf(a, t), turf(b, t), turf(b, u), turf(a, u), tint(t), tint(u))
    }
  }
  for (let a of [0, PI])
    for (let n = 0; n < 20; n++) {
      let p = turf(a, n / 20),
        q = turf(a, (n + 1) / 20)
      bank(p, q, v(q.x, ground, q.z), v(p.x, ground, p.z), color(0xffffff, 0.56), color(0xffffff, 0.31))
    }
  bank.end()
  // Outer coping returns under the mound, closing the shoulders at the arch.
  for (let i = 0; i < 32; i++) {
    const a = (PI * i) / 32,
      b = (PI * (i + 1)) / 32
    const lip = (u) => v(1.48 * Math.cos(u), rise + 1.48 * Math.sin(u), 0.015)
    const heel = (u) => turf(u, 0)
    stone(lip(a), lip(b), heel(b), heel(a), color(0x9a7f61))
  }
  stone.end()
  const palette = {
    meerkat: [0xad9d48, 0xb7b256, 0xc0ad68, 0x657432],
    wombat: [0x738840, 0x77944b, 0x69855d, 0x7d9940],
    badger: [0x627732, 0x8c9942, 0x86a636, 0x475f36],
    rabbit: [0x648936, 0x7c9f39, 0x7d9e66, 0x467838],
  }[id]
  // Individually curved blades and short rosettes at the edge of the turf.
  function tuft(anchor, size, broad) {
    const tone = palette[Math.floor(r() * palette.length)]
    for (let j = 0; j < (broad ? 17 : 10); j++) {
      const a = r(0, TAU),
        dx = Math.cos(a),
        dz = Math.sin(a)
      const height = r(0.6, 1.25) * size,
        width = (broad ? 0.052 : 0.017) * height,
        bend = r(0.26, 0.9)
      const base = anchor.clone().add(v(r(-0.08, 0.08), -0.047, r(-0.08, 0.08)))
      const pt = (t, s) =>
        base
          .clone()
          .add(
            v(
              (dx * bend * t + (dz * width * s) / height) * height,
              height * t * (1.52 - t * bend),
              (dz * bend * t - (dx * width * s) / height) * height,
            ),
          )
      const tip = color(tone, r(1.18, 1.97)),
        mid = color(tone, r(0.88, 1.12))
      leaves(pt(0, -0.52), pt(0, 0.52), pt(0.56, 1), pt(0.56, -1), color(tone, 0.16), mid)
      leaves(pt(0.56, -1), pt(0.56, 1), pt(1, 0.03), pt(1, -0.03), mid, tip)
    }
  }
  // Seed heads on slender stalks above the planter leaves.
  const buds = { meerkat: 0xffe399, rabbit: 0xe9c8d6, badger: 0xffcd48, wombat: 0xf98541 }
  function stem(x, z, h) {
    const tilt = r(-0.126, 0.133),
      y = 0.61
    const c = color(palette[1], 1.6)
    leaves(
      v(x - 0.003, y, z),
      v(x + 0.003, y, z),
      v(x + tilt + 0.003, y + h, z),
      v(x + tilt - 0.003, y + h, z),
      c,
    )
    const ink = color(buds[id], 1.3)
    const w = dry ? 0.015 : 0.024
    for (let q of [0, PI / 2]) {
      let a = v(Math.cos(q) * w, 0, Math.sin(q) * w)
      let head = v(x + tilt, y + h, z)
      leaves(
        head.clone().add(v(0, -0.013, 0)),
        head.clone().add(a),
        head.clone().add(v(tilt * 0.069, dry ? 0.107 : 0.035, 0)),
        head.clone().sub(a),
        ink,
      )
    }
  }
  for (let i = 0; i < (lite ? 207 : 417); i++) {
    let a = r(0.21, PI - 0.21),
      t = r(0.06, 0.73)
    let p = turf(a, t)
    if (Math.abs(p.x) < 1.4 && t < 0.22) continue
    tuft(p, r(0.16, 0.38), i % 4 === 0)
  }
  for (let s of [-1, 1])
    for (let i = 0; i < 23; i++) {
      let a = r(0.17, 1.11)
      let t = r(0.048, 0.22)
      const p = turf(s > 0 ? a : PI - a, t)
      if (Math.abs(p.x) > 1.57) tuft(p, r(0.296, 0.513), true)
    }
  for (let s of [-1, 1])
    for (let i = 0; i < 27; i++) {
      let x = r(1.548, 2.218),
        z = r(-0.56, -0.174)
      let h = r(0.18, 0.443) + (x < 1.65 ? 0.21 : 0)
      tuft(v(x * s, 0.597, z), h, i % 3 !== 0)
      if (i % 2 === 0) stem(x * s, z, h + r(0.064, 0.142))
    }
  leaves.end()
}
