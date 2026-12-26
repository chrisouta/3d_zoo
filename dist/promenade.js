import { frames, lane, code, projection, spurs } from './delta.js'
import * as T from './three.module.min.js'
import { areas } from './plan.js'
import { catalog } from './catalog.js'
import {
  PI,
  TAU,
  DEG,
  v,
  rng,
  night,
  group,
  mesh,
  matrix,
  geometry,
  shade,
  Build,
  unlit,
  surface,
  instances,
  width,
  half,
  radius,
  turn,
  lite,
  cycle,
} from './space.js'
export const finishes = () => {
  const iron = surface('bronze', 0x4e5354, 1.4, 0.47, 0.51, 0.24),
    black = surface(null, 0x242921, 1, 0.59, 0.34)
  const oak = surface('walnut', 0xe8cfab, 2, 0.59, 0, 0.37),
    cap = surface('wood_dark', 0xe3cab4, 2, 0.4, 0, 0.27)
  const gold = surface('bronze', 0xe3b874, 1.6, 0.43, 0.47),
    white = unlit(0xfff0c8)
  const trim = surface('blackoak', 0x94867d, 1.7, 0.56, 0, 0.36)
  return { iron, black, oak, cap, gold, white, trim }
}
const signage = new Set(),
  languages = ['zh', 'en', 'ja']
