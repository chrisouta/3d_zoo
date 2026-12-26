import { caseMotion } from './minimotion.js'
import { inflorescence } from './flower.js'
import { cuticle } from './leaf.js'
import { enclosure, epidermis } from './understory.js'
import { leafcutter, trail } from './atta.js'
import * as T from './three.module.min.js'
import {
  PI,
  DEG,
  TAU,
  v,
  rng,
  clamp,
  smooth,
  group,
  texture,
  mesh,
  shade,
  matrix,
  geometry,
  Build,
  instances,
  fb,
  colorMap,
  lite,
  surface,
  time,
} from './space.js'
import { Nursery } from './garden.js'
import { animal, dimensions } from './specimen.js'
import { catalog } from './catalog.js'
import { tools } from './form.js'
import { morpho } from './insects.js'
import { python, gecko } from './reptiles.js'

function blade(w, d, bend = 0.03, seat = false) {
  let p = [],
    ix = [],
    u = []
  for (let i = 0; i <= 36; i++)
    for (let j = 0; j <= 16; j++) {
      let x = i / 36 - 0.5,
        z = j / 8 - 1
      const width =
        Math.pow(Math.max(0.000001, Math.cos(x * PI)), 0.66) * (0.98 + 0.023 * Math.sin(i * 1.69 + j * 0.17))
      let y = d * (bend * (z * z - 1.86 * x * x) + Math.abs(z) * 0.006 + Math.sin(x * 79 + z * 4.6) * 0.0032)
      // Preserve the cambered edges with a contact patch below the feet.
      if (seat) y *= smooth(seat, 0.966, Math.max(Math.abs(x * 2), Math.abs(z)))
      p.push(x * w, y, width * d * z * 0.5)
      u.push(x + 0.5, (z + 1) * 0.5)
      if (i && j) {
        let k = i * 17 + j
        ix.push(k - 18, k - 17, k - 1, k - 17, k, k - 1)
      }
    }
  return geometry({ p, ix, u })
}
const petals = new T.SphereGeometry(1, 10, 7),
  dust = new T.DodecahedronGeometry(1, 0)
