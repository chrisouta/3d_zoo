import * as T from './three.module.min.js'
import { Forms, at, color, dice, mix, clamp, TAU } from './landforms.js'

const { sin, cos, abs, min, max } = Math
const pick = (r, items) => items[Math.floor(r(0, items.length))]

function bunch(scene, f, cast = true) {
  const m = new T.Mesh(
    f.geometry(),
    new T.MeshStandardMaterial({ roughness: 0.976, vertexColors: true, side: T.DoubleSide }),
  )
  m.castShadow = cast
  m.receiveShadow = true
  scene.add(m)
}

function roots(scene, p, field, r) {
  const f = new Forms()
  const tint = () => color(pick(r, [0x744426, 0x563325, 0x83532d, 0x66371d, 0x996c3c]), r(0.65, 1.3))
  // A single irregular taproot branches into higher-order filaments.
  function tendon(origin, length, width, direction, order = 2, flat = false) {
    const count = order === 2 ? 18 : order ? 10 : 6
    const c = tint(),
      points = [origin.clone()],
      radii = [width],
      colors = [c]
    let q = origin.clone()
    let d = direction.clone().normalize()
    for (let i = 1; i <= count; i++) {
      const t = i / count
      d.add(at(r(-0.38, 0.38), r(-0.36, 0.163), flat ? 0 : r(-0.29, 0.29))).normalize()
      q = q.clone().addScaledVector(d, length / count)
      if (flat) q.z = 1.089 + 0.001 * cos(13 * t)
      if (q.y < 0.021 || q.z > 1.093) break
      points.push(q)
      radii.push(width * (1 - 0.977 * t) * r(0.89, 1.11))
      colors.push(c.clone().multiplyScalar(r(0.7, 1.264)))
      if (order && i > 1 && i < count - 1 && r() < 0.52) {
        const u = at(r(-0.85, 0.85), r(-1, 0.11), flat ? 0 : r(-0.35, 0.35))
        tendon(q, length * r(0.175, 0.511), width * r(0.146, 0.393), u, order - 1, flat)
      }
    }
    if (points.length < 2) return
    f.cord(points, radii, colors, order === 2 ? 9 : 4)
    if (order === 2 && !flat)
      for (let k = 0; k < 4; k++) {
        const thread = points.map((pt, i) =>
          pt
            .clone()
            .addScaledVector(at(cos(1.58 * k + i * 0.166), 0, sin(1.58 * k + i * 0.166)), radii[i] * 0.95),
        )
        f.cord(
          thread,
          radii.map((v) => 0.117 * v),
          c.clone().multiplyScalar(k % 2 ? 0.54 : 1.55),
          3,
        )
      }
  }
  // The chamber roof, unlike the cut face, has exposed suspended roots.
  for (let i = 0; i < 76; i++) {
    const x = r(-1.03, 1.03),
      z = r(-0.573, 1.036)
    if (abs(x) < 0.369 && z > -0.251) continue
    let y = 0.153
    if (field.wall(x, y, z) < 0) continue
    while (field.wall(x, y, z) > 0 && y < 1.17) y += 0.009
    const l = r(0.146, 0.539) * clamp((abs(x) + 0.27) * 1.16)
    const d = at(r(-0.696, 0.696), -1, r(-0.51, 0.51))
    tendon(at(x, y + 0.046, z), l, r(0.009, 0.058) * l, d, i % 3 ? 1 : 2)
  }
  for (let i = 0; i < 30; i++) {
    const x = r(-1.39, 1.39),
      y = r(0.081, 1.36)
    if (field.wall(x, y, 1.018) >= 0) continue
    const z = 1.089
    const v = at(r(-0.5, 0.5), -1, 0)
    const l = min(y * 0.88, r(0.162, 0.485))
    let solid = true
    for (let k = 0; k < 10; k++)
      if (field.wall(x + (v.x * l * k) / 10, y - (l * k) / 10, 1.028) > -0.023) solid = false
    if (solid) tendon(at(x, y, z), l, r(0.002, 0.009), v, 2, true)
  }
  bunch(scene, f)
}

