// Suricata suricatta. Local geometry is authored in millimetres. The field
// measure is 275 mm nose to rump, excluding the balancing tail. Use separate
// sections for lookout and quadrupedal poses rather than stretching one rig.
import * as T from './three.module.min.js'
import { v, group, mesh, shade, clamp, smooth as s, rng, lite, noise } from './space.js'
import { paint, hue, loft, groom, furMaterial } from './pelt.js'
import { Forms } from './landforms.js'
import { event, curve } from './articulate.js'

const { sin, cos, hypot, abs } = Math
const black = hue(0x171113),
  dark = hue(0x32221b),
  cocoa = hue(0x68422b),
  sand = hue(0xc79760),
  ivory = hue(0xfdeac6),
  amber = hue(0xa8723c),
  ash = hue(0x8e8072),
  honey = hue(0xe1b981),
  white = hue(0xfffaf0),
  nose = hue(0x352324),
  nut = hue(0x502e19)
const long = v(0, 0, 1),
  up = v(0, 1, 0)
const ellipse = (x, y, w, h) => hypot(x / w, y / h)
const spot = (x, y, w, h) => s(1.34, 0.53, ellipse(x, y, w, h))
const rotation = (x, y, z) => new T.Euler(x, y, z, 'YXZ')
const sides = [-1, 1]
const field = (p, k) => noise(k * (p.x + 0.41 * p.y), k * (p.z - 0.81 * p.y))