function blossom(b, x, y, z, size, round, r) {
  const petal = surface(null, round ? 0xf2bd38 : 0xf0c197, 1, 0.67)
  const cone = surface(null, 0xe39b27, 0.3, 0.63)
  for (let j = 0; j < 2; j++)
    for (let k = 0; k < 18; k++) {
      const angle = (k * TAU) / 18 + j * 0.162,
        d = size * (0.518 - j * 0.116)
      b.add(
        petals,
        petal,
        matrix(
          x + Math.sin(angle) * d,
          y + j * size * 0.083,
          z + Math.cos(angle) * d,
          size * 0.157,
          size * 0.047,
          size * 0.454,
          angle,
          r(-0.21, 0.28),
        ),
        new T.Color(1, r(0.76, 1), r(0.63, 1)),
      )
    }
  b.add(petals, cone, matrix(x, y + 0.16 * size, z, 0.475 * size, 0.25 * size, 0.475 * size))
  for (let j = 0; j < 165; j++) {
    let a = j * 2.39996,
      d = Math.sqrt(j / 164) * 0.44 * size
    b.add(
      dust,
      cone,
      matrix(
        x + Math.sin(a) * d,
        y + size * (0.436 - 0.87 * (d / size) ** 2),
        z + Math.cos(a) * d,
        size * 0.043,
        size * 0.08,
        size * 0.043,
        a,
      ),
      new T.Color(1, r(0.58, 1.08), r(0.37, 0.74)),
    )
  }
}
function foliage(root, b, x, y, z, scale, r, species) {
  let n = new Nursery(root)
  for (let j = 0; j < (lite ? 11 : 23); j++) {
    let x0 = x + r(-0.45, 0.45) * scale,
      z0 = z + r(-0.36, 0.26) * scale
    if (Math.abs(x0 - x) < 0.27 * scale && z0 > -0.19 * scale) continue
    if (species === 'cobra' || (species === 'tortoise' && Math.abs(x) < 0.24 * scale)) continue
    if (['gecko', 'komodo', 'agama', 'scorpion'].includes(species) && Math.abs(x0) < 0.378 * scale) continue
    let h = r(0.084, 0.28) * scale
    n.plant('fern', x0, y, z0, h * 2.1, r(0, TAU), r() < 0.52 ? 0xcbd098 : 0xb2cea4, h * 2.37)
  }
  return n
}
function dwelling(root, unit, r) {
  let { w, h, d, id, habitat } = unit
  let y = h * 0.12,
    s = Math.min(w, d * 1.2)
  const dry = habitat === 'scrub' || habitat === 'sand',
    base = surface(dry ? 'sand_02.jpg' : 'moss_wood.jpg', dry ? 0xc9b38d : 0x897357, s * 0.84, 1, 0, 0)
  const b = new Build(root),
    ground = group(root),
    g = new Build(ground)
  b.box(base, 0, y * 0.49, 0, w, 0.98 * y, d)
  const side = surface(dry ? 'sandstone' : 'bark', dry ? 0xa58b75 : 0x755944, w * 0.56, 0.98, 0, 0.71)
  b.box(side, 0, 0.5 * h, -d * 0.492, w, h, 0.014 * d)
  const nursery = foliage(root, b, 0, y, 0, s, r, id)
  for (let j = 0; j < (lite ? 4 : 8); j++) {
    const x = r(-0.43, 0.43) * w,
      z = -d * r(0.15, 0.34),
      a = r(0.093, 0.36) * s
    if (
      (dry ||
        id === 'grasslizard' ||
        id === 'easternbox' ||
        id === 'iguana' ||
        id === 'spider' ||
        id === 'joro') &&
      Math.abs(x) < 0.299 * w
    )
      continue
    nursery.rock(
      dry ? 'stone' : 'moss',
      x,
      y + a * 0.22,
      z,
      a * 1.42,
      a * r(0.61, 1.32),
      a,
      r(0, TAU),
      dry ? 0xb7b6ad : 0xcbc8b2,
      0.05,
      0.13,
      j % 2,
      true,
    )
  }
  const pebble = surface('pebbles', 0xa6967a, 1)
  for (let j = 0; j < (lite ? 104 : 375); j++) {
    let x = w * r(-0.487, 0.487),
      z = d * r(-0.48, 0.49),
      a = s * r(0.0013, 0.015)
    if (Math.abs(x) < s * 0.3 && Math.abs(z) < s * 0.19) a *= 0.26
    if (id === 'cobra' && Math.abs(x) < 0.796 && Math.abs(z) < 0.79) a *= 0.112
    g.add(
      dust,
      pebble,
      matrix(x, y, z, a * 1.19, a * 0.94, a, r(0, TAU)),
      new T.Color(r(0.49, 1.03), r(0.5, 0.95), r(0.4, 0.87)),
    )
  }
  if (!dry) {
    const main = surface('bark', 0x8c775f, s * 0.27, 0.81, 0, 0.84)
    for (let side of [-1, 1]) {
      b.pole(main, v(side * w * 0.324, y, -d * 0.21), v(side * w * 0.388, h * 0.78, -d * 0.329), 0.042 * s)
      b.pole(
        main,
        v(side * w * 0.361, h * 0.5, -d * 0.27),
        v(side * w * 0.231, h * 0.83, -d * 0.29),
        0.016 * s,
      )
    }
    // Overlapping, curved leaves cast shadows in the model and break up the back wall.
    let geo = blade(1, 0.49, 0.13)
    let tone = new T.MeshStandardMaterial({ map: cuticle(1), roughness: 0.58, side: T.DoubleSide })
    for (let j = 0; j < 31; j++) {
      const side = j % 2 ? -1 : 1,
        sz = r(0.104, 0.31) * s
      let x = r(0.164, 0.426) * side * w,
        z = -r(0.171, 0.358) * d
      b.add(
        geo,
        tone,
        matrix(x, r(0.172, 0.86) * h, z, sz, sz, sz, r(-2.1, 2.12), r(0, 1.3), r(-1.16, 1.16)),
        new T.Color(r(0.26, 0.67), r(0.48, 0.85), r(0.48, 0.98)),
      )
    }
  }
  const animalSize = catalog[id].size
  let groundY = y
  if (habitat === 'leaf' || habitat === 'flower') {
    const tiny = animalSize < 0.014
    let w0 = clamp(animalSize * (tiny ? 7 : 2.8), 0.061, 0.33),
      d0 = w0 * (id === 'dragonfly' ? 0.42 : id === 'poison' ? 0.796 : 0.653)
    groundY = h * 0.45
    let stem = surface(null, 0x54703d, 0.7, 0.72)
    b.pole(stem, v(-w * 0.29, y, -d * 0.21), v(-w0 * 0.46, groundY - w0 * 0.016, 0), s * 0.0041)
    b.pole(
      stem,
      v(-w0 * 0.46, groundY - w0 * 0.016, 0),
      v(0.055 * w0, groundY - w0 * 0.019, 0),
      Math.min(s * 0.0023, w0 * 0.0052),
    )
    let map = cuticle(0)
    const pigments = {
      ant: 0x99bf79,
      poison: 0x78c1a2,
      dragonfly: 0x9aa872,
      ladybug: 0x60b56b,
      golden: 0x80a475,
      jumping: 0x83b283,
      fringe: 0x77b994,
      tigerfrog: 0x6dc596,
      mantis: 0x739477,
    }
    let leaf = epidermis(
      new T.MeshStandardMaterial({
        map,
        color: pigments[id] || 0xa1cc72,
        roughness: 0.54,
        side: T.DoubleSide,
        bumpMap: map,
        bumpScale: w0 * 0.004,
      }),
      r(0.001, 0.88),
    )
    mesh(root, blade(w0, d0, 0.03, id === 'ant' ? 0.84 : 0.52), leaf, 0, groundY, 0)
    for (let j = 0; j < 6; j++) {
      const a = PI * (j * 0.69),
        t = w * 0.226
      let dx = Math.cos(a) * t,
        dz = Math.sin(a) * d * 0.29
      let y0 = groundY + r(-0.11, 0.041) * h
      b.pole(stem, v(-w * 0.29, y, -d * 0.21), v(dx, y0, dz), s * 0.005)
      let l = mesh(root, blade(s * 0.28, s * 0.13, 0.1), leaf, dx, y0, dz)
      l.rotation.set(r(-0.31, 0.1), a + 0.3, r(-0.33, 0.33))
    }
    const rain = new T.MeshPhysicalMaterial({
      color: 0xc8e5ce,
      roughness: 0.12,
      metalness: 0.34,
      transparent: true,
      opacity: 0.52,
      depthWrite: false,
    })
    for (let j = 0; j < 24; j++) {
      let x = r(-0.36, 0.39) * w0,
        z = (j % 2 ? 1 : -1) * d0 * r(0.185, 0.344),
        a = r(0.0014, 0.0134) * w0
      let y1 =
        groundY + d0 * (0.03 * (((z * 2) / d0) ** 2 - 1.86 * (x / w0) ** 2) + 0.006 * Math.abs((z * 2) / d0))
      g.add(petals, rain, matrix(x, y1 + a * 0.186, z, a, a * 0.762, a))
    }
    if (habitat === 'flower') {
      const radius = animalSize * (id === 'bee' ? 1.53 : id === 'giantwasp' ? 1.24 : 0.72)
      inflorescence(g, 0, groundY + 0.003, 0, radius, id === 'bee', r)
      groundY += 0.003 + radius * 0.403
    }
    groundY -= w0 * 0.00017
  } else if (habitat === 'branch') {
    groundY = h * 0.25
    nursery.rock('trunk', -0.11 * w, 0.16 * h, -0.11 * d, w * 0.655, h * 0.2, d * 0.44, 0.18)
  } else if (habitat === 'timber') {
    let length = Math.max(animalSize * 1.81, w * 0.64),
      thick = Math.min(h * 0.182, animalSize * 0.44)
    groundY = h * 0.397
    const mat = surface('bark_brown_02.jpg', 0xe7caaa, animalSize * 1.3, 0.88, 0, 0)
    b.box(
      mat,
      0,
      groundY - thick * 0.5,
      0,
      length,
      thick,
      Math.min(d * 0.81, Math.max(animalSize * 1.24, w * 0.169)),
    )
    b.pole(mat, v(-length * 0.31, y, -0.044), v(-length * 0.436, groundY + 0.133, -0.1), thick * 0.52)
    b.pole(mat, v(length * 0.34, y, -0.044), v(length * 0.388, groundY - 0.054, -0.023), thick * 0.65)
  }
  if (habitat === 'stream') {
    const bed = surface('pebbles', 0xb19872, 0.251, 0.801, 0, 0.811)
    const stone = surface('sandstone', 0xcdb599, 0.291, 0.536, 0, 0.551)
    b.box(bed, 0, y + 0.019, 0, w - 0.01, 0.057, d - 0.015)
    const path = new T.MeshPhysicalMaterial({
      color: 0x2c5a4f,
      roughness: 0.139,
      metalness: 0.227,
      transparent: true,
      opacity: 0.382,
      depthWrite: false,
      envMapIntensity: 0.992,
    })
    b.box(path, 0, y + 0.074, -d * 0.16, w - 0.017, 0.044, d * 0.66)
    b.box(stone, 0, y + 0.072, 0, w * 0.451, 0.056, d * 0.412)
    groundY = y + 0.0996
    for (let n = 0; n < 131; n++) {
      const a = r(0, TAU),
        t = r(0.194, 0.393),
        p = w * Math.cos(a) * t,
        q = d * Math.sin(a) * t
      const l = r(0.0052, 0.041)
      b.add(dust, bed, matrix(p, y + 0.087, q, l * 1.411, l * 0.783, l, a))
    }
  }
  if (id === 'spider') {
    nursery.rock('trunk', -0.38 * w, y + 0.086 * h, -0.251 * d, 0.36 * w, 0.34 * h, 0.29 * d, -0.46)
  }
  if (habitat === 'tree') {
    groundY = h * 0.518
    const F = tools(109256)
    const wood = surface('bark_brown_02.jpg', 0xd3af94, 0.231, 0.86, 0, 0)
    const perch = group(root, 0, groundY, 0)
    F.tube(
      perch,
      wood,
      [
        [-w * 0.49, -0.068, -0.129],
        [-w * 0.23, 0.037, -0.049],
        [-0.157, 0.001, 0],
        [0, 0, 0],
        [0.156, 0, 0],
        [w * 0.31, 0.088, -0.164],
        [w * 0.48, 0.239, -0.176],
      ],
      (u) => 0.024 + 0.01 * Math.abs(u - 0.5),
      120,
      28,
    )
    nursery.plant('pachira', -0.39 * w, 0.071, -0.266 * d, 0.897, -0.15, 0x9ebc74, h * 0.483, 0.79)
    nursery.rock(
      'trunk',
      0.211 * w,
      h * 0.36,
      -0.31 * d,
      0.11 * w,
      h * 0.85,
      0.135 * d,
      -0.2,
      0xb28e69,
      0.33,
      0.4,
      0,
      false,
    )
  }
  if (habitat === 'nectar') {
    groundY = h * 0.496
    const stem = surface(null, 0x61723a)
    for (let j = 0; j < 14; j++) {
      let x = j ? r(-0.382, 0.412) * w : 0,
        z = j ? r(-0.364, 0.364) * d : 0,
        H = j ? r(0.074, 0.62) * h : groundY
      if (j && Math.hypot(x, z) < 0.178) continue
      const size = j ? r(0.029, 0.053) : 0.049
      b.pole(stem, v(x - 0.066, y - 0.007, z - 0.115), v(x, H - size * 0.41, z), 0.0037)
      if (!j) inflorescence(b, x, H - 0.404 * size, z, size, false, r)
      else blossom(b, x, H - 0.462 * size, z, size, false, r)
      const leaf = new T.MeshStandardMaterial({
        map: cuticle(2),
        color: 0xa5be74,
        roughness: 0.46,
        side: T.DoubleSide,
        bumpMap: cuticle(2),
        bumpScale: 0.00079,
      })
      for (let k = 0; k < 3; k++) {
        let L = r(0.107, 0.213),
          a = k * 2.39 + 1.23
        let l = mesh(
          root,
          blade(L, L * 0.45, 0.083),
          leaf,
          x + L * 0.32 * Math.cos(a),
          H - 0.086 - k * 0.036,
          z - L * 0.32 * Math.sin(a),
        )
        l.rotation.set(r(-0.179, 0.171), a, 0.231)
      }
    }
  }
  if (id === 'agama' || id === 'gecko') {
    // Warm exposed basking ledge. A shallow flat top stands above the scree.
    const stone = surface('sandstone', 0xc8b49a, 0.34, 0.9, 0, 0.37)
    groundY = y + (id === 'agama' ? 0.191 : 0.102)
    b.ball(stone, -0.011, groundY - 0.151, 0.011, 0.483, 0.151, 0.338)
    nursery.rock('flint', -0.334, y + 0.037, 0.136, 0.29, 0.21, 0.22, 0.4, 0xd1bea5)
    groundY -= id === 'gecko' ? 0.00053 : 0.0021
  }
  if (dry || habitat === 'forest') {
    if (habitat !== 'soil' && (!dry || w > 3))
      nursery.rock('trunk', -0.394 * w, y + 0.048 * h, -0.18 * d, 0.41 * w, 0.28 * h, 0.21 * d, -0.53)
    if (w > 2) {
      const v0 = habitat === 'forest' ? 'pachira' : 'shrub'
      for (let j = 0; j < 6; j++)
        nursery.plant(
          v0,
          (j % 2 ? 1 : -1) * w * r(0.388, 0.445),
          y,
          r(-0.37, 0.36) * d,
          h * r(0.18, 0.52),
          r(0, TAU),
          0xbfc780,
        )
    }
  }
  b.finish()
  g.finish(false, true)
  return { groundY, ready: nursery.finish() }
}
export async function specimenCase(block, unit, k) {
  const { id, x, z, w, h, d, floor, yaw, side, opt } = unit
  const r = rng(2948140 + k * 37)
  const base = group(block.root, x, floor, z, unit.face ?? (side === 1 ? PI : 0))
  const map = group(base)
  base.userData.link = id
  base.userData.case = true
  const surround = enclosure(base, unit, k)
  const { groundY, ready } = dwelling(map, unit, r)
  if (opt.anatomy != null) {
    const i = opt.anatomy
    const F = tools(894548 + i * 861),
      anchor = group(map, 0, groundY, 0)
    anchor.scale.setScalar(0.001)
    const actor = [null, morpho, gecko, python][i](anchor, F)
    const target = v(...actor.center).multiplyScalar(0.001)
    target.y += groundY
    const span = 0.001 * actor.span
    block.locate(id, base, true, target, v(span, span * 0.64, span * 0.69), {
      micro: true,
      pitch: actor.pitch,
      angle: actor.angle,
      side,
      span,
    })
    const tuned = new Set()
    anchor.traverse((m) => {
      if (m.isMesh) {
        m.castShadow = true
        m.receiveShadow = true
        if (tuned.has(m.material)) return
        tuned.add(m.material)
        if (m.material?.color && i !== 1) m.material.color.multiplyScalar(i === 2 ? 0.82 : 0.84)
        if (m.material?.bumpMap) m.material.bumpScale *= 0.012
      }
    })
    if (i === 2) shade(map, [[-0.018, groundY + 0.001, 0, 0.233, 0.095]], 0.62)
    await Promise.all([ready, surround])
    block.onFrame((dt, t) => {
      actor.move(t)
    })
    return
  }
  const pose = group(
    base,
    0,
    groundY + (id === 'jumping' ? 0.000053 : id === 'ant' ? 0.000012 : 0),
    0,
    yaw * DEG,
  )
  const [a] = await Promise.all([
    id === 'ant'
      ? leafcutter(pose)
      : animal(pose, id, catalog[id].size, {
          noBase: true,
          motion: 'rest',
          ...opt,
        }),
    ready,
    surround,
  ])
  const { w: aw, d: ad, h: ah } = a
  let target = v(0, ah * 0.49, 0),
    size = v(aw, ah, ad)
  if (unit.habitat === 'branch') {
    size.multiplyScalar(0.586)
    target.y = ah * 0.705
  }
  // The wings in a spread specimen can extend a long way past its feet.
  // Align to the plane through the tarsi instead of the bounding box floor.
  const feet = {
    giantwasp: [0.44, -0.052, -0.092],
    mantis: [0.089, 0, -0.052],
    stick: [-0.042, 0.039, -0.027],
    saw: [0.019, 0.058, -0.064],
    locust: [0.052, 0.053, -0.021],
    centipede: [0, -0.008, -0.018],
    beetle: [0.002, 0.035, -0.024],
    japanesetree: [-0.023, 0.021, 0],
    easternbox: [-0.008, -0.035, -0.013],
  }[id]
  if (feet) {
    a.body.rotation.set(feet[0], 0, feet[1])
    a.body.position.y += feet[2] * ah
  }
  if (id === 'giantwasp') {
    a.body.position.z = -0.0085
    target.y = 0.382 * ah
  }
  if (id === 'jumping') {
    target.y = 0.000937
    target.z = 0.00059
  }
  if (id === 'ant') {
    block.onFrame(trail(base, groundY))
    target.y = 0.00149
    target.z = 0.00076
    size.set(0.008, 0.0036, 0.00945)
  }
  if (id === 'poison') target.z = 0.0015
  if (id === 'fringe') {
    target.y = 0.016
    target.x = 0.0014
  }
  if (id === 'joro') {
    target.set(0, 0.113, 0.002)
    size.set(0.047, 0.065, 0.044)
  }
  if (id === 'redeye') target.y = 0.0147
  if (id === 'flying') {
    target.z = 0.012
  }
  if (id === 'roach') {
    target.z = 0.012
    size.z *= 1.065
  }
  if (id === 'cobra') {
    target.set(-0.27, ah * 0.407, 0.302)
    size.set(0.848, ah, 0.799)
  }
  if (id === 'scorpion') target.y = 0.31 * ah
  const room = {
    chameleon: 1.097,
    mantis: 1.144,
    poison: 1.116,
    japanesetree: 1.081,
    spider: 1.102,
    chafer: 1.172,
    tryp: 1.136,
    redeye: 1.149,
    easternbox: 1.133,
    dragonfly: 1.06,
    giantwasp: 1.17,
    garden: 1.099,
  }
  if (room[id]) size.multiplyScalar(room[id])
  const play = caseMotion(a, id)
  shade(pose, [[0, Math.min(0.002, ah * 0.014), 0, aw * 1.3, ad * 1.18]], 0.65)
  block.locate(id, pose, true, target, size, { micro: true, pitch: unit.elev, angle: 0, side })
  // Culling is decided after the simulation step. Keep all residents of
  // the active gallery on its clock so switching cases cannot show a stale pose.
  block.onFrame(play)
}
