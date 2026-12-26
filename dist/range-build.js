import { flyingRoute, landRoute } from './locomotion.js'
import { localHabitat } from './ecology.js'
import * as T from './three.module.min.js'
import {
  TAU,
  PI,
  DEG,
  v,
  shade,
  lite,
  group,
  Build,
  rng,
  surface,
  instances,
  matrix,
  geometry,
  clamp,
  mesh,
  colorMap,
  smooth,
  mix,
} from './space.js'
import { outdoor, landForm } from './landscape.js'
import { Nursery } from './garden.js'
import { animal } from './specimen.js'
import { finishes } from './promenade.js'
import { ranges } from './ranges.js'
import { catalog } from './catalog.js'
const salt = (i) => 7285 + i * 61
function colony(i, items) {
  const r = rng(salt(i)),
    arr = []
  if (i === 8) {
    for (let j = 0; j < (lite ? 9 : 24); j++) {
      const x = r(17.1, 32.5),
        z = r(-21.4, -16.75)
      arr.push(['emperor', x, z, r(-48, 203), r(0.85, 1.04), 'emperor'])
    }
  } else if (i === 11) {
    for (let j = 0; j < (lite ? 9 : 30); j++) {
      let t = r(-0.67, 3.36)
      arr.push([
        'flamingo',
        18 + Math.cos(t) * r(9, 13),
        -12 - Math.sin(t) * r(5.7, 7.8),
        r(-143, 159),
        r(0.75, 1.05),
        'flamingo',
      ])
    }
  } else if (i === 0) {
    for (let j = 0; j < (lite ? 3 : 7); j++) {
      arr.push(['wildebeest', r(13, 28), r(-26, -21), r(-60, 90), r(0.77, 1.04), 'wildebeest'])
    }
  }
  return arr
}
function shelter(b, x, z, y, s, tw = 1) {
  const { iron, oak, black } = finishes()
  const timber = surface('wood_dark', 0x967e62, 2.5, 0.63, 0, 0.45),
    roof = surface('roof_metal', 0x898677, 1.6)
  for (let p of [-1, 1])
    for (let q of [-1, 1]) {
      b.box(timber, x + p * s * 3.7, y + s * 1.875, z + q * 2.8 * s, 0.25 * s, 3.75 * s, 0.25 * s)
      b.box(iron, x + p * s * 3.7, y + s * 0.26, z + q * 2.8 * s, 0.31 * s, s * 0.56, 0.31 * s)
      b.pole(
        timber,
        v(x + p * s * 3.7, y + s * 2.23, z + q * 2.8 * s),
        v(x + p * s * 2.26, y + s * 3.63, z + q * 2.8 * s),
        0.117 * s,
      )
    }
  for (let q of [-1, 1]) {
    b.box(timber, x, y + s * 3.64, z + q * 2.86 * s, 9.47 * s, 0.25 * s, 0.182 * s)
    b.box(roof, x, y + s * 4.22, z + q * 1.89 * s, 9.9 * s, 0.167 * s, 3.98 * s, 0, 0.252 * q)
    for (let j = -4; j <= 4; j++)
      b.box(
        oak,
        x + j * s * 1.13,
        y + 4.086 * s,
        z + q * 1.89 * s,
        0.128 * s,
        0.195 * s,
        4.14 * s,
        0,
        0.252 * q,
      )
  }
  b.box(black, x, y + s * 4.73, z, 9.97 * s, s * 0.14, 0.25 * s)
}
function nest(b, nursery, ground, x, z, y, id) {
  const bark = surface('bark', 0xb29880, 0.44, 0.92, 0, 0.87)
  let p = ground(x, z)
  if (
    ['barnowl', 'roller', 'woodpecker', 'turkeyvulture', 'kingfisher', 'raven', 'goldeneagle'].includes(id)
  ) {
    b.pole(bark, v(x - 0.13, p - 0.133, z), v(x, p + y, z + 0.016), 0.108)
    b.pole(bark, v(x - 0.06, p + y * 0.41, z), v(x - 0.461, p + y * 0.763, z - 0.026), 0.068)
    b.pole(bark, v(x - 0.45, p + y * 0.759, z), v(x - 0.491, p + y * 0.96, z - 0.07), 0.051)
    nursery.rock('branches', x - 0.31, p + 0.398, z - 0.243, 0.937, 0.968, 0.887, 0.52)
    nursery.plant('fern', x - 0.207, p - 0.063, z - 0.19, 1.414, 1.36, 0xacd967)
    return
  }
  if (id === 'owl') {
    nursery.rock('flint', x, p + 0.42, z, 1.64, 1.49, 1.52, 0.64, 0xb6c2c0)
    return
  }
  if (id === 'ghowl') return
  if (id === 'kookaburra') {
    b.pole(bark, v(x + 0.713, p - 0.05, z - 0.51), v(x + 0.673, p + y + 0.347, z - 0.319), 0.095)
    b.pole(bark, v(x + 0.704, p + y + 0.109, z - 0.357), v(x - 0.568, p + y - 0.119, z + 0.022), 0.024)
    b.pole(bark, v(x + 0.26, p + y - 0.036, z - 0.173), v(x - 0.22, p + y - 0.044, z + 0.099), 0.022)
    b.pole(bark, v(x + 0.721, p + y - 0.525, z - 0.37), v(x + 0.416, p + y + 0.061, z - 0.238), 0.047)
    return
  }
  const sloth = id === 'sloth'
  const shift = sloth ? 0.129 : 0
  const branches = [
    [[x - 1.25, p - 0.1, z - 0.19], [x - 1.02, p + y + 0.16, z], 0.113],
    [[x - 1.02, p + y + 0.14, z], [x - 1.49, p + y + 1.27, z - 0.26], 0.096],
    [[x - 1.29, p + y, z - shift], [x + 1, p + y, z + shift], sloth ? 0.044 : 0.049],
    [[x + 0.83, p + y, z], [x + 1.1, p + y + 0.32, z - 0.24], 0.044],
    [[x - 0.61, p + y, z - shift * 0.52], [x - 1.02, p + y - 0.42, z], 0.047],
    [[x - 0.99, p + y + 0.077, z], [x - 1.31, p + y + 0.42, z + 0.46], 0.05],
  ]
  for (let [a, d, w] of branches) b.pole(bark, v(...a), v(...d), w)
  if (!sloth) {
    // Each bird faces across its own fork so both feet touch the bark.
    b.pole(bark, v(x - 0.206, p + y, z - 0.104), v(x + 0.051, p + y, z + 0.148), 0.031)
    b.pole(bark, v(x - 1.25, p + y, z + 0.196), v(x - 0.72, p + y, z - 0.163), 0.048)
  }
  nursery.plant('pachira', x - 1.42, p + y + 0.6, z - 0.55, 0.92, 1.7, 0x92b388)
  nursery.rock('trunk', x - 1.31, p + 0.34, z - 0.15, 0.89, 0.99, 1.19, 1)
}
function habitatDecor(root, i, ground) {
  const nursery = new Nursery(root, i === 8),
    b = new Build(root),
    r = rng(salt(i)),
    mounts = []
  const dark = surface('bark', 0x9f8262, 0.62, 0.81, 0, 0.7)
  if (i === 8) {
    const snow = surface('snow_02.jpg', 0xd9ebff, 2.3)
    const shore = new Nursery(root)
    const salt = rng(5731)
    for (let s of [-1, 1]) {
      for (let j = 0; j < 47; j++) {
        let z = salt(4.61, 12.76),
          x = s * (j < 16 ? salt(6, 14) : j < 31 ? salt(23.9, 30) : salt(14.5, 24.1))
        if (j >= 31 && (z < 10.9 || Math.abs(x - (x < 0 ? -20.56 : 18.12)) < 3.4)) continue
        let size = salt(0.61, 2.51)
        shore.rock(
          j % 3 ? 'coast' : 'stone',
          x,
          Math.max(-0.71, ground(x, z)) + 0.174 * size,
          z,
          size * 1.55,
          size * salt(0.44, 0.98),
          size * 1.48,
          salt(0, TAU),
          0xc4c2b9,
          0,
          salt(-0.14, 0.19),
          0,
          true,
        )
      }
      for (let j = 0; j < 64; j++) {
        let x = s * salt(11, 26),
          z = salt(4.17, 10.34)
        if (z > 5.77 && z < 9.51 && Math.abs(x) > 16 && Math.abs(x) < 23.31) continue
        let scale = salt(0.16, 1.07)
        shore.rock(
          'grass',
          x,
          ground(x, z) + scale * 0.245,
          z,
          scale,
          scale * 0.66,
          scale,
          salt(0, TAU),
          0xd9c896,
          0,
          0,
          j % 3,
          false,
        )
      }
    }
    const shingle = surface('pebbles', 0xccbba6, 0.36, 0.71, 0, 0.7)
    let geo = new T.IcosahedronGeometry(0.5, 1)
    for (let j = 0; j < 1433; j++) {
      const x = (j % 2 ? -20.56 : 18.12) + salt(-3.54, 3.56),
        z = salt(4.22, 10.18)
      const h = ground(x, z)
      if (h < -0.69) continue
      let a = 0.012 + salt() ** 4 * 0.216
      if (z > 5.93 && z < 8.44 && Math.abs(x - (j % 2 ? -20.56 : 18.12)) < 1.4) a *= 0.268
      const tint = new T.Color()
        .setRGB(salt(0.5, 1.2), salt(0.52, 0.9), salt(0.42, 0.87))
        .multiplyScalar(h < -0.411 ? 0.65 : 1.03)
      b.add(geo, shingle, matrix(x, h, z, a * 1.37, a * 0.66, a, salt(0, TAU), salt(-0.2, 0.2)), tint)
    }
    nursery.extra = shore.finish()
    for (let j = 0; j < 41; j++) {
      let x = r(-35, 35),
        z = -r(18.5, 34),
        w = r(1.7, 6),
        d = w * r(0.65, 1.74),
        h = w * r(0.72, 1.55)
      let y = ground(x, z)
      nursery.rock('stone', x, y + 0.25 * h, z, w, h, d, r(0, TAU), new T.Color(0.64, 0.82, 1.19))
    }
    for (let j = 0; j < 17; j++) {
      let x = r(-28, 28),
        z = -r(13.8, 18)
      if (ground(x, z) > -0.81) continue
      let s = r(0.49, 1.66)
      nursery.rock('flint', x, -0.614, z, 1.76 * s, 0.59 * s, 0.94 * s, r(0, 6.2), 0xeefcff)
    }
  } else {
    for (let j = 0; j < (i === 3 ? 34 : 17); j++) {
      let z = -r(16.5, 27),
        x = r(-33, 33),
        y = ground(x, z)
      nursery.rock(
        'moss',
        x,
        y + 0.18,
        z,
        r(1, 3.5),
        r(0.72, 2.2),
        r(0.63, 2.62),
        r(0, TAU),
        0xb6b5a0,
        0,
        0,
        j % 3,
      )
    }
    for (const [x, z, a] of [
      [-13.5, -18.78, 0.72],
      [5, -22, 0.12],
      [19.44, -14, 0.61],
      [-19, -7, 0.5],
    ]) {
      if (i === 0 || i === 8 || i === 1 || i >= 12) continue
      let y = ground(x, z)
      nursery.rock('trunk', x, y + 0.39, z, 3.61, 1.31, 1.36, a, 0xeaedde)
      nursery.rock('branches', x + 1, y + 0.21, z + 0.47, 2.57, 0.87, 2.19, -a)
    }
  }
  if (i === 1) {
    shelter(b, -20, -26, ground(-20, -26), 1.6)
    nursery.rock('trunk', -16.85, 0, -7.25, 3.7, 1.36, 1.5, 0.53)
    nursery.rock('trunk', 7.28, 0.11, -10.5, 1.84, 1.54, 3.54, -0.53)
  }
  if (i === 0 || i === 11) shelter(b, i === 0 ? 27 : -22, -29, ground(20, -29), 1.08)
  if (i === 2 || i === 3 || i === 10) {
    const foliage = i === 3
    for (let j = 0; j < (lite ? 17 : 42); j++) {
      let x = r(-33, 33),
        z = -r(13, 28),
        y = ground(x, z)
      if (y < -0.5) continue
      const a = r(0.81, 1.4)
      if (j < 9 && foliage) nursery.plant('oak2', x, y, z, a, r(0, TAU), 0xa2c0a4, a * r(1.22, 1.66))
      if (j % 4 === 0 && !foliage)
        nursery.plant(i === 10 ? 'cedar' : 'oak', x, y, z, a * 0.75, r(0, TAU), 0xe6e7ba)
      else nursery.plant(foliage ? 'pachira' : 'shrub', x, y, z, a * 1.43, r(0, TAU), 0xc5c99c, a * 1.62)
    }
    for (let j = 0; j < (lite ? 38 : 118); j++) {
      let x = r(-34, 34),
        z = -(j < 47 ? r(3.78, 5.55) : r(10.1, 16.7)),
        y = ground(x, z)
      if (i === 10 && x > 13 && x < 17.72 && z > -10) continue
      nursery.plant('fern', x, y - 0.02, z, r(0.57, 1.56), r(0, TAU), 0xa5bf8c)
    }
    for (let x of [-30, -15.5, 0.5, 16, 29.5]) {
      let z = -r(10.12, 13.73),
        y = ground(x, z)
      let tree = i === 10 ? 'cedar' : 'oak2'
      nursery.plant(tree, x, y - 0.06, z, 0.97, r(0, TAU), 0xc1bdab, 1.17)
      if (foliage)
        for (let q = 0; q < 5; q++) {
          const h = r(3, 6.21),
            p = v(x + r(-1.7, 1.7), y + r(5.65, 7.4), z + r(-1.6, 1.6))
          const mid = p.clone().add(v(0.09, -h * 0.59, 0.11)),
            end = p.clone().add(v(-0.17, -h, -0.06))
          const vine = surface('bark', 0x594a2f, 0.23)
          b.pole(vine, p, mid, 0.017)
          b.pole(vine, mid, end, 0.012)
          nursery.plant('pachira', end.x, end.y, end.z, 0.29, r(0, TAU), 0x86b377)
        }
    }
  }
  if (i === 3 || i === 10) {
    const x = i === 3 ? -25 : 23,
      z = -11.6,
      y = ground(x, z)
    for (const s of [-1, 1])
      for (const t of [-1, 1]) {
        b.pole(dark, v(x + s * 1.16, y - 0.27, z + t * 0.91), v(x + s * 1.16, y + 2.3, z + t * 0.91), 0.166)
      }
    for (let j = -3; j <= 3; j++)
      b.pole(dark, v(x - 1.91, y + 2, z + j * 0.292), v(x + 1.91, y + 2, z + j * 0.292), 0.143)
    let rope = surface('bark', 0xdcc096, 0.24)
    for (let j = 0; j < 2; j++) {
      let a = v(x - 1.1, y + 2.21, z - 0.31 + j * 0.47),
        e = v(x - 5.18, y + 0.34, z - 2.6 + j * 0.47)
      let p = a
      for (let k = 1; k <= 14; k++) {
        let q = a.clone().lerp(e, k / 14)
        q.y -= Math.sin((PI * k) / 14) * 0.52
        b.pole(rope, p, q, 0.037)
        p = q
        if (!j) b.pole(dark, p, p.clone().add(v(0, 0, 0.5)), 0.079)
      }
    }
  }
  for (let { opt, id, x, z } of ranges[i]) {
    if (!opt.perch) continue
    if (id === 'ghowl') {
      let y = ground(x, z)
      b.pole(dark, v(x, y - 0.05, z), v(x, y + 1.56, z), 0.166)
      b.pole(dark, v(x, y + 1.26, z), v(x + 0.76, y + 1.67, z - 0.15), 0.077)
    } else nest(b, nursery, ground, x, z, opt.perch, id)
  }
  b.finish()
  return Promise.all([nursery.finish(), nursery.extra])
}
export function populateLand(block, i) {
  const { root, locate, onFrame } = block
  const land = outdoor(root, i, true)
  const { ground } = land
  let jobs = [land.ready, habitatDecor(root, i, ground)]
  if (i >= 12) jobs.push(localHabitat(root, i, ground))
  if (i === 3)
    jobs.push(
      import('./cascade.js').then(({ waterfall }) => waterfall(root)),
      import('./canopy.js').then(({ canopy }) => canopy(root, ground, lite)),
    )
  const r = rng(i * 99037 + 129)
  function place(id, x, z, deg, mult = 1, model = id, opt = {}, primary = false) {
    const size = catalog[id].size * mult
    const bury = {
      seal: 0.032,
      walrus: 0.022,
      emperor: -0.002,
      littlepeng: -0.009,
      afpeng: -0.003,
      ghowl: 0.068,
      owl: 0.121,
    }
    const y = ground(x, z) - 0.009 + (opt.perch || 0) - (opt.perchAt || 0) - (bury[model] || 0)
    const pivot = group(root, x, y, z, deg * DEG)
    pivot.userData.link = id
    const phase = r()
    const flight = opt.flight && flyingRoute(pivot, x, opt, id, phase)
    const walk = opt.walk && landRoute(pivot, x, z, opt, model, phase, ground)
    if (model === 'meerkat') {
      // A few millimetres of height error can bury the claws. Sample the
      // triangulated slope, including the coarser mobile relief.
      const q = Math.sin(deg * DEG),
        c = Math.cos(deg * DEG)
      const floorAt = (u, w) => land.surfaceHeight(x + c * u + q * w, z + c * w - q * u)
      const grade = [
        (floorAt(0.075, 0) - floorAt(-0.075, 0)) / 0.15,
        (floorAt(0, 0.1) - floorAt(0, -0.1)) / 0.2,
      ]
      pivot.position.y = floorAt(0, 0) - 0.0007
      opt = { ...opt, grade, low: !primary && mult < 0.95, tailSide: primary || mult > 0.9 ? -1 : 1 }
    }
    const job = animal(pivot, model, size, { phase, ...opt, track: walk }).then((actor) => {
      const { h, d, w } = actor
      if (block.disposed) return
      if (id === 'otter') {
        // Rest just above the waterline within the forest pool.
        pivot.position.y = -0.61 - 0.327 * mult
        actor.body.rotation.x = -0.488
        actor.body.position.z = 0.144
      }
      // Frame the swept span rather than the folded or neutral pose.
      let height =
        h *
        ({
          owl: 0.526,
          ghowl: 0.531,
          moose: 0.525,
          eagle: 0.72,
          polar: 0.398,
          walrus: 0.384,
          wolf: 0.521,
          leopard: 0.41,
          bobcat: 0.345,
        }[model] ?? 0.487)
      if (model === 'shelduck') height -= 0.094
      let target = locate(
        id,
        pivot,
        primary,
        v(0, id === 'otter' ? height + 0.063 : height, 0),
        v(w, h, d),
        opt,
      )
      if (id === 'meerkat') {
        target.src.y = h * 0.504
      }
      if (id === 'emu') {
        target.src.x = 0.071
        target.size.x = 1.632
        target.size.y = 1.892
      }
      if (id === 'quail') target.size.y = 0.188
      if (id === 'raccoon') target.size.y = 0.618
      if (id === 'toucan') {
        target.size.x = 0.728
        target.src.y = 0.132
      }
      if (id === 'redpanda') target.src.z = 0.063 * mult
      if (id === 'fox') {
        target.src.set(-0.067, 0.231, 0.09)
        target.size.set(0.532, 0.56, 1.18)
      }
      // Tracks drive label positions and culling even while the rig is off screen.
      // Accumulate mixer time, then sample the pose once on the first visible frame.
      let elapsed = 0,
        pendingAt = null
      function pose() {
        actor.play(elapsed, pendingAt)
        elapsed = 0
        pendingAt = null
      }
      const move = (dt, t) => {
        if (flight) flight(t)
        if (walk) walk.advance(t)
        elapsed += dt
        pendingAt = t
        if (pivot.visible) pose()
      }
      // Visibility can change after move() during the current camera pass.
      const update = pivot.updateMatrixWorld
      pivot.updateMatrixWorld = function (force) {
        if (!this.visible) return
        if (pendingAt !== null) pose()
        update.call(this, force)
      }
      move(0, 0)
      onFrame(move)
    })
    jobs.push(job)
  }
  for (const { id, x, z, yaw, opt, herd } of ranges[i]) {
    place(id, x, z, yaw, 1, id, opt, true)
    for (let [a, b, deg, s, model, args] of herd)
      place(id, a, b, deg, s, model || id, { ...(model && model !== id ? {} : opt), ...args })
  }
  for (let part of colony(i)) place(...part)
  return Promise.all(jobs)
}