function shadows(scene, shade) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 96
  const c = canvas.getContext('2d')
  const g = c.createRadialGradient(48, 48, 1, 48, 48, 48)
  for (const [t, o] of [
    [0, 0.85],
    [0.31, 0.63],
    [0.62, 0.322],
    [1, 0],
  ])
    g.addColorStop(t, 'rgba(39,14,7,' + o + ')')
  c.fillStyle = g
  c.fillRect(0, 0, 96, 96)
  const map = new T.CanvasTexture(canvas)
  const m = new T.Mesh(
    shade.geometry(),
    new T.MeshBasicMaterial({ transparent: true, opacity: 0.91, map, depthWrite: false, side: T.DoubleSide }),
  )
  m.renderOrder = -2
  scene.add(m)
}

function litter(scene, p, id, field, r) {
  const rocks = new Forms(),
    lining = new Forms(),
    shade = new Forms()
  const ground = field.floor
  function spot(x, z, w, d, a = 0, n = 1) {
    const init = shade.pos.length / 3
    const c = color(0xffffff)
    for (let i = 0; i <= n; i++)
      for (let j = 0; j <= n; j++) {
        const h = ((i / n) * 2 - 1) * w,
          v = ((j / n) * 2 - 1) * d
        const X = x + h * cos(a) + v * sin(a),
          Z = z + v * cos(a) - h * sin(a)
        const k = shade.vertex(at(X, ground(X, Z) + 0.0035, Z), c, i / n, j / n)
        if (k > init && i && j) shade.quad(k, k - 1, k - n - 2, k - n - 1)
      }
  }
  const dry = id === 'meerkat',
    forest = id === 'badger',
    grass = id === 'rabbit',
    bark = id === 'wombat'
  const gravel = dry
    ? [0x965130, 0xae6639, 0xc58244, 0xe6b579, 0x693724]
    : [0x5c3320, 0x805740, 0x905330, 0x886553, 0xb49269, 0x5b4839]
  function stone(x, y, z, rad, facing) {
    const c = color(pick(r, gravel), r(0.38, 1.13))
    const rot = r(0, TAU),
      w = rad * r(0.58, 1.16),
      height = facing ? rad * r(0.174, 0.813) : rad * r(0.266, 0.711)
    const base = rocks.pos.length / 3
    rocks.ellipsoid(
      at(x, y, z),
      at(w, height, facing ? min(0.008, 0.66 * rad) : rad),
      c,
      new T.Euler(0, facing ? 0 : rot, facing ? rot : r(-0.355, 0.355)),
      rad > 0.017 ? 8 : 5,
      rad > 0.017 ? 4 : 3,
    )
    for (let k = base * 3; k < rocks.pos.length; k += 3) {
      const a = r(0.81, 1.18),
        g = r(0.76, 1.25) * (0.81 + (0.47 * (rocks.pos[k + 1] - y)) / height)
      for (let j = 0; j < 3; j++) {
        rocks.pos[k + j] = mix([x, y, z][j], rocks.pos[k + j], a)
        rocks.tint[k + j] *= g
      }
    }
    if (!facing && rad > 0.005) spot(x, z, 1.53 * w, 1.58 * rad, rot)
  }
  for (let i = 0; i < 1290; i++) {
    const x = r(-1.132, 1.133),
      z = r(-0.849, 1.053)
    if (field.wall(x, 0.112, z) < 0) continue
    const t = clamp((abs(x) + abs(z - 0.11) * 0.758 - 0.214) * 2.1)
    const s = 0.0022 + 0.0084 * r() ** 3 + t * t * 0.058 * r() ** 12
    if (t < 0.74 && r() < 0.595) continue
    stone(x, ground(x, z) + s * 0.077, z, s, false)
  }
  for (let i = 0; i < 510; i++) {
    const x = r(-1.371, 1.371),
      y = r(-0.154, 1.229)
    if (field.wall(x, y, 1.029) < -0.037) stone(x, y, 1.088, r(0.003, 0.011) + 0.053 * r() ** 6, true)
  }
  for (const [x, z, a, s, phase, pose] of p.occupants) {
    const [w, d] = dry
      ? [0.133, pose ? 0.245 : 0.14]
      : bark
        ? [0.314, 0.542]
        : grass
          ? [0.213, 0.274]
          : [0.222, 0.418]
    spot(x, z, w * s, d * s, a, 10)
    if (dry && !pose) spot(x - 0.107 * sin(a), z - 0.107 * cos(a), w * 0.82, d * 0.74, a, 5)
    if (bark)
      for (const dir of [-1, 1])
        for (const side of [-1, 1]) {
          const X = x + dir * 0.112 * cos(a) + side * 0.287 * sin(a)
          const Z = z - dir * 0.112 * sin(a) + side * 0.287 * cos(a)
          spot(X, Z, 0.161, 0.141, a, 5)
        }
  }
  const palette = grass
    ? [0xd9ab63, 0xeec47c, 0x98703a, 0xd19b49, 0xa48b54, 0x906131]
    : dry
      ? [0xce864c, 0xad6e30, 0x694620, 0xa46e3b]
      : forest
        ? [0x977243, 0x815025, 0xd8aa58, 0xb57632, 0xc18a55]
        : [0x7d4924, 0xab844b, 0x6a663f, 0x6a5a35, 0x7d5f31, 0xb56319]
  function blade(x, z, a, h, length, width, broad, soft = false) {
    const c = soft ? color(0xffe6bf, r(0.55, 1.11)) : color(pick(r, palette), r(0.532, 1.283))
    const y = ground(x, z) + 0.0027 + h
    const lift = (broad ? r(-0.034, 0.093) : r(-0.042, 0.194)) * length
    const bend = r(-0.13, 0.13) * length,
      roll = r(-0.59, 0.59)
    const n = broad ? 8 : 4
    for (let i = 0; i <= n; i++) {
      const t = i / n,
        s = sin(t * Math.PI)
      const g = width * (broad ? s ** 0.74 * (0.912 + 0.127 * sin(t * 26)) : 1 - 0.91 * t)
      const u = length * (t - 0.5)
      const rise = max(
        ground(x + u * cos(a), z + u * sin(a)) + 0.0014,
        y + s * (lift - h * 0.096) + 0.006 * sin(t * 4.83) - h * abs(2 * t - 1),
      )
      const half = broad ? 2 : 1,
        step = half * 2 + 1
      for (let j = -half; j <= half; j++) {
        const m = broad ? [-1, -0.078, 0, 0.078, 1][j + 2] : j
        const v = g * m + s * bend
        const base = at(
          x + u * cos(a) - v * sin(a),
          rise + g * (m * (roll + 0.391 * sin(t * 5)) - 0.268 * abs(m)),
          z + u * sin(a) + v * cos(a),
        )
        const col = c
          .clone()
          .multiplyScalar((0.652 + 0.477 * t) * (broad ? (j ? r(0.465, 0.91) : 1.255) : 0.915))
        const k = lining.vertex(base, col)
        if (i && j > -half) lining.quad(k, k - 1, k - 1 - step, k - step)
      }
    }
  }
  // Rabbit nest woven from long straw and pale tufts, badger bedding layered
  // with leaves, eucalyptus litter in the wombat chamber, sparse dry acacia.
  const total = grass ? 1690 : forest ? 1010 : dry ? 444 : 532
  for (let i = 0; i < total; i++) {
    const a = r(0, TAU),
      ring = grass || forest
    const t = r() < 0.82 ? (r() + r() - 1) * 0.31 + 1 : r(0.421, 2.13)
    const x = (grass ? -0.074 : 0) + t * cos(a) * (grass ? 0.409 : forest ? 0.485 : 0.603)
    const z = 0.061 + t * sin(a) * (grass ? 0.278 : forest ? 0.319 : 0.438)
    if (z > 1 || field.wall(x, 0.069, z) < 0) continue
    const broad = grass ? r() < 0.043 : forest ? r() < 0.25 : bark ? r() < 0.62 : r() < 0.119
    const soft = grass && i % 7 === 0
    const w = soft ? r(0.0006, 0.0023) : broad ? r(0.005, forest ? 0.021 : 0.015) : r(0.0007, 0.0038)
    const len = soft ? r(0.035, 0.076) : r(0.045, broad ? 0.153 : 0.198)
    const h = clamp(1 - abs(t - 1) * 3.95) * r(0.001, ring ? (forest ? 0.027 : 0.04) : 0.008) + 0.001
    blade(x, z, a + 1.57 + r(-0.48, 0.48) + (ring ? 0 : r(-1.2, 1.2)), h, len, w, broad, soft)
  }
  // Long paired scrapes on the bare patches, and disturbed sand banked
  // along the pull of each claw. Rabbit lining sits on top of the scrapes.
  const marks = dice(p.seed + 823)
  for (let i = 0; i < 34; i++) {
    const x = marks(-0.841, 0.887),
      z = marks(-0.415, 0.736),
      a = Math.atan2(z, x) + marks(-0.82, 0.82)
    const size = dry ? 0.54 : grass ? 0.694 : bark ? 1.19 : 1.04
    const gap = size * marks(0.008, 0.015),
      length = size * marks(0.076, 0.143)
    if (field.wall(x, 0.036, z) < 0) continue
    const shade = color(p.soil, 0.64),
      bank = color(p.dust, 0.88)
    for (let j = 0; j < (dry || grass ? 4 : 5); j++) {
      const lane = (j - 2.1) * gap,
        span = length * (1 - 0.092 * abs(j - 2)) * marks(0.921, 1.08)
      for (let k = 0; k < 8; k++) {
        const t = k / 7,
          u = span * (t - 0.5),
          f = sin(Math.PI * t)
        for (let m = -1; m <= 1; m++) {
          const v = lane * (0.95 + 0.19 * t) + f * (span * 0.146 + m * gap * 0.284)
          const X = x + cos(a) * u - sin(a) * v,
            Z = z + cos(a) * v + sin(a) * u
          const pt = at(X, ground(X, Z) + 0.0017 + gap * f * (m === 0 ? 0 : 0.19), Z)
          const index = rocks.vertex(pt, m ? bank : shade)
          if (k && m > -1) rocks.quad(index, index - 1, index - 4, index - 3)
        }
      }
    }
  }
  // Small clumps of underfur tucked into the grass rim.
  if (grass)
    for (let i = 0; i < 37; i++) {
      const a = r(0, TAU)
      const x = -0.074 + 0.392 * cos(a),
        z = 0.061 + 0.274 * sin(a)
      const ivory = color(0xf1d3a9, r(0.69, 1.231))
      for (let j = 0; j < 20; j++) {
        const A = a + 1.57 + r(-0.52, 0.52)
        const base = at(x + r(-0.017, 0.017), ground(x, z) + r(0.015, 0.031), z + r(-0.012, 0.012))
        const offset = at(cos(A), 0, sin(A)).multiplyScalar(r(0.015, 0.045))
        const crest = base.clone().add(at(r(-0.004, 0.004), r(0.013, 0.029), r(-0.01, 0.01)))
        lining.cord(
          [base.clone().sub(offset), crest, base.clone().add(offset)],
          [0.0001, 0.0013, 0.0001],
          ivory,
          3,
        )
      }
    }
  shadows(scene, shade)
  bunch(scene, rocks)
  bunch(scene, lining)
}

export function furnish(scene, id, p, field) {
  const r = dice(p.seed + 672)
  roots(scene, p, field, r)
  litter(scene, p, id, field, r)
  const dots = []
  for (let i = 0; i < 69; i++) {
    const x = r(-0.734, 0.792),
      y = r(0.1, 0.624),
      z = r(-0.505, 0.74)
    if (field.wall(x, y, z) > 0.032) dots.push(x, y, z)
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(dots, 3))
  const flecks = new T.Points(
    g,
    new T.PointsMaterial({
      color: 0xffe4af,
      opacity: 0.285,
      transparent: true,
      size: 0.0022,
      depthWrite: false,
    }),
  )
  scene.add(flecks)
  return (dt, t) => {
    flecks.rotation.y = 0.076 * sin(0.32 * t)
    flecks.position.y = 0.019 * cos(t * 0.572)
  }
}