let language = 0
export const setLanguage = (k) => {
  language = k
  for (const sign of signage) sign.paint()
}
const font = 'Marcellus,"Noto Serif SC","Noto Serif JP",serif'
const sans = 'Arial,"Noto Sans SC","Noto Sans JP",sans-serif'
function writing(ctx, s, x, y, size, ink = '#152f28', face = font, limit = 956, align = 'left') {
  ctx.font = size + 'px ' + face
  ctx.textAlign = align
  ctx.fillStyle = ink
  ctx.fillText(s, x, y, limit)
}
export function panel(root, w, h, x, y, z, yaw, tilt, draw, id, lit = false, px = 768) {
  const cv = document.createElement('canvas')
  cv.width = px
  cv.height = Math.round((px * h) / w)
  const ctx = cv.getContext('2d')
  const map = new T.CanvasTexture(cv)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  const mat = lit
    ? new T.MeshBasicMaterial({ map, toneMapped: false })
    : new T.MeshLambertMaterial({ map, emissive: 0xffffff, emissiveMap: map, emissiveIntensity: 0.18 })
  const board = mesh(root, new T.PlaneGeometry(w, h), mat, x, y, z, false, !lit)
  board.rotation.order = 'YXZ'
  board.rotation.set(tilt, yaw, 0)
  const sign = {
    paint() {
      ctx.save()
      ctx.scale(px / 1024, px / 1024)
      draw(ctx, language, 1024, (1024 * h) / w)
      ctx.restore()
      map.needsUpdate = true
    },
  }
  function forget() {
    signage.delete(sign)
  }
  board.userData.repaint = sign.paint
  sign.paint()
  signage.add(sign)
  mat.addEventListener('dispose', forget)
  if (id) board.userData.link = id
  board.userData.localMap = true
  return board
}
export function plaque(root, id, x, y, z, yaw = 0, tilt = 0, w = 0.81, lit = false, section) {
  const a = catalog[id]
  if (!a) return
  const h = w * 0.4125,
    depth = Math.min(w * 0.038, 0.035)
  const mount = group(root, x, y, z, yaw)
  mount.rotation.order = 'YXZ'
  mount.rotation.x = tilt
  let { black, gold } = finishes()
  let b = new Build(mount)
  b.box(black, 0, 0, -depth * 0.5, w + 0.016, h + 0.016, depth)
  b.box(gold, 0, h / 2 + 0.003, -0.002, w + 0.014, 0.006, 0.008)
  b.finish()
  const draw = (ctx, l, W, H) => {
    const main = a[languages[l]],
      line = areas[section]?.color || '#355047'
    ctx.fillStyle = '#f3f1e9'
    ctx.fillRect(0, 0, W, H)
    ctx.fillStyle = line
    ctx.fillRect(0, 0, 19, H)
    ctx.fillStyle = '#cccbc1'
    ctx.fillRect(59, 253, 904, 2)
    writing(ctx, main.animal, 62, 127, 83, '#182c23', font, 890)
    writing(ctx, a.latin, 64, 207, 46, '#44584d', 'Georgia,serif', 904)
    const line2 = l === 1 ? a.zh.animal + '     ' + a.ja.animal : a.en.animal
    writing(ctx, line2, 63, 336, 44, '#35463e', sans, 575)
    const num =
      a.size >= 1
        ? a.size + ' m'
        : a.size < 0.01
          ? +(a.size * 1000).toFixed(1) + ' mm'
          : +(a.size * 100).toFixed(2) + ' cm'
    writing(ctx, main.metric + '   ' + num, 966, 338, 41, line, sans, 314, 'right')
  }
  return panel(mount, w, h, 0, 0, 0.002, 0, 0, draw, id, lit, lit ? 640 : 768)
}
export function nameBoard(root, i, x, y, z, yaw, scale = 1) {
  const area = areas[i]
  const draw = (ctx, l, W, H) => {
    ctx.fillStyle = '#182f29'
    ctx.fillRect(0, 0, W, H)
    ctx.strokeStyle = '#bfa371'
    ctx.lineWidth = 3
    ctx.strokeRect(13, 13, W - 26, H - 26)
    writing(ctx, code(i), 54, 149, 95, '#e3c990')
    ctx.fillStyle = '#927e5e'
    ctx.fillRect(209, 57, 2, H - 114)
    writing(ctx, area.title[l], 256, 121, 73, '#fffbee', font, 726)
    writing(
      ctx,
      l === 1 ? area.title[0] + '    ' + area.title[2] : area.title[1],
      258,
      182,
      36,
      '#dbc9a6',
      sans,
      726,
    )
  }
  panel(root, 3.6 * scale, 0.81 * scale, x, y, z, yaw, 0, draw, 'zone-' + i, true)
}
export function gate(root, i, x, indoor = false) {
  const b = new Build(root),
    { iron, black, oak, cap, gold, white } = finishes()
  const high = indoor ? 3.7 : 4.18
  for (const s of [-1, 1]) {
    let z = s * 2.93
    b.box(iron, x, high / 2, z, 0.19, high, 0.2)
    b.box(cap, x + 0.098, high / 2, z, 0.022, high, 0.16)
    b.box(cap, x - 0.098, high / 2, z, 0.022, high, 0.16)
    b.box(black, x, 0.26, z, 0.32, 0.52, 0.33)
    b.box(gold, x, 0.51, z, 0.33, 0.025, 0.34)
    b.pole(iron, v(x, high - 1, z), v(x, high - 0.13, z - s * 0.93), 0.063)
    b.box(gold, x, high - 0.4, z, 0.224, 0.032, 0.24)
  }
  b.box(iron, x, high, 0, 0.26, 0.25, 7.15)
  b.box(oak, x, high + 0.15, 0, 0.46, 0.09, 7.4)
  for (let j = -5; j <= 5; j++) {
    b.box(cap, x, high + 0.24, j * 0.67, 1.85, 0.13, 0.14)
    b.box(iron, x, high + 0.309, j * 0.67, 1.87, 0.012, 0.147)
  }
  for (let k = 0; k < 13; k++) b.box(oak, x - 0.94 + k * 0.156, high + 0.36, 0, 0.089, 0.086, 7.52)
  b.box(black, x, high - 0.49, 0, 0.128, 0.86, 3.69)
  for (let s of [-1, 1]) {
    b.box(iron, x + 0.24 * s, high - 0.09, 0, 0.21, 0.105, 2)
    b.box(white, x + 0.24 * s, high - 0.15, 0, 0.14, 0.012, 1.96)
  }
  nameBoard(root, i, x - 0.069, high - 0.49, 0, -PI / 2)
  nameBoard(root, i, x + 0.069, high - 0.49, 0, PI / 2)
  b.finish()
}
export function bench(b, x, z, back = 1) {
  const { black, oak, iron } = finishes()
  for (let i = -2; i <= 2; i++) b.box(oak, x, 0.441, z + i * 0.118, 2.16, 0.057, 0.105)
  for (let j = 0; j < 3; j++)
    b.box(oak, x, 0.62 + j * 0.123, z + (0.31 + j * 0.023) * back, 2.16, 0.106, 0.043, 0, 0.17 * back)
  for (let s of [-1, 1]) {
    let d = x + 0.84 * s
    b.box(iron, d, 0.398, z, 0.064, 0.05, 0.6)
    for (let k of [-1, 1]) b.box(black, d, 0.204, z + 0.218 * k, 0.081, 0.398, 0.09)
    b.box(iron, d, 0.664, z + 0.366 * back, 0.052, 0.549, 0.055, 0, 0.17 * back)
    b.box(black, d, 0.046, z, 0.123, 0.06, 0.604)
    b.box(black, d, 0.603, z - 0.026, 0.043, 0.038, 0.456)
    b.box(black, d, 0.529, z - 0.235, 0.043, 0.168, 0.048)
  }
}
const glass = new T.MeshPhysicalMaterial({
  color: 0xc1dae1,
  transparent: true,
  opacity: 0.022,
  depthWrite: false,
  roughness: 0.19,
  metalness: 0.17,
  side: T.DoubleSide,
  envMapIntensity: 0.43,
})
export function rail(b, side, start, end, y = 0, wall = false, at = 3.065) {
  const { iron, black, oak, cap, gold } = finishes(),
    z = side * at
  const length = end - start,
    n = Math.round(length / 2.49),
    c = (end + start) / 2
  if (length < 0.18) return
  b.box(black, c, 0.043 + y, z, length, 0.086, 0.216)
  b.box(iron, c, 0.951 + y, z, length, 0.073, 0.108)
  b.box(cap, c, 1.021 + y, z, length, 0.083, 0.157)
  b.box(oak, c, 1.067 + y, z, length, 0.018, 0.146)
  b.box(gold, c, 0.92 + y, z - side * 0.061, length, 0.013, 0.01)
  if (!wall)
    for (let j = 0; j < 4; j++) {
      b.pole(iron, v(start, 0.206 + y + 0.188 * j, z), v(end, 0.206 + y + 0.188 * j, z), 0.0067)
    }
  else {
    b.box(glass, c, y + 1.46, z + side * 0.155, length, 2.9, 0.018)
    b.box(iron, c, y + 2.919, z + side * 0.155, length, 0.044, 0.06)
    b.box(iron, c, y + 0.17, z, length, 0.11, 0.085)
  }
  for (let j = 0; j <= n; j++) {
    let x = mixRail(start, end, j / (n || 1))
    b.box(iron, x, y + 0.492, z, 0.063, 0.969, 0.079)
    b.box(black, x, y + 0.114, z, 0.153, 0.068, 0.175)
    b.box(black, x, y + 0.878, z, 0.093, 0.082, 0.11)
    b.box(gold, x, y + 0.87, z - side * 0.06, 0.026, 0.026, 0.008)
    if (wall && j % 2 === 0) b.box(iron, x, y + 1.475, z + side * 0.16, 0.043, 2.94, 0.084)
  }
}
function mixRail(a, b, t) {
  return a + 0.05 + (b - a - 0.1) * t
}
export function decking(b, i, type = 'wood') {
  const { oak, iron, black, trim, gold } = finishes()
  const depth = 6.4
  b.box(black, 0, -0.34, 0, width, 0.58, depth)
  if (type === 'wood') {
    const r = rng(8317 + i * 904),
      count = 332
    const timber = [0xd1b79d, 0xc9ae90, 0xd1af96, 0xc4a688, 0xbaa087].map((c) =>
      surface('walnut', c, 2.8, 0.72, 0, 0.34),
    )
    for (let k = 0; k < count; k++) {
      const x = -half + ((k + 0.5) * width) / count
      b.box(timber[Math.floor(r() * 5)], x, -0.03, 0, width / count - 0.006, 0.06, depth)
      if (!lite && k > 10 && k < count - 10)
        for (let z of [-2.65, 0, 2.65]) {
          b.box(iron, x - 0.048, 0.0007, z, 0.013, 0.0015, 0.013)
          b.box(iron, x + 0.048, 0.0007, z, 0.013, 0.0015, 0.013)
        }
    }
    for (let z of [-2.84, 2.84]) {
      b.box(trim, 0, 0.008, z, width, 0.016, 0.146)
      b.box(gold, 0, 0.017, z, width, 0.004, 0.016)
    }
  } else {
    let stone = surface(type, type === 'terrazzo' ? 0xc5bbac : 0xc7c1b5, 2.7, 0.47, 0, 0.32)
    for (let j = 0; j < 54; j++)
      for (let k = -2; k <= 2; k++) {
        let x = ((j - 26.5) * width) / 54
        b.box(stone, x, -0.0475, k * 1.28, width / 54 - 0.004, 0.095, 1.277)
      }
    for (let z of [-2.4, 2.4]) b.box(gold, 0, 0.002, z, width, 0.008, 0.04)
  }
  // Marble landings bridge the bevels at every turn of the polygon.
  for (const s of [-1, 1]) {
    b.box(surface('travertine', 0xbfb49c), s * (half - 0.41), s > 0 ? -0.045 : -0.046, 0, 1.69, 0.104, 6.45)
  }
}
export function promenade(root, i, stops) {
  const { gold, iron, black, oak } = finishes(),
    b = new Build(root)
  // Small tilted reading shelves follow the bends of the walk. Birds on the
  // opposite bank are identified from the high branch nearest their perch.
  const f = frames[i],
    branch = spurs.find((p) => p.zone === i)
  for (const e of stops) {
    const side = e.side || -1
    const station = e.sign ?? e.x + (e.x < 0 ? -1 : 1) * (Math.abs(e.x) > 28 ? 1.2 : 1.89)
    let [x, z, h] = lane(i, station)
    let dir = Math.atan2(lane(i, x + 0.2)[1] - lane(i, x - 0.2)[1], 0.4)
    let radius = 2.45
    if (side > 0 && branch) {
      const samples = branch.points.map(([u, w, y]) => [...f.local(u, w), y - f.y])
      let best = 1
      for (let j = 2; j < samples.length - 1; j++)
        if (Math.abs(samples[j][0] - x) < Math.abs(samples[best][0] - x)) best = j
      ;[x, z, h] = samples[best]
      const u = samples[best - 1],
        w = samples[best + 1]
      dir = Math.atan2(w[1] - u[1], w[0] - u[0])
      radius = 1.834
      e.view = [x, z, h]
    }
    const c = Math.cos(dir),
      s = Math.sin(dir)
    x -= side * radius * s
    z += side * radius * c
    for (let k of [-1, 1]) {
      b.box(iron, x + k * 0.23 * c, h + 0.457, z + k * 0.23 * s, 0.042, 0.914, 0.058, -dir)
      b.box(black, x + k * 0.23 * c, h + 0.027, z + k * 0.23 * s, 0.117, 0.056, 0.118, -dir)
    }
    const high = side < 0 && [1, 2, 3, 8, 10, 13, 14, 15, 16].includes(i)
    plaque(
      root,
      e.id,
      x,
      h + (side < 0 ? (high ? 0.863 : 0.94) : 1.113),
      z,
      (side > 0 ? PI : 0) - dir,
      -0.857,
      0.793,
      false,
      i,
    )
  }
  b.finish()
}