// Undercoat follows the UV direction of the cross-sections. Longer, tapered
// strands are actual geometry so they can break up the silhouette in profile.
function undercoat() {
  const m = paint(0.94)
  m.customProgramCacheKey = () => 'suricataFleece'
  m.onBeforeCompile = (sh) => {
    sh.vertexShader =
      'varying vec3 strand;\n' +
      sh.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
      strand=vec3(uv.x,cos(6.283185*uv.y),sin(6.283185*uv.y));
    `,
      )
    sh.fragmentShader =
      'varying vec3 strand;\n' +
      sh.fragmentShader.replace(
        '#include <map_fragment>',
        `#include <map_fragment>
      vec3 a=strand*vec3(100.,179.,209.);
      float fibre=.055*sin(a.y+a.x*.59+sin(a.z*.1)*3.)
                  +.062*cos(a.z*1.1-.27*a.x+sin(a.y*.14)*2.)
                  +.043*sin(1.92*a.z-1.6*a.y+.38*a.x);
      diffuseColor.rgb*=1.+fibre*1.25/(1.+.22*length(fwidth(a)));
    `,
      )
  }
  return m
}
function batch(root, seed, quality) {
  const skins = [],
    hairs = []
  function part(rows, coat, length, count, comb, axis = null, detail = 1, halo = 0.51) {
    const steps = lite ? 0.73 : 1
    const base = loft(
      rows,
      coat,
      Math.ceil((rows.length - 1) * 5 * steps * detail),
      Math.ceil(25 * steps * detail),
      v(1, 0, 0),
      axis,
    )
    skins.push(base)
    hairs.push(
      groom(base, {
        count: count * quality,
        length,
        width: clamp(length * 0.033, 0.132, 0.333),
        halo,
        comb,
        seed: (seed += 911),
        variation: 0.437,
        low: 0.48,
      }),
    )
  }
  function merge(items, mat, indexed) {
    const size = items.reduce((n, g) => n + g.attributes.position.count, 0)
    const shape = new T.BufferGeometry()
    for (const key of Object.keys(items[0].attributes)) {
      const n = items[0].attributes[key].itemSize
      const arr = new Float32Array(size * n)
      let at = 0
      for (const src of items) {
        const { array } = src.attributes[key]
        arr.set(array, at)
        at += array.length
      }
      shape.setAttribute(key, new T.BufferAttribute(arr, n))
    }
    if (indexed) {
      let at = 0,
        ix = []
      for (const geo of items) {
        for (const value of geo.index.array) ix.push(at + value)
        at += geo.attributes.position.count
      }
      shape.setIndex(ix)
    }
    mesh(root, shape, mat, 0, 0, 0, indexed, true)
  }
  return {
    part,
    finish() {
      merge(skins, undercoat(), true)
      merge(hairs, furMaterial(), false)
    },
  }
}

// A dark transverse saddle is interrupted at the flanks, with a much paler
// ventral surface. Let hair roots and tips share that pattern across the ribs.
function trunk(f, low) {
  const rows = low
    ? [
        [0, 93, -131, 0.4, 0.5],
        [0, 92, -121, 21, 21],
        [0, 92, -106, 30, 30],
        [0, 89, -83, 35, 36],
        [0, 88, -52, 36, 39],
        [0, 87, -23, 34, 38],
        [0, 88, 7, 31, 36],
        [0, 90, 35, 28, 34],
        [0, 95, 59, 25, 29],
        [0, 98, 78, 20, 22],
        [0, 101, 94, 15, 16],
        [0, 102, 104, 1, 2],
      ]
    : [
        [0, 62, -8, 2, 2],
        [0, 72, -10, 21, 26],
        [0, 91, -8, 31, 38],
        [0, 114, -5, 34, 41],
        [0, 139, -2, 33, 40],
        [0, 164, 1, 31, 37],
        [0, 187, 1, 30, 36],
        [0, 209, 0, 27, 30],
        [0, 224, -2, 22, 23],
        [0, 240, -4, 17.4, 16.53],
        [0, 252, -2, 16.5, 17],
        [0, 262, 0, 13, 14],
        [0, 269, 1, 1, 1],
      ]
  f.part(
    rows,
    (p, c, u, a, center) => {
      const y = low ? p.y - center.y : center.z - p.z,
        x = abs(p.x)
      const line = (low ? p.z + 128 : p.y - 66) + 0.21 * x + 0.18 * y
      const warp = field(p, 0.16) * 2.5 + field(p, 0.038) * 6
      const saddle = s(-13, 15, y) * s(172, 121, line)
      const darkBand = s(-0.34, 0.75, cos(0.318 * (line + warp))) * saddle
      const flank = s(-32, 0, y + warp)
      c.copy(honey)
        .lerp(ash, 0.67 * flank)
        .lerp(sand, 0.47 * field(p, 0.079))
      c.lerp(cocoa, darkBand * 0.83).lerp(ivory, 0.84 * s(-9, -36, y) * s(0.2, 0.62, u))
      c.lerp(cocoa, 0.42 * s(0.32, 0, u))
      c.multiplyScalar(0.73 + 0.38 * field(p, 0.396) + 0.18 * noise(0.038 * line, 0.123 * x))
    },
    10.2,
    21500,
    (p, d, n, c, r) => {
      d.set(0.012 * p.x, low ? -0.53 : -1, low ? -1 : -0.29)
      if (r() < 0.066) c.lerp(cocoa, 0.45)
      return 0.74 + r() * 0.44
    },
    low ? long : up,
    1.96,
    0.69,
  )
}

function tail(f, low, side) {
  const pts = low
    ? [
        [0, 94, -112, 11, 11],
        [1, 88, -136, 10, 10],
        [4, 71, -162, 8.5, 8.5],
        [14, 45, -194, 7.5, 7.5],
        [33, 20, -219, 6.5, 6.5],
        [61, 9, -237, 6, 6],
        [91, 7, -245, 5, 5],
        [109, 6, -256, 4, 4],
        [119, 6, -267, 1, 1],
      ]
    : [
        [0, 92, -30, 12, 12],
        [2, 76, -47, 10, 10],
        [5, 46, -64, 8.5, 8.5],
        [17, 20, -86, 7, 7],
        [36, 8, -111, 6, 6],
        [68, 7, -134, 5.6, 5.6],
        [104, 6, -145, 5.2, 5.2],
        [132, 6, -153, 4, 4],
        [146, 6, -164, 1, 1],
      ]
  for (const a of pts) a[0] *= side
  f.part(
    pts,
    (p, c, u) => {
      c.copy(ash)
        .lerp(amber, 0.49)
        .lerp(black, s(0.56, 0.82, u))
        .multiplyScalar(0.69 + 0.37 * field(p, 0.27))
    },
    4.9,
    2700,
    (p, d) => {
      d.set(side * 0.65, -0.42, -0.9)
      return s(0, 5, p.y)
    },
  )
}
function digit(form, p, delta, spread, front) {
  const offset = (t, r = 0) =>
    p
      .clone()
      .addScaledVector(delta, t)
      .add(v(spread * t, r, 0))
  const clr = hue(0x805f45)
  form.cord(
    [p, offset(0.48), offset(0.86), offset(1.03)],
    [2.25, 2.4, 1.98, 1.42],
    [amber, clr, cocoa, dark],
    8,
  )
  const hook = front ? v(0.11 * spread, -7.2, 3.8) : v(0.09 * spread, -3, 6.2)
  const tip = offset(1)
  form.cord(
    [
      tip,
      tip
        .clone()
        .addScaledVector(hook, 0.37)
        .add(v(0, 0.71, 0)),
      tip.clone().addScaledVector(hook, 0.8),
      tip.clone().add(hook),
    ],
    [1.71, 1.33, 0.79, 0.07],
    [black, dark, black, nut],
    7,
  )
}
function paw(f, feet, side, front, low) {
  const foot = low ? (front ? 52 : -84) + side * (front ? 11 : -7) : 6 + 6 * side
  const x = low ? (front ? 23 : 24) : 24
  const loc = (y, z, w, h, dx = 0) => [side * (x + dx), y, foot + z, w, h]
  const rows =
    low && front
      ? [
          loc(6, 5, 6, 9),
          loc(12, 2, 7, 9),
          loc(29, -2, 7, 7),
          loc(47, -9, 9, 10),
          loc(56, -14, 10, 12),
          loc(74, -8, 12, 15),
          loc(91, -2, 12, 19, -2),
          loc(102, -1, 10, 16, -4),
          loc(115, 0, 1, 1, -7),
        ]
      : low
        ? [
            loc(6, 4, 6.6, 12),
            loc(12, -5, 7, 11),
            loc(25, -17, 8, 11),
            loc(39, -24, 8, 10),
            loc(54, -14, 12, 14),
            loc(73, -4, 16, 24),
            loc(94, -6, 16, 24, -2),
            loc(109, -9, 11, 19, -6),
            loc(117, -10, 1, 1, -8),
          ]
        : [
            loc(6, 6, 7, 13),
            loc(12, -4, 7, 12),
            loc(24, -13, 9, 11),
            loc(40, -13, 11, 13),
            loc(58, -5, 14, 17, 1),
            loc(76, 0, 17, 23, 1),
            loc(94, -4, 18, 27, -1),
            loc(109, -8, 14, 21, -4),
            loc(124, -12, 8, 13, -8),
            loc(132, -15, 1, 1, -11),
          ]
  f.part(
    rows,
    (p, c, u) => {
      c.copy(amber)
        .lerp(ash, 0.56 * s(9, -20, p.z - foot))
        .lerp(sand, 0.61 * u)
        .lerp(dark, 0.48 * s(32, 5, p.y))
      c.multiplyScalar(0.65 + 0.48 * field(p, 0.28))
    },
    8,
    3150,
    (p, d) => {
      d.set(0.16 * side, -1, -0.32)
      return 0.24 + 0.9 * s(4, 70, p.y)
    },
    up,
  )
  for (let j = 0; j < 4; j++) {
    const i = j - 1.5
    const root = v(side * x + i * 3.47, 6.46, foot + 8 - 1.69 * i * i)
    digit(feet, root, v(0, -2.14, (front ? 9.5 : 12.3) - 0.82 * i * i), 0.9 * i, false)
  }
}
function arms(f, feet, side) {
  const q = side
  const rows = [
    [q * 14, 115, 44, 5.9, 5.2],
    [q * 15, 122, 44, 7.7, 7.6],
    [q * 18, 134, 40, 7, 7],
    [q * 25, 145, 36, 8, 9],
    [q * 34, 160, 22, 10, 10],
    [q * 37, 168, 13, 11, 13],
    [q * 34, 185, 12, 12, 15],
    [q * 30, 201, 10, 13, 16],
    [q * 25, 212, 7, 9, 13],
    [q * 19, 220, 4, 1, 1],
  ]
  if (q === 1)
    for (const p of rows) {
      const t = s(176, 117, p[1])
      p[0] -= 4 * t
      p[1] += 8 * t
      p[2] += 4 * t
    }
  f.part(
    rows,
    (p, c, u) => {
      c.copy(amber)
        .lerp(sand, 0.45)
        .lerp(honey, 0.47 * s(41, 21, abs(p.x)))
        .lerp(nut, 0.71 * s(0.27, 0.028, u))
      c.multiplyScalar(0.64 + 0.55 * field(p, 0.25))
    },
    8.34,
    3140,
    (p, d) => {
      d.set(0.23 * q, -1, -0.37)
      return 0.31 + 0.78 * s(112, 164, p.y)
    },
    up,
  )
  for (let j = 0; j < 4; j++) {
    const i = j - 1.5
    const p = v(...rows[0]).add(v(2.94 * i, 3 + abs(i), 1.37 * i))
    digit(feet, p, v(-q * 1.22, -9.6 + 0.95 * i * i, 1.8), i * 0.25, true)
  }
}

// The pinna is a shallow cup with a raised outer fold and a dark recess.
function pinna(head, side) {
  const ear = group(head, side * 26.35, 0.2, -9.41)
  ear.scale.set(1.14, 1.16, 1.26)
  const basin = (p, c, u, a) => {
    const lobe = spot(p.x - 0.18 * side, p.y - 0.6, 4.7, 6.83)
    const hollow = s(0.08, 0.99, -sin(a)) * lobe
    p.z -= 3.7 * hollow
    c.copy(cocoa)
      .lerp(ash, 0.36)
      .lerp(dark, 0.68 * s(-0.3, 0.41, -sin(a)))
      .lerp(black, 0.98 * hollow)
      .lerp(honey, 0.48 * s(0.59, 0.87, abs(cos(a))))
  }
  const g = loft(
    [
      [-1 * side, -8, -0.4, 0.15, 0.25],
      [-1 * side, -6, 0.1, 4, 2.4],
      [0, -1, 0.3, 6.4, 3.8],
      [side * 0.3, 3, 0.1, 6.8, 3.7],
      [side * 0.5, 6.2, -0.3, 5.9, 3.5],
      [side * 0.13, 8, -0.5, 4.1, 2.2],
      [0, 9, -0.6, 0.15, 0.15],
    ],
    basin,
    lite ? 17 : 24,
    lite ? 23 : 34,
    v(1, 0, 0),
    up,
  )
  mesh(ear, g, paint())
  const rim = new Forms()
  rim.cord(
    [v(-3, -5, 1.3), v(-1, -2, 1.6), v(-0.4, 0.4, 1.7), v(-1, 4, 2.06)],
    [1.3, 1.05, 0.82, 0.16],
    [nut, cocoa, nut, ash],
    9,
  )
  mesh(ear, rim.geometry(), paint())
  return ear
}
function eyes(head, side) {
  const eye = group(head, 15.52 * side, 5.16, 17.13, 0.834 * side)
  const ball = new Forms(),
    glint = new Forms()
  eye.rotation.x = 0.122
  eye.scale.set(0.95, 1, 0.67)
  for (const edge of sides) {
    const path = [],
      radii = [],
      tints = []
    for (let j = 0; j <= 16; j++) {
      const a = (j * Math.PI) / 16,
        u = cos(a),
        y = sin(a)
      path.push(v(side * 6.28 * u, 0.85 * u + y * (edge < 0 ? -4.52 : 4.85), 0.12 + 1.81 * y))
      radii.push(0.31 + 0.58 * y)
      tints.push(edge < 0 ? nut : dark)
    }
    ball.cord(path, radii, tints, 7)
  }
  // Velvet black eyeliner wraps an exposed dark amber iris and a rounded cornea.
  const tilt = rotation(0, 0, 0.139 * side)
  ball.ellipsoid(v(0, 0.1, -0.38), v(6.39, 4.93, 2.99), black, tilt, 23, 14)
  ball.ellipsoid(v(0, 0, 0.42), v(5.31, 4.44, 3.54), hue(0x482510), tilt, 24, 17)
  ball.ellipsoid(v(-side * 0.48, 0.18, 1.91), v(4.01, 3.94, 2.51), hue(0x100b0b), tilt, 24, 15)
  ball.cord(
    [
      v(-5.4 * side, -0.86, 0.8),
      v(-3.9 * side, -3, 1.14),
      v(0, -4.21, 0.78),
      v(4.33 * side, -2.36, 0.74),
      v(6 * side, 0.59, 0),
    ],
    [0.36, 0.48, 0.42, 0.31, 0.16],
    nut,
    6,
  )
  const glass = paint(0.29)
  mesh(eye, ball.geometry(), glass, 0, 0, 0, false, false)
  glint.ellipsoid(v(-1.32, 1.72, 4.15), v(0.876, 0.624, 0.29), white, null, 10, 7)
  glint.ellipsoid(v(0.34, 2.09, 4.07), v(0.21, 0.32, 0.23), hue(0xb3c6d6), null, 8, 6)
  glint.ellipsoid(v(2.04, -0.94, 3.9), v(0.22, 0.38, 0.16), hue(0xc39560), null, 8, 6)
  mesh(eye, glint.geometry(), new T.MeshBasicMaterial({ vertexColors: true }), 0, 0, 0, false, false)
  return eye
}
function portrait(root, seed, quality) {
  const face = group(root)
  face.scale.set(1.119, 1.027, 1.005)
  const fur = batch(face, seed, quality)
  const eyeset = [],
    ears = []
  const muzzle = new Forms()
  const r = rng(seed)
  const rows = [
    [0, -2, -25, 0.32, 0.3],
    [0, -1.7, -23, 10, 9],
    [0, -1, -18, 18.4, 15],
    [0, -0.8, -11, 22.94, 19.65],
    [0, -0.4, -3, 24.51, 20.44],
    [0, -0.37, 5, 24.1, 19.3],
    [0, -0.64, 12, 22.3, 17.7],
    [0, -1.47, 18, 19.3, 15.77],
    [0, -2.53, 22, 16.38, 13.43],
    [0, -5, 26, 13.62, 10.64],
    [0, -7.3, 31, 11.4, 9.31],
    [0, -8.32, 36.4, 9.12, 7.84],
    [0, -8.58, 40.5, 6.84, 5.41],
    [0, -8.25, 43.53, 4.33, 4.2],
    [0, -8.22, 45, 1.2, 1.29],
  ]
  function facePaint(p, c, u, a) {
    const x = abs(p.x),
      y = p.y,
      z = p.z
    const warp = field(p, 0.67) - 0.5
    const d = ellipse(x - 16.5, y - 5.22 - 0.21 * (x - 16), 7.8, 6.4)
    const mask = ellipse((x - 16) * 0.69 - 0.71 * (z - 19), y - 5.2 - 0.17 * (x - 16), 11.87, 8.04)
    const socket = s(1.63, 0.69, d) * s(9, 18, z)
    const ridge = spot(x - 15, y - 11, 7, 3.4) * s(6, 20, z)
    const cheek = s(2, -7, y) * s(-20, 1, z)
    p.z -= 1.43 * socket
    p.x *= 1 - 0.063 * socket + 0.092 * spot(x - 20, y + 5, 7, 6) + 0.049 * ridge
    p.y += 1.41 * ridge
    c.copy(sand)
      .lerp(ash, 0.58 * s(9, 19, y))
      .lerp(amber, 0.24 * field(p, 0.19))
    c.lerp(ivory, 0.884 * cheek).lerp(ash, 0.65 * s(26, 39, z) * s(-7, -2, y))
    c.lerp(honey, s(-13, -7, y) * s(20, 33, z) * 0.56)
    c.lerp(ivory, 0.798 * ridge)
    c.lerp(ivory, 0.6 * s(11, 21, x) * s(3, -2, y) * s(-23, -8, z))
    c.lerp(cocoa, s(1.69, 0.67, mask + warp * 0.22) * s(2, 14, z))
    c.lerp(black, s(1.37, 0.78, mask + warp * 0.16) * s(3, 14, z))
    // A narrow buff line separates the eye patches.
    c.lerp(honey, s(11, 2, x) * 0.6 * s(11, 22, z) * s(37, 25, z))
    c.multiplyScalar(0.79 + 0.38 * field(p, 0.74))
  }
  fur.part(
    rows,
    facePaint,
    5.7,
    14000,
    (p, d) => {
      d.set(0.042 * p.x, -0.14 + 0.025 * p.y, -1)
      if (p.z > 10 && ellipse(abs(p.x) - 16, p.y - 5, 7.7, 6.7) < 1) return 0.14
      return 0.29 + 0.73 * s(25, -3, p.z) + 0.33 * s(-2, -9, p.y) + 0.4 * spot(abs(p.x) - 22, p.y + 5, 6, 6)
    },
    long,
    2.47,
    0.47,
  )
  for (const side of sides) {
    eyeset.push(eyes(face, side))
    ears.push(pinna(face, side))
    // Paired whisker pads and the mouth crease taper out beneath the cheek.
    const pad = [
      [side * 5, -9.6, 30, 2, 2],
      [side * 5, -9.6, 34, 5.23, 4.5],
      [side * 4.83, -9.84, 38.85, 4.81, 4.51],
      [side * 3.59, -9.51, 42.84, 3.84, 3.52],
      [side * 3.21, -9.91, 44.22, 2.3, 1.92],
      [side * 2.89, -9.89, 44.67, 0.9, 0.42],
    ]
    fur.part(
      pad,
      (p, c) => c.copy(honey).lerp(ivory, 0.53 * field(p, 0.88)),
      1.78,
      490,
      (p, d) => {
        d.set(side * 0.34, -0.23, -1)
        return 0.88
      },
      long,
      0.81,
    )
    muzzle.cord(
      [
        v(0, -12.1, 44.1),
        v(side * 4, -13.1, 43.25),
        v(side * 8, -13.52, 38),
        v(side * 10, -13.64, 32),
        v(side * 11.42, -12.93, 29),
      ],
      [0.62, 0.65, 0.51, 0.47, 0.12],
      nut,
      6,
    )
    for (let i = 0; i < 13; i++) {
      const z = r(34.15, 41.11),
        x = side * (11.28 - 0.456 * (z - 34)),
        y = r(-11.89, -8.61)
      muzzle.ellipsoid(v(x, y, z), v(0.48, 0.37, 0.45), cocoa, null, 7, 5)
      const length = r(11.25, 32)
      const slope = r(-0.6, 0.29),
        bend = r(-0.19, 0.67)
      const path = []
      for (let j = 0; j <= 6; j++) {
        const t = j / 6
        path.push(
          v(
            x + side * length * t,
            y + length * (slope * t - 0.23 * t * t),
            z + length * (0.38 * t + bend * t * t),
          ),
        )
      }
      muzzle.cord(path, [0.123, 0.111, 0.101, 0.083, 0.072, 0.041, 0.018], i % 3 ? ash : honey, 4)
    }
    for (let j = 0; j < 4; j++) {
      const x = side * r(13.8, 18),
        z = r(13, 17)
      muzzle.cord(
        [v(x, 11.6, z), v(x * 1.12, 15 + r(0, 1.6), z + 3.46), v(x * 1.34, 19.2 + r(0, 3.6), z + 4.94)],
        [0.14, 0.097, 0.033],
        ivory,
        4,
      )
    }
  }
  fur.finish()
  muzzle.ellipsoid(v(0, -13.12, 35.22), v(7.81, 3.12, 7.73), ivory, rotation(-0.09, 0, 0), 18, 12)
  muzzle.cord([v(0, -9, 45.1), v(0, -10.25, 44.87), v(0, -12.3, 44.15)], [0.57, 0.54, 0.32], dark, 7)
  mesh(face, muzzle.geometry(), paint(0.8), 0, 0, 0, false, true)
  const tip = group(face, 0, -6.59, 44.19)
  tip.scale.set(0.92, 1, 1)
  const leather = new Forms()
  leather.ellipsoid(v(0, 0, 0), v(5.12, 3.22, 3.21), nose, null, 22, 14)
  leather.ellipsoid(v(0, -1.71, 0.1), v(2.96, 2.42, 2.53), nose, null, 17, 12)
  for (const side of sides) {
    leather.ellipsoid(
      v(2.53 * side, 0.014, 2.55),
      v(1.68, 0.74, 0.72),
      hue(0x080605),
      rotation(0, 0.39 * side, 0.24 * side),
      13,
      10,
    )
    leather.cord(
      [v(1 * side, -1.5, 2.37), v(2.5 * side, -0.8, 2.9), v(4 * side, 0.21, 1.6)],
      [0.21, 0.25, 0.11],
      hue(0x75463b),
      6,
    )
  }
  mesh(tip, leather.geometry(), paint(0.52), 0, 0, 0, false, true)
  return {
    face,
    focus(t, blink) {
      for (let j = 0; j < 2; j++) {
        const side = sides[j]
        eyeset[j].scale.y = 0.891 - 0.784 * blink
        const twitch = event(t, 7.81, 1.47 + 0.37 * j, 0.097, 0.12, 0.19)
        ears[j].rotation.set(
          0.095 * 0.6 * sin(t * 5) + 0.186 * twitch,
          side * (1.027 + 0.217 * twitch),
          side * (0.138 + 0.065 * twitch),
          'YXZ',
        )
      }
      tip.position.y = -6.59 + 0.31 * cos(20 * t) + 0.18 * sin(14.82 * t)
    },
  }
}

export function suricata(home, size, opt = {}) {
  const low = !!opt.low
  const unit = size / 275
  const body = group(home)
  body.scale.setScalar(unit)
  const seed = 7226 + Math.round(size * 1463),
    quality = size < 0.268 ? 0.624 : 1
  const rump = group(body)
  const coat = batch(rump, seed, quality)
  const claws = new Forms()
  trunk(coat, low)
  tail(coat, low, opt.tailSide ?? 1)
  for (const side of sides) {
    paw(coat, claws, side, false, low)
    if (low) paw(coat, claws, side, true, low)
  }
  mesh(rump, claws.geometry(), paint(0.71))
  coat.finish()
  const limbs = []
  if (!low)
    for (const side of sides) {
      const pivot = group(body, side * 29, 197, 7)
      const arm = group(pivot, -side * 29, -197, -7)
      const cloth = batch(arm, seed + side, quality)
      const toes = new Forms()
      arms(cloth, toes, side)
      mesh(arm, toes.geometry(), paint(0.75))
      cloth.finish()
      limbs.push(pivot)
    }
  const { face, focus } = portrait(body, seed + 11, quality)
  const phase = opt.phase ?? 0.053
  // Follow the local tangent of the ground, including the tail. The
  // correction fades to zero before the shoulder so the lookout stays upright.
  const grade = opt.grade || [0, 0]
  if (grade[0] || grade[1]) {
    rump.traverse((m) => {
      if (!m.isMesh) return
      const g = m.geometry.attributes.position
      for (let i = 0; i < g.count; i++) {
        const y = g.getY(i)
        if (y < 57) g.setY(i, y + s(57, 12, y) * (g.getX(i) * grade[0] + g.getZ(i) * grade[1]))
      }
    })
  }
  if (!opt.noBase) {
    const marks = low ? [[0, -22, 162, 326]] : [[0, 0, 156, 133]]
    const tailSide = opt.tailSide ?? 1
    const pads = low
      ? [
          [33, -219],
          [61, -237],
          [91, -245],
          [109, -256],
        ]
      : [
          [36, -111],
          [68, -134],
          [104, -145],
          [132, -153],
        ]
    for (const [x, z] of pads) marks.push([tailSide * x, z, 60, 31])
    for (const k of sides) {
      marks.push([k * 24, low ? -80 - k * 7 : 12 + 6 * k, 41, 71])
      if (low) marks.push([k * 23, 56 + 11 * k, 39, 62])
    }
    shade(
      home,
      marks.map(([x, z, w, d]) => [
        x * unit,
        (3.7 + x * grade[0] + z * grade[1]) * unit,
        z * unit,
        w * unit,
        d * unit,
      ]),
      0.54,
    )
  }
  function pose(t) {
    t = t * (0.96 + 0.12 * sin(phase * 6)) + phase * 14.37
    const look = curve(
      t,
      14.37,
      [
        0, -0.08, 1.54, -0.17, 2.021, -0.94, 3.5, -0.94, 4.1, 0.23, 5.8, 0.29, 6.32, 0.798, 7.97, 0.798, 8.34,
        0.51, 9.77, 0.44, 10.46, -0.781, 12, -0.714, 12.58, 0.22, 14.37, -0.08,
      ],
    )
    const scan = look * (low ? 0.51 : 1) + 0.038 * sin(t * 2.552)
    const dig = event(t, 9.2, 2.94, 0.9, 1.739, 0.89)
    const check = event(t, 11.4, 5.54, 0.44, 1, 0.47)
    const breath = sin(t * 3.53) + 0.17 * cos(t * 5)
    const blink = event(t, 6.7, 3.85, 0.075, 0.026, 0.085) + event(t, 6.7, 6.1, 0.063, 0.029, 0.076)
    face.rotation.set(
      low ? 0.18 + dig * 0.53 + 0.049 * sin(t * 7) : -0.031 - 0.106 * check + 0.054 * sin(t * 1.47),
      scan,
      0.064 * cos(t * 1.39),
      'YXZ',
    )
    face.position.set(
      scan * (low ? 5.4 : 3.71),
      low ? 102 - 14 * dig + 0.91 * breath : 258 + 0.95 * breath,
      low ? 94 : 1.75 - scan * scan * 2.33,
    )
    focus(t, blink)
    rump.scale.set(1 + 0.013 * breath, 1 + 0.0026 * breath, 1)
    for (let j = 0; j < limbs.length; j++) {
      const paw = limbs[j]
      const lift = event(t, 11.47, 3.78 + j * 3.2, 0.53, 0.73, 0.47)
      paw.rotation.x = 0.021 * breath - 0.162 * lift
      paw.rotation.z = 0.014 * sin(t * 2.414 + j) - 0.041 * sides[j] * lift
    }
  }
  pose(0)
  return {
    name: 'meerkat',
    home,
    body,
    raw: body,
    w: (low ? 134 : 171) * unit,
    h: (low ? 121 : 281) * unit,
    d: (low ? 408 : 219) * unit,
    play(dt, t) {
      if (!opt.profile && opt.motion !== false) pose(t)
    },
  }
}
