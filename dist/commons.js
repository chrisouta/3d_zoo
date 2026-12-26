import { colleagues } from './park-life.js'
import * as T from './three.module.min.js'
import { Build, group, shade, surface, v, matrix, time, lite } from './space.js'
import { finishes, panel } from './promenade.js'
import { code, lane, isLand, isGallery } from './delta.js'
import { areas } from './plan.js'
import { locales } from './words.js'
import { measure } from './collection.js'
import { concessions, screenSite, features, stopsText } from './stops.js'
import { kiosk } from './refreshments.js'
import { pedestrian } from './visitors.js'

function assignLink(group, link) {
  group.traverse((o) => {
    if (o.isMesh) o.userData.link = link
  })
}
function guest(root, role, seed, x, y, z, yaw) {
  const person = pedestrian(root, role, seed)
  const g = person.group
  g.position.set(x, y + 0.005, z)
  g.rotation.y = yaw
  shade(g, [[0, 0.013, 0, role === 'child' ? 0.53 : 0.76, role === 'child' ? 0.42 : 0.56]], 0.5)
  return (dt, t, eye) => {
    const range = Math.hypot(eye.x - x, eye.z - z)
    g.visible = range < (lite ? 46 : 68) && (Math.abs(eye.y - y - 1.65) > 1 || range > 0.86)
    if (g.visible) person.update(dt, t, range)
  }
}
// Local screen images are the same WebGL photographs that appear in the field guide.
function reader(root, i, grouping) {
  const { oak, black, iron, gold, cap, white } = finishes()
  const b = new Build(root)
  const w = 1.683,
    h = 1.048,
    y = 1.573
  for (let side of [-1, 1]) {
    b.box(iron, side * 0.682, 1.128, 0, 0.097, 2.25, 0.148)
    b.box(oak, side * 0.683, 1.118, 0.085, 0.065, 2.21, 0.028)
    b.box(gold, side * 0.682, 0.13, 0, 0.137, 0.052, 0.185)
    b.box(black, side * 0.684, 0.05, 0, 0.264, 0.098, 0.356)
  }
  b.box(iron, 0, y, 0.09, w + 0.123, h + 0.122, 0.12)
  b.box(black, 0, y, 0.157, w + 0.068, h + 0.073, 0.027)
  b.box(gold, 0, 2.216, 0.054, 1.986, 0.029, 0.527)
  b.box(cap, 0, 2.265, 0.054, 2.039, 0.078, 0.547)
  b.box(white, 0, 2.191, 0.295, 1.763, 0.018, 0.024)
  b.box(iron, 0, 0.951, 0.166, 1.66, 0.067, 0.135)
  b.box(gold, -0.681, 0.958, 0.238, 0.186, 0.018, 0.01)
  for (let k = 0; k < 12; k++) b.box(black, 0.48 + 0.019 * k, 0.953, 0.236, 0.009, 0.031, 0.009)
  b.finish()
  const list = areas[i].items,
    sorted = [...list].sort((a, b) => Number(b.id === features[i]) - Number(a.id === features[i]))
  let photo, pending
  let slot = 0
  const board = panel(
    root,
    w,
    h,
    0,
    y,
    0.175,
    0,
    0,
    (g, l, W, H) => {
      const e = sorted[slot],
        text = e[locales[l]]
      g.fillStyle = '#153e34'
      g.fillRect(0, 0, W, H)
      if (photo?.naturalWidth) g.drawImage(photo, 0, 0, W, H)
      const grad = g.createLinearGradient(0, H * 0.25, 0, H)
      grad.addColorStop(0, 'rgba(9,24,17,0)')
      grad.addColorStop(1, '#0c231edf')
      g.fillStyle = grad
      g.fillRect(0, 0, W, H)
      g.fillStyle = '#143d33'
      g.fillRect(26, 26, 348, 64)
      g.fillStyle = '#fff5cf'
      g.font = '34px Arial,sans-serif'
      g.fillText(code(i) + '   /   ' + stopsText.screen[l], 50, 70, 297)
      g.fillStyle = '#ffffff'
      g.font = 'bold 77px "Noto Serif SC","Noto Serif JP",serif'
      g.fillText(text.animal, 49, H - 100, 751)
      g.font = 'italic 37px Georgia'
      g.fillText(e.latin, 50, H - 43, 596)
      g.font = '37px sans-serif'
      g.fillStyle = '#f6d29a'
      g.fillText(text.metric + '  ' + measure(e.size), 684, H - 43, 296)
      g.beginPath()
      g.arc(W - 99, H - 165, 56, 0, Math.PI * 2)
      g.strokeStyle = '#fffbec'
      g.lineWidth = 5
      g.stroke()
      g.beginPath()
      g.moveTo(W - 113, H - 193)
      g.lineTo(W - 71, H - 165)
      g.lineTo(W - 113, H - 137)
      g.fill()
    },
    null,
    true,
    lite ? 640 : 896,
  )
  // Commit the picture, caption and click target together after decoding.
  function load(index) {
    const image = new Image()
    pending = image
    image.decoding = 'async'
    image.src = 'views/' + sorted[index].id + '.webp'
    image.decode().then(
      () => {
        if (pending !== image) return
        pending = null
        slot = index
        photo = image
        board.userData.repaint()
      },
      () => {
        if (pending === image) pending = null
      },
    )
  }
  board.material.addEventListener('dispose', () => {
    pending = photo = null
  })
  assignLink(root, 'talk/' + i)
  let last
  grouping.push((dt, t, eye) => {
    if (pending || Math.hypot(eye.x - root.position.x, eye.z - root.position.z) > 38) return
    if (t < last) last = t
    if (last == null || t - last > 10.5) {
      last = t
      load(photo ? (slot + 1) % list.length : 0)
    }
  })
  return () => sorted[slot].id
}
export function lecture(block) {
  const i = block.i,
    p = screenSite(i)
  const r = group(block.arch, p.x, p.y, p.z, p.angle)
  const guests = [colleagues(block)]
  const current = reader(r, i, guests)
  block.reader = { current, anchor: v(p.x, p.y + 1.57, p.z), view: p.view }
  // A docent at the sign and visitors at the railing face away from the through lane.
  function people(x, side, role, offset, seed = 0) {
    const [, z, y] = lane(i, x),
      dir = Math.atan2(lane(i, x + 0.21)[1] - lane(i, x - 0.21)[1], 0.42)
    let d = side * (role === 'guide' ? 1.66 : 1.923)
    guests.push(
      guest(
        block.arch,
        role,
        237 * i + 146 + seed,
        x - d * Math.sin(dir),
        y + 0.016,
        z + d * Math.cos(dir),
        (side === 1 ? 0 : Math.PI) - dir + offset,
      ),
    )
  }
  const spacing = p.side === 1 ? 1.838 : 1.531
  const gx = p.x + p.side * (spacing * p.c + 0.62 * p.s),
    gz = p.z + p.side * (spacing * p.s - 0.62 * p.c)
  guests.push(guest(block.arch, 'guide', 237 * i + 146, gx, lane(i, gx)[2] + 0.016, gz, p.angle + 0.215))
  if (isLand(i)) {
    const s = i === 0 ? -1 : 1,
      x = [-3.52, -23, 10, -10, 0, 0, 0, 0, -13, 0, 3, -8, 11, -4, -12, 4, 0][i]
    people(x, s, 'adult', 0.14, 1)
    people(x - 0.83, s, 'child', -0.11, 2)
  } else {
    people(-36.7, -1, 'adult', 0.47, 6)
    people(-37.45, -1, 'child', 0.17, 7)
    // Inside the glasshouses, stand along the outer arc, off the through path.
    // Two small groups are well separated so the viewing window remains clear.
    function atWindow(x, z, yaw, number, family = true) {
      const row = (role, k, side) =>
        guests.push(
          guest(
            block.arch,
            role,
            237 * i + 146 + number + k,
            x + side * Math.cos(yaw),
            0.012,
            z - side * Math.sin(yaw),
            yaw + side * 0.3,
          ),
        )
      row('adult', 0, -0.394)
      if (family) row('child', 1, 0.359)
    }
    if (isGallery(i)) {
      for (const [a, side] of [
        [areas[i].items[0].site, -1],
        [areas[i].items.find((e) => e.site.x > 0).site, 1],
      ]) {
        const bearing = (a.face ?? 0) + Math.PI
        atWindow(
          side * 16.75 + 9.125 * Math.sin(bearing),
          9.125 * Math.cos(bearing),
          bearing,
          side < 0 ? 14 : 16,
          side < 0,
        )
      }
    } else {
      const u = i === 19 ? -9.22 : i === 6 ? -6.65 : i === 9 ? 10.6 : 6.4
      atWindow(u, -1.953, Math.PI + 0.09, 14)
      atWindow(u - 9.16, 1.947, -0.13, 16, false)
    }
  }
  block.visitors = (dt, t, local) => {
    if (block.arch.visible) for (const step of guests) step(dt, t, local)
  }
}
function counter(root, a) {
  const seed = a.key.charCodeAt(0)
  const box = group(root)
  const display = kiosk(group(root), a.type, a.names)
  const b = new Build(box)
  const { cap, gold, oak, black, iron } = finishes()
  const sign = group(box, -1.69, 0, 1.65, 0.21),
    easel = new Build(sign)
  for (let side of [-1, 1]) {
    for (let foot of [-1, 1])
      easel.box(oak, side * 0.345, 0.549, foot * 0.126, 0.059, 1.144, 0.059, 0, -foot * 0.207)
  }
  easel.box(black, 0, 0.61, 0.116, 0.651, 0.873, 0.042, 0, -0.207)
  easel.box(gold, 0, 1.097, 0, 0.776, 0.042, 0.08)
  easel.finish()
  panel(
    sign,
    0.625,
    0.821,
    0,
    0.61,
    0.147,
    0,
    -0.207,
    (g, l, W, H) => {
      g.fillStyle = '#163a31'
      g.fillRect(0, 0, W, H)
      g.strokeStyle = '#eacf8a'
      g.lineWidth = 8
      g.strokeRect(39, 44, W - 78, H - 88)
      g.fillStyle = '#f2d297'
      g.font = '79px Marcellus,serif'
      g.textAlign = 'center'
      g.fillText('WILD ISLE', 512, 195, 860)
      g.fillStyle = 'ivory'
      g.font = '116px "Noto Serif SC","Noto Serif JP",serif'
      g.fillText(a.names[l], 512, 391, 841)
      const drink = a.type === 'drinks'
      g.fillStyle = drink ? '#ebb955' : '#bc5336'
      g.beginPath()
      g.moveTo(340, 620)
      g.lineTo(684, 620)
      g.lineTo(644, 998)
      g.lineTo(380, 998)
      g.fill()
      g.fillStyle = '#fff2ca'
      if (drink) {
        g.fillRect(310, 600, 404, 46)
        g.fillRect(357, 776, 310, 88)
        g.lineWidth = 17
        g.strokeStyle = '#fff2ca'
        g.beginPath()
        g.moveTo(555, 606)
        g.lineTo(600, 474)
        g.lineTo(686, 455)
        g.stroke()
      } else {
        for (let n = 0; n < 11; n++) {
          g.beginPath()
          g.arc(362 + (n % 6) * 58, 620 - Math.floor(n / 6) * 54 + 17 * Math.sin(n), 57, 0, 7)
          g.fill()
        }
        for (let n = -1; n <= 1; n++) g.fillRect(487 + n * 82, 650, 38, 343)
      }
      g.font = '95px Marcellus,serif'
      g.fillText(['菜单', 'MENU', 'メニュー'][l] + '  ↗', 512, 1193, 787)
    },
    'menu/' + a.key,
    false,
    392,
  )
  // Terrace tables on the wide lake floor.
  if (a.key === 'W') {
    const disk = new T.CylinderGeometry(1, 1, 1, 40)
    for (let s of [-1, 1]) {
      const x = 2.84 * s,
        z = 2.32
      b.add(disk, cap, matrix(x, 0.894, z, 0.55, 0.067, 0.55))
      b.add(disk, gold, matrix(x, 0.853, z, 0.531, 0.018, 0.531))
      b.pole(black, v(x, 0.02, z), v(x, 0.847, z), 0.052)
      b.add(disk, iron, matrix(x, 0.039, z, 0.272, 0.072, 0.272))
      for (let t of [-1, 1]) {
        const zz = z + 0.821 * t
        b.add(disk, oak, matrix(x, 0.545, zz, 0.214, 0.063, 0.214))
        for (let d of [-1, 1]) b.pole(iron, v(x + d * 0.149, 0, zz), v(x + d * 0.117, 0.52, zz), 0.027)
      }
      b.pole(surface(null, 0xd99526), v(x, 0.933, z), v(x, 1.09, z), 0.055)
      b.pole(gold, v(x, 1.09, z), v(x, 1.18, z - 0.05), 0.005)
    }
  }
  b.finish()
  // The kiosk contains thousands of tiny instances. Test the menu against
  // its outer shell instead of raycasting each item and fitting.
  assignLink(box, 'menu/' + a.key)
  const hit = new T.Mesh(new T.BoxGeometry(3.66, 2.79, 2.18), new T.MeshBasicMaterial({ visible: false }))
  hit.position.y = 1.395
  hit.userData.link = 'menu/' + a.key
  box.add(hit)
  const staff = guest(root, 'staff', seed, 0, 0, -0.05, 0)
  const guests = [guest(root, 'adult', seed * 3, 1.548, 0, 2.07, Math.PI + 0.47)]
  if (a.key === 'W') guests.push(guest(root, 'child', seed * 4, 0.882, 0, 2.039, Math.PI))
  return (dt, t, p) => {
    display(Math.hypot(p.x, p.z))
    staff(dt, t, p)
    for (const q of guests) q(dt, t, p)
  }
}
export function plazas(lake) {
  const shops = concessions.map((a) => ({ a, node: group(lake, a.x, a.y, a.z, a.angle) }))
  const eye = v()
  return {
    shops,
    show(pos, view, over) {
      for (const shop of shops) {
        const { a, node } = shop
        const d = Math.hypot(pos.x - a.x, pos.z - a.z)
        node.visible = !view && !over && d < 84
        if (!node.visible) continue
        if (!shop.step) shop.step = counter(node, a)
        shop.step(
          Math.max(0, Math.min(0.1, time.value - (shop.last ?? 0))),
          time.value,
          node.worldToLocal(eye.copy(pos)),
        )
        shop.last = time.value
      }
    },
  }
}
