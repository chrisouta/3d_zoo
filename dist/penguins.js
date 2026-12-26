// Upright body stations are in units of standing height. The flippers are
// separate surfaces, free to sweep past the flank without stretching it.
import * as T from './three.module.min.js'
import { group, mesh, v, shade, lite, noise, smooth as s, mix, rng } from './space.js'
import { bird } from './plumage.js'
import { Anatomy } from './anatomy.js'
import { loft, hue, paint, velvet } from './pelt.js'
const { abs, sin, cos, hypot } = Math
const black = hue(0x161b23),
  slate = hue(0x354151),
  ice = hue(0xf6f5eb),
  dusk = hue(0x374b60),
  gold = hue(0xf5972d)
const models = new Map()
// breast radius, head radius, neck reach, bill length beyond cheek.
const measurements = {
  emperor: [0.151, 0.081, 0.013, 0.124],
  chick: [0.201, 0.136, 0.047, 0.067],
  afpeng: [0.175, 0.113, 0.105, 0.106],
  littlepeng: [0.2, 0.135, 0.137, 0.129],
}
function form(name) {
  const body = new T.Group(),
    coat = paint(0.84),
    beak = paint(0.59),
    feet = paint(0.79),
    iris = paint(0.19)
  const chick = name === 'chick',
    emperor = name === 'emperor',
    cape = name === 'afpeng',
    blue = name === 'littlepeng'
  const [radius, r, F, L] = measurements[name],
    H = 1 - r
  const pelt = chick ? hue(0x9ca5ad) : emperor ? hue(0x46505c) : blue ? hue(0x293d54) : hue(0x28272a)
  const crown = blue ? hue(0x273953) : black
  const head = H - r * 0.55
  const points = [
    [0.046, -0.057, 0, 0.01],
    [0.067, -0.051, 0.484, 0.489],
    [0.12, -0.046, 0.768, 0.76],
    [0.24, -0.032, 0.944, 0.968],
    [0.4, -0.01, 1, 1.076],
    [0.53, F * 0.2, 0.944, 1.017],
    [0.633, F * 0.37, 0.825, 0.896],
    [head - 0.08, F * 0.63, (r / radius) * 1.16, (r / radius) * 1.3],
    [head, F * 0.879, (r / radius) * 0.918, (r / radius) * 1.084],
    [H, F, r / radius, (r / radius) * 1.06],
    [H + r * 0.51, F * 0.983, (r / radius) * 0.908, (r / radius) * 0.93],
    [H + r * 0.88, F * 0.965, (r / radius) * 0.53, (r / radius) * 0.537],
    [1, F * 0.94, 0.001, 0.001],
  ].map(([y, z, w, h]) => [0, y, z, w * radius, h * radius])
  const rand = rng(731),
    dots = []
  if (cape)
    for (let j = 0; j < 20; j++) dots.push([rand(-0.127, 0.127), rand(0.18, 0.47), rand(0.0021, 0.008)])
  const brush = (p, c, u, a, center) => {
    const x = abs(p.x),
      y = p.y,
      l = (p.z - F) / r,
      t = (y - H) / r
    const mottled = noise(x * 84 + y * 10, p.z * 43 - y * 66)
    const light = noise(p.x * 192, p.z * 162 + y * 141)
    const d = -sin(a) + (mottled - 0.5) * 0.084
    const back = s(0.33, 0.79, y)
    c.copy(pelt).lerp(crown, back * (chick ? s(head - 0.008, head + 0.02, y) : 1))
    let white = s(-0.061, 0.024, d) * s(H - 0.8 * r, H - 1.6 * r, y)
    if (blue) {
      c.lerp(dusk, 0.51 * mottled + 0.21 * s(-0.3, 0.5, d))
      white = s(0.13, 0.236, d) * s(-0.198, -0.561, t - l * 0.24)
    } else if (chick) {
      white = s(0.15, 0.55, d) * 0.536 * s(0.825, 0.598, y)
      white +=
        s(1, 0.831, hypot((l - 0.343) / 0.979, (t + 0.225) / 0.789)) *
        s(-0.33, 0.115, d) *
        s(0.2, 0.046, t - l * 0.46)
    } else if (cape) {
      const patch = hypot((l - 0.375) / 1.021, (t + 0.055) / 0.75)

      white = s(-0.11, 0.043, d) * s(-0.37, -0.797, t) * s(0.84, 0.631, y)
      white = Math.max(white, s(0.821, 0.941, patch) * s(1.345, 1.242, patch) * s(-0.802, 0.113, d))
      white *= s(0.38, 0.47, Math.abs(y - 0.314 - 0.232 * d) * 17)
      if (d > 0.14)
        for (const dot of dots)
          if (abs(p.x - dot[0]) < 0.016) white *= s(0.71, 1.421, hypot(p.x - dot[0], y - dot[1]) / dot[2])
      if (t > -0.85 && l > 0.1 && t < 0.55)
        c.lerp(hue(0xb27b70), s(1, 0.672, hypot((l - 0.461) / 0.493, (t - 0.227) / 0.19)))
    }
    c.lerp(ice, Math.min(1, white))
    if (emperor) {
      // Coloured ear patch tapers down to meet the pale gold chest.
      const bib = s(0.08, 0.686, d) * s(0.612, 0.773, y) * s(0.86, 0.814, y)
      const collar =
        s(0.3, -0.069, l) * s(-1.912, -1.033, t) * s(-0.056, -0.547, t) * s(-1.14, -0.764, l - 0.24 * t)
      const ear = s(1.118, 0.866, hypot((l + 0.348) / 0.599, (t + 0.328) / 0.556))
      const yellow = ice.clone().lerp(gold, s(0.594, 0.843, y))
      c.lerp(yellow, Math.max(bib, ear, collar))
    }
    c.multiplyScalar(0.828 + 0.152 * light + 0.204 * mottled)
  }
  const main = loft(points, brush, lite ? 67 : 109, lite ? 49 : 78, v(1, 0, 0), v(0, 1, 0))
  velvet(
    body,
    main,
    {
      count: chick ? 14400 : blue ? 13500 : 7900,
      length: chick ? 0.028 : blue ? 0.016 : 0.011,
      width: chick ? 0.0016 : 0.00092,
      halo: chick ? 0.58 : 0.31,
      comb(p, d) {
        d.set(p.x, -1, -0.38)
        return s(0.06, 0.27, p.y) * (0.63 + 0.37 * s(0.9, 0.68, p.y))
      },
    },
    coat,
  )
  const face = new Anatomy(body),
    detail = new T.SphereGeometry(1, 16, 11)
  const R = r * (emperor ? 0.104 : chick ? 0.114 : 0.133)
  const pigment = blue ? 0x7094a9 : cape ? 0xc99c6b : 0x9c663c
  const eyeY = H + 0.034 * r
  const base = F + 0.58 * r,
    ext = L + 0.4 * r
  for (const sgn of [-1, 1]) {
    const x = sgn * r * 0.873,
      z = F + 0.483 * r,
      rot = sgn * 1.163
    const lens = (mat, col, j, w, h, d) =>
      face.ellipsoid(
        mat,
        hue(col),
        x + sgn * j * R,
        eyeY,
        z + 0.494 * j * R,
        w * R,
        h * R,
        d * R,
        0,
        rot,
        0,
        detail,
      )
    lens(beak, 0x141418, 0.08, 1.36, 1.19, 0.686)
    lens(iris, pigment, 0.444, 0.98, 0.93, 0.426)
    lens(iris, 0x09090d, 0.656, 0.719, 0.765, 0.328)
    face.ellipsoid(
      iris,
      hue(0xfffcf2),
      x + sgn * 1.01 * R,
      eyeY + 0.35 * R,
      z + 0.26 * R,
      0.123 * R,
      0.142 * R,
      0.159 * R,
      0,
      0,
      0,
      detail,
    )
    face.ellipsoid(
      beak,
      black,
      sgn * (0.17 * r),
      H - 0.082 * r,
      base + 0.433 * ext,
      0.027 * r,
      0.045 * r,
      0.074 * r,
      0,
      sgn * -0.27,
      0,
      detail,
    )
    const flipper = loft(
      [
        [0.727, 0.583, 0.028, 0.002, 0.003],
        [0.865, 0.61, 0.039, 0.028, 0.046],
        [0.978, 0.548, 0.027, 0.034, 0.071],
        [1.052, 0.463, 0.007, 0.026, 0.067],
        [1.165, 0.354, -0.029, 0.019, 0.053],
        [1.233, 0.276, -0.06, 0.013, 0.037],
        [1.26, 0.209, -0.066, 0.007, 0.016],
        [1.25, 0.182, -0.056, 0.001, 0.001],
      ].map(([x, y, z, w, h]) => [
        x * radius * sgn,
        y * (chick ? 0.77 : 1) + (chick ? 0.115 : 0),
        z + F * 0.24,
        w,
        h,
      ]),
      (p, c, u, a) => {
        c.copy(chick ? pelt : crown).lerp(blue ? dusk : slate, 0.334 + 0.205 * sin(a * 12 + sin(u * 17)))
        c.lerp(ice, s(0.258, -0.427, cos(a) * sgn) * s(0.157, 0.446, u) + s(0.935, 1, sin(a)) * 0.2)
        c.multiplyScalar(0.84 + 0.28 * noise(p.z * 167, p.y * 39))
      },
      27,
      24,
    )
    mesh(body, flipper, coat).userData.flipper = sgn
    const foot = new Anatomy(body),
      x0 = sgn * radius * 0.486,
      z0 = -0.058
    const web = blue ? hue(0xc4846e) : hue(0x33303a)
    const leg = group(body)
    foot.parent = leg
    foot.ellipsoid(feet, web, x0, 0.068, z0, 0.04, 0.063, 0.044, -0.32)
    foot.ellipsoid(feet, web, x0, 0.028, z0 + 0.058, 0.064, 0.019, 0.097, -0.058, sgn * 0.186)
    for (let i = -1; i <= 1; i++) {
      const dx = i * 0.06 + sgn * 0.023,
        z = z0 + 0.171 - 0.018 * abs(i)
      foot.curve(
        feet,
        web,
        [v(x0, 0.047, z0), v(x0 + dx * 0.5, 0.039, z0 + 0.09), v(x0 + dx, 0.026, z)],
        0.016,
        0.01,
        6,
      )
      foot.curve(
        beak,
        hue(0x2a292c),
        [
          v(x0 + dx, 0.027, z - 0.005),
          v(x0 + dx * 1.07, 0.025, z + 0.012),
          v(x0 + dx * 1.106, 0.013, z + 0.022),
        ],
        0.008,
        0.00023,
        5,
      )
    }
    foot.finish()
    for (const m of leg.children) m.userData.foot = sgn
  }
  face.finish()
  for (let top of [1, -1]) {
    const keys = [
      [0, 0.33, 0.41],
      [0.19, 0.269, 0.328],
      [0.42, 0.176, 0.193],
      [0.76, 0.112, 0.119],
      [0.955, 0.067, 0.088],
      [1, 0.001, 0.002],
    ]
    mesh(
      body,
      loft(
        keys.map(([u, w, h]) => [
          0,
          H - r * (0.185 + u * 0.077 + 0.19 * u ** 5) + (top === 1 ? 0.007 : -0.009) * r,
          base + ext * u,
          r * w,
          r * h,
        ]),
        (p, c, u, a, o) => {
          p.y = o.y + (p.y - o.y) * ((p.y - o.y) * top < 0 ? 0.08 : top < 0 ? 0.692 : 1)
          c.copy(black).lerp(blue ? dusk : slate, 0.74 * abs(sin(a)))
          if (emperor && top < 0) c.lerp(gold, s(0.09, 0.222, u) * s(0.943, 0.745, u))
          if (cape) c.lerp(hue(0x87858a), s(0.31, 0.67, u) * s(1, 0.738, u) * 0.73)
          c.multiplyScalar(0.8 + 0.24 * noise(u * 37, a * 42))
        },
        26,
        20,
      ),
      beak,
    )
  }
  const tail = loft(
    [
      [0, 0.159, -0.103, 0.04, 0.036],
      [0, 0.126, -0.166, 0.068, 0.04],
      [0, 0.076, -0.206, 0.056, 0.018],
      [0, 0.032, -0.281, 0.003, 0.001],
    ],
    (p, c, u, a) => c.copy(pelt).multiplyScalar(0.74 + 0.32 * cos(19 * a)),
    20,
    28,
  )
  mesh(body, tail, coat)
  body.traverse((m) => {
    if (m.isMesh) {
      m.geometry.userData.shared = true
      m.material.userData.shared = true
    }
  })
  return body
}
export function penguinColony(home, name, size, opt = {}) {
  const key = name + lite
  if (!models.has(key)) models.set(key, form(name))
  const body = group(home),
    raw = models.get(key).clone()
  body.add(raw)
  raw.scale.setScalar(size)
  const [radius, r, F, L] = measurements[name]
  const h = size,
    w = radius * 2.56 * h,
    d = (0.281 + F + L + r) * h
  const play = bird({ name, body, raw, h, w, d, opt, phase: opt.phase ?? 0 })
  if (!opt.noBase) shade(home, [[0, 0.013, 0, w * 1.13, d * 1.13]], 0.331)
  return { home, name, body, raw: body, h, w, d, play: opt.profile || opt.motion === false ? () => {} : play }
}
