import { plazas } from './commons.js'
import * as T from './three.module.min.js'
import {
  v,
  PI,
  TAU,
  DEG,
  turn,
  radius,
  half,
  width,
  point,
  local,
  cycle,
  precinct,
  group,
  mesh,
  lite,
  rng,
  clamp,
  matrix,
  instances,
  Build,
  surface,
  unlit,
  shade,
  colorMap,
  geometry,
  time,
} from './space.js'
import { areas } from './plan.js'
import { finishes, panel, bench } from './promenade.js'
import { backdrop } from './valley.js'
import { isSea, isGallery, HUB, hamlets, projection, posts, frames } from './delta.js'
export const pavilionRadius = 16.85
export const hubName = ['湖心导览亭', 'Lake Pavilion', '湖の案内所']
const round = new T.CylinderGeometry(1, 1, 1, 96)
function dome(root) {
  const photos = []
  const b = new Build(root),
    { gold, iron, black, cap, oak, white } = finishes()
  const paving = surface('travertine', 0xd3c8ad, 0.128, 0.6, 0, 0.35)
  const stone = surface('concrete_wall', 0xc2b492, 1.66, 0.65, 0, 0.29)
  const frame = surface('bronze', 0x496258, 2.24, 0.48, 0.38, 0.24)
  const rose = surface('bronze', 0xc29051, 0.234, 0.47, 0.49, 0.33)
  const glow = unlit(0xfff5cc)
  function cylinder(mat, r, y, h) {
    b.add(round, mat, matrix(0, y, 0, r, h, r))
  }
  cylinder(frame, 17.05, -0.59, 1)
  cylinder(paving, 17, -0.072, 0.159)
  cylinder(rose, 9.83, 0.013, 0.018)
  cylinder(paving, 9.72, 0.023, 0.007)
  cylinder(frame, 3.54, 0.032, 0.016)
  cylinder(rose, 3.37, 0.045, 0.018)
  cylinder(stone, 3.298, 0.052, 0.014)
  // Compass rose cut into the limestone.
  let p = [],
    ix = [],
    c = []
  for (let j = 0; j < 16; j++) {
    let a = (j * PI) / 8,
      W = j % 2 ? 0.21 : 0.33,
      R = j % 2 ? 1.81 : 3.17
    for (let s of [-1, 1]) {
      let k = p.length / 3
      p.push(
        0,
        0.061,
        0,
        R * Math.sin(a),
        0.061,
        -R * Math.cos(a),
        -0.613 * Math.cos(a + PI / 2) + s * W * Math.cos(a),
        0.061,
        -0.613 * Math.sin(a + PI / 2) + s * W * Math.sin(a),
      )
      ix.push(k, k + 1, k + 2)
      for (let t = 0; t < 3; t++) c.push(...(s === 1 ? [0.46, 0.31, 0.154] : [0.061, 0.088, 0.065]))
    }
  }
  mesh(
    root,
    geometry({ p, c, ix }),
    new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }),
    0,
    0,
    0,
    false,
    true,
  )
  const segments = 48
  let vertices = [],
    ind = []
  const lathe = (j, l) => {
    let a = (TAU * j) / segments,
      theta = (l * 1.448) / 10
    return v(
      11.66 * Math.sin(a) * Math.cos(theta),
      5.35 + 7.22 * Math.sin(theta),
      -11.66 * Math.cos(a) * Math.cos(theta),
    )
  }
  for (let j = 0; j < segments; j++) {
    let a = (TAU * j) / segments,
      angle = a + PI / segments
    let s = Math.sin(a),
      q = -Math.cos(a),
      x = s * 10.85,
      z = q * 10.85
    let shine = () => v(Math.sin(angle) * 11.52, 5, -Math.cos(angle) * 11.52)
    const beside = projection(Math.sin(angle) * 16.81, -Math.cos(angle) * 16.81, true).dist < 3.31
    if (!beside) {
      let x = Math.sin(angle) * 16.81,
        z = -Math.cos(angle) * 16.81
      b.box(iron, x, 0.51, z, 2.213, 1, 0.061, -angle)
      b.box(cap, x, 1.055, z, 2.227, 0.096, 0.17, -angle)
      b.box(rose, x, 0.966, z, 2.216, 0.034, 0.131, -angle)
      b.box(stone, x, 0.5, z, 2.137, 0.93, 0.112, -angle)
    }
    if (j % 4 === 2 && posts[(j - 2) / 4] != null) {
      b.pole(frame, v(x, 0.17, z), v(x, 5.34, z), 0.179)
      b.box(stone, x, 0.417, z, 0.743, 0.813, 0.736, -a)
      b.box(rose, x, 0.836, z, 0.796, 0.054, 0.779, -a)
      b.box(stone, x, 0.906, z, 0.841, 0.085, 0.839, -a)
      b.pole(gold, v(x, 4.312, z), v(x, 4.47, z), 0.231)
      for (let d of [-1, 1])
        b.pole(frame, v(x, 3.87, z), v(x + 1.59 * Math.cos(a) * d, 5.09, z + 1.59 * Math.sin(a) * d), 0.079)
      b.pole(iron, v(x, 4.3, z), v(x * 0.898, 4.3, z * 0.898), 0.039)
      b.pole(black, v(x * 0.898, 4.3, z * 0.898), v(x * 0.898, 3.943, z * 0.898), 0.03)
      b.ball(glow, x * 0.898, 3.88, z * 0.898, 0.36, 0.284, 0.36)
      b.pole(black, v(x * 0.898, 4.136, z * 0.898), v(x * 0.898, 4.192, z * 0.898), 0.261)
      const seating = group(root, Math.sin(a) * 13.16, 0, -Math.cos(a) * 13.16, PI - a)
      const seat = new Build(seating)
      bench(seat, 0, 0, 1)
      seat.finish()
      shade(seating, [[0, 0.035, 0, 3.36, 1.69]], 0.63)
    }
    b.box(frame, Math.sin(angle) * 11.35, 5.144, -Math.cos(angle) * 11.35, 1.514, 0.412, 1.63, -angle)
    b.box(gold, Math.sin(angle) * 10.51, 5.21, -Math.cos(angle) * 10.51, 1.414, 0.073, 0.152, -angle)
    for (let l = 0; l < 10; l++) {
      let corners = [lathe(j, l), lathe(j + 1, l), lathe(j + 1, l + 1), lathe(j, l + 1)]
      let at = vertices.length / 3
      for (let pt of corners) vertices.push(...pt.toArray())
      ind.push(at, at + 1, at + 2, at, at + 2, at + 3)
      b.pole(frame, corners[0], corners[3], j % 2 ? 0.055 : 0.097)
      b.pole(l === 9 ? gold : frame, corners[2], corners[3], l === 9 ? 0.112 : 0.042)
    }
  }
  cylinder(frame, 1.63, 12.57, 0.32)
  cylinder(gold, 1.68, 12.758, 0.066)
  b.ball(gold, 0, 13, 0, 0.491, 0.554, 0.491)
  let mat = new T.MeshPhysicalMaterial({
    color: 0x86b8c6,
    transparent: true,
    opacity: 0.23,
    depthWrite: false,
    side: T.DoubleSide,
    envMapIntensity: 0.67,
    metalness: 0.56,
    roughness: 0.19,
  })
  mesh(root, geometry({ p: vertices, ix: ind }), mat, 0, 0, 0, false, false)
  b.finish()
  for (let j = 0; j < 12; j++) {
    if (posts[j] == null) continue
    let a = (j + 0.5) * turn
    const board = group(root, Math.sin(a) * 9.363, 0, -Math.cos(a) * 9.363, -a)
    const q = new Build(board)
    q.box(iron, 0, 1.63, 0, 2.71, 1.76, 0.174)
    q.box(rose, 0, 1.63, 0.091, 2.663, 1.711, 0.03)
    q.box(stone, 0, 0.4, 0, 2.74, 0.8, 0.412)
    q.box(rose, 0, 0.136, 0, 2.82, 0.038, 0.53)
    q.finish()
    photos.push(() => galleryPhoto(board, posts[j]))
  }
  return () => Promise.all(photos.map((f) => f()))
}
function galleryPhoto(board, j) {
  const photo = new Image(),
    title = hamlets[j].name
  let banner = panel(
    board,
    2.62,
    1.65,
    0,
    1.63,
    0.11,
    0,
    0,
    (ctx, l, w, h) => {
      ctx.fillStyle = '#f1ede0'
      ctx.fillRect(0, 0, w, h)
      if (photo.naturalWidth)
        ctx.drawImage(photo, 0, 0, photo.naturalWidth, photo.naturalWidth * 0.445, 15, 15, 994, 442)
      ctx.fillStyle = '#846432'
      ctx.font = '89px Marcellus,Georgia'
      ctx.fillText(String.fromCharCode(65 + j), 43, 581)
      ctx.fillStyle = '#133326'
      ctx.font = '64px Marcellus,"Noto Serif SC","Noto Serif JP",serif'
      ctx.fillText(title[l], 213, 556, 735)
      ctx.fillStyle = '#577062'
      ctx.font = '36px Marcellus,"Noto Sans SC","Noto Sans JP",sans-serif'
      ctx.fillText(title[l === 1 ? 0 : 1], 216, 611, 713)
    },
    'zone-' + hamlets[j].lead,
    true,
    896,
  )
  return new Promise((resolve) => {
    photo.onload = () => {
      banner.userData.repaint()
      resolve()
    }
    photo.onerror = resolve
    photo.src = 'views/zone-' + hamlets[j].lead + '.webp'
  })
}
export function park(scene) {
  const lake = group(scene),
    hub = group(lake)
  const signs = []
  const background = backdrop(lake)
  let full = false
  const fill = dome(hub)
  const plaza = plazas(lake)
  const boards = () =>
    full || (full = Promise.all([fill(), import('./pavilion.js').then((m) => m.pavilion(hub))]))
  return {
    lake,
    hub,
    boards,
    shops: plaza.shops,
    signs,
    show(i, loaded, pos, viewing, over = false) {
      const d = Math.hypot(pos.x, pos.z)
      plaza.show(pos, viewing, over)
      hub.visible = over || (!viewing && d < 163)
      if (!over && d < 46 && !full) boards()
      const inside = !!viewing?.opt.sea
      lake.visible = !inside
      if (!inside) background(pos, viewing, over, loaded, i)
    },
    hits() {
      signs.length = 0
      if (lake.visible)
        lake.traverseVisible((m) => {
          if (m.isMesh && m.userData.link) signs.push(m)
        })
      return signs
    },
  }
}
