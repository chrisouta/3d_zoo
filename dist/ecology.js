// Vegetation and geology used at individual outdoor stops.
import * as T from './three.module.min.js'
import {
  v,
  TAU,
  PI,
  rng,
  fb,
  geometry,
  mix,
  surface,
  mesh,
  Build,
  matrix,
  lite,
  colorMap,
  time,
} from './space.js'
import { frames, projection } from './delta.js'
import { ranges } from './ranges.js'
import { Nursery } from './garden.js'
function windLeaves(root, seed) {
  const r = rng(seed),
    p = [],
    ix = [],
    u = [],
    c = []
  function leaf(point, angle, L, w, rise, curl, ink) {
    const ux = Math.sin(angle),
      uz = Math.cos(angle)
    const size = lite ? 3 : 5
    for (let j = 0; j <= size; j++) {
      let t = j / size,
        half = w * (0.043 + 0.957 * Math.sin(t * PI) ** 0.724)
      for (let side of [-1, 1]) {
        const s = side * half
        let x = point.x + ux * t * L + uz * s,
          z = point.z + uz * t * L - ux * s
        let y = point.y + rise * t - curl * t * t + s * 0.214
        const col = ink.clone().multiplyScalar(0.653 + 0.373 * t + 0.117 * side)
        p.push(x, y, z)
        c.push(col.r, col.g, col.b)
        u.push(t, side * 0.5 + 0.5)
      }
      if (j) {
        let a = p.length / 3 - 4
        ix.push(a, a + 1, a + 2, a + 1, a + 2, a + 3)
      }
    }
  }
  function ready() {
    if (!p.length) return
    const m = new T.MeshLambertMaterial({ side: T.DoubleSide, vertexColors: true })
    m.onBeforeCompile = (s) => {
      s.uniforms.breezeClock = time
      s.vertexShader =
        'uniform float breezeClock;\n' +
        s.vertexShader.replace(
          '#include <begin_vertex>',
          `
     #include <begin_vertex>
     float gust=sin(.71*breezeClock+.57*position.x+.87*position.z);
     transformed.x+=uv.x*uv.x*gust*.071;
     transformed.z+=uv.x*.038*cos(1.32*breezeClock+position.z);
    `,
        )
      s.fragmentShader = s.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
     outgoingLight+=diffuseColor.rgb*.176;
     #include <opaque_fragment>
    `,
      )
    }
    mesh(root, geometry({ p, ix, u, c }), m, 0, 0, 0, false, true)
  }
  return { leaf, ready }
}
function bamboo(root, b, nursery, x, z, ground, r, leaf) {
  const shoot = surface(null, 0x9da453, 0.883, 0.704)
  const knot = surface(null, 0x596428, 0.31, 0.767)
  const twig = surface(null, 0x67742a, 0.78)
  const count = lite ? 7 : 13
  for (let j = 0; j < count; j++) {
    const a = (j * TAU) / count,
      L = r(3.28, 7.37)
    const X = x + r(-0.784, 0.784),
      Z = z + r(-0.812, 0.852),
      y = ground(X, Z)
    const d = r(0.432, 1.25),
      w = r(0.029, 0.075)
    const point = (t) => v(X + Math.cos(a) * d * t, y + L * t - 0.127, Z + Math.sin(a) * d * t * t)
    const shade = new T.Color(1, r(0.83, 1.13), r(0.61, 1)).multiplyScalar(r(0.474, 1.051))
    b.pole(shoot, point(0), point(1), w, shade)
    const nodes = Math.floor(L / 0.517)
    for (let k = 0; k <= nodes; k++) {
      const t = k / nodes
      const q = point(t)
      q.z = Z + (q.z - Z) / Math.max(t, 0.001)
      b.pole(knot, q, q.clone().add(v(0, 0.024, 0)), w * 1.26, shade)
      if (t < 0.34 || k % 2 === 0) continue
      const phi = r(-0.91, 0.91) + a
      const spread = r(0.54, 1.103)
      const tip = q.clone().add(v(Math.cos(phi) * spread, r(0.124, 0.694), Math.sin(phi) * spread))
      b.pole(twig, q, tip, 0.013)
      for (let n = 0; n < (lite ? 5 : 9); n++) {
        const hue = new T.Color(n % 2 ? 0x869a35 : 0x9eb954).multiplyScalar(r(0.511, 1.318))
        const p = q.clone().lerp(tip, (n + 1) / 9)
        leaf(
          p,
          PI / 2 - phi + (n % 2 ? 1 : -1) * r(0.83, 1.31),
          r(0.176, 0.586),
          0.038,
          r(0.129, 0.41),
          r(0.244, 0.564),
          hue,
        )
      }
    }
  }
  nursery.plant('fern', x, ground(x, z), z, 1.61, r(0, TAU), 0xbdcd7a)
}
function sandstone(root, x, y, z, w, d, h, r) {
  const p = [],
    ix = [],
    u = [],
    c = []
  const n = 28,
    m = 23
  const rock = surface('sandstone', 0xfbb382, 3.211, 0.952, 0, 0.487).clone()
  rock.vertexColors = true
  for (let j = 0; j <= m; j++) {
    const t = j / m,
      wind = 0.812 + 0.281 * Math.cos(2.43 * t) + 0.073 * Math.sin(t * 19.391) - 0.163 * Math.sin(t * 4.48)
    const layer = 0.919 + 0.076 * Math.cos(j * 1.16) + 0.148 * Math.sin(j * 1.91)
    for (let k = 0; k <= n; k++) {
      const a = (k * TAU) / n,
        A = Math.sin(a),
        B = Math.cos(a)
      const r1 =
        wind *
        (j === m
          ? 0.017
          : j === m - 1
            ? 0.663
            : 1.009 + 0.076 * Math.sin(3 * a + 4 * t) + 0.061 * Math.cos(5 * a - 1.71 * t))
      const dx = Math.sign(A) * Math.abs(A) ** 0.623 * r1 * w + 0.19 * t * w,
        dz = Math.sign(B) * Math.abs(B) ** 0.778 * r1 * d
      p.push(x + dx, y + h * (t - 0.177 + 0.013 * Math.sin(3 * a + 8.853 * t)), z + dz)
      u.push(k * w * 0.23, (j * h) / m)
      const tone = new T.Color(j % 6 === 1 ? 0xd89b71 : j % 7 === 3 ? 0xe9b483 : 0xe6ae86)
      tone.multiplyScalar(layer * (0.731 + 0.479 * fb(dx * 0.49, dz * 0.314) + 0.137 * t))
      c.push(tone.r, tone.g, tone.b)
      const idx = p.length / 3 - 1
      if (k && j) ix.push(idx - n - 2, idx - n - 1, idx, idx - n - 2, idx, idx - 1)
    }
  }
  const shelf = mesh(root, geometry({ p, u, ix, c }), rock, 0, 0, 0, true, true)
}
function reeds(root, b, ground, r, leaf) {
  const stem = surface(null, 0x808438),
    head = surface('bark', 0x644829, 0.2)
  const f = frames[15]
  const birds = ranges[15]
  for (let [u0, w0, rx, rz] of [
    [13, -13, 10, 8],
    [2, 20, 19, 6],
    [-13, -19, 12, 7],
  ]) {
    for (let n = 0; n < 122; n++) {
      const a = r(0, TAU),
        u = u0 + rx * Math.cos(a) * r(0.811, 1.13),
        w = w0 + rz * Math.sin(a) * r(0.798, 1.11)
      const y = ground(u, w)
      if (y < -0.917 || y > -0.074 || birds.some((e) => Math.hypot(e.x - u, e.z - w) < 2.46)) continue
      const [x, z] = f.world(u, w)
      if (projection(x, z)?.dist < 3.94) continue
      for (let blade = 0; blade < (lite ? 6 : 13); blade++) {
        let X = u + r(-0.272, 0.272),
          Z = w + r(-0.245, 0.245)
        const base = v(X, y - 0.236, Z)
        const h = r(0.582, 1.886)
        const color = new T.Color([0xa8ad45, 0x6c7b33, 0x8b9738, 0xd9b457][blade % 4]).multiplyScalar(
          r(0.611, 1.341),
        )
        leaf(base, r(0, TAU), r(0.119, 0.531), r(0.008, 0.035), h, h * 0.174, color)
        if (!(blade % 8)) {
          const a = base.clone().add(v(0.01, h, 0.011))
          b.pole(stem, base, a, 0.008)
          b.pole(head, a, a.clone().add(v(0, 0.176, 0)), 0.017)
        }
      }
    }
  }
}
function flightRoost(b, tree, ground, r) {
  const bark = surface('bark_brown_02.jpg', 0x876446, 0.712)
  const cord = surface('bark', 0xa8956d, 0.247)
  const timber = surface('walnut', 0xa29371, 1.3)
  const posts = [
    [-29.3, -14.27, 6.6],
    [-12.32, -16, 8.6],
    [3, -12.233, 7.19],
    [15.4, -19.244, 10.714],
    [28.64, -15.4, 7.13],
  ]
  let prev = null
  for (let [x, z, h] of posts) {
    let q = ground(x, z)
    const tip = v(x, h, z)
    b.pole(bark, v(x, q - 0.71, z), tip, 0.264)
    for (let j = 0; j < 6; j++) {
      const theta = (TAU * j) / 6,
        p = v(x, h - r(1.45, 3.48), z)
      const u = p.clone().add(v(2.34 * Math.cos(theta), r(0.74, 2.419), 2.52 * Math.sin(theta)))
      b.pole(bark, p, u, 0.074)
      b.pole(bark, u, u.clone().add(v(r(0.41, 1.43), r(-0.43, 0.41), r(-0.5, 0.4))), 0.037)
    }
    if (prev) {
      let p = prev
      for (let j = 1; j <= 14; j++) {
        let u = prev.clone().lerp(tip, j / 14)
        u.y -= Math.sin((PI * j) / 14) * 1.23
        b.pole(cord, p, u, 0.034)
        p = u
      }
    }
    for (let d of [-1, 1]) {
      b.box(timber, x + d * 0.774, h - 0.58, z, 0.139, 0.11, 1.91)
    }
    for (let k = 0; k < 8; k++) b.box(timber, x, h - 0.46, z + (k - 3.5) * 0.245, 2.371, 0.084, 0.21)
    tree.plant('fern', x + 0.347, q - 0.11, z + 0.336, 1.83, r(0, TAU), 0xd3e5a7)
    tree.rock('trunk', x + 0.267, q + 0.591, z - 0.63, 1.28, 1.981, 1.172, r(0, TAU))
    prev = tip
  }
}
export function localHabitat(root, i, ground) {
  const b = new Build(root),
    tree = new Nursery(root),
    r = rng(101983 + i * 643)
  const { leaf, ready } = windLeaves(root, i * 266)
  if (i === 12) {
    for (let [x, z, w, d, h] of [
      [-31, -20, 5, 6, 8],
      [-26, -22, 6, 7, 12],
      [-20, -23, 4.75, 5.19, 6.51],
      [-9, -25, 7, 4, 5],
      [-2, -28, 9, 5, 7],
      [-0.74, -17, 4.1, 3.49, 16],
      [2, -16, 3, 3, 11.29],
      [-1, -15, 2.7, 2.4, 4.52],
      [16, -26, 6, 6, 6],
      [22, -24, 8, 6, 12],
      [23, -10, 4, 4, 5.1],
      [28, -16, 4.614, 6, 9.64],
    ]) {
      sandstone(root, x, ground(x, z), z, w, d, h, r)
    }
    for (let [x, z] of [
      [-10, 20],
      [9, 20],
      [-19, -10],
      [9, -8],
    ]) {
      tree.rock('trunk', x + 0.713, ground(x, z) + 0.319, z + 0.71, 2.917, 0.935, 1.416, 0.623, 0xf6bb93)
    }
  }
  if (i === 13) {
    for (let [x, z] of [
      [-13, -16],
      [-9, -17],
      [-4.2, -17],
      [-14, -12],
      [-2, -10],
      [-3.38, -14],
      [-13, -10],
      [-19, 9],
      [12, 9],
    ]) {
      bamboo(root, b, tree, x, z, ground, r, leaf)
    }
    const bambooMat = surface(null, 0x849638)
    for (let k = 0; k < 14; k++) {
      const p = v(-9 + r(-0.51, 0.84), 0, -7 + r(-0.35, 0.19))
      p.y = ground(p.x, p.z)
      b.pole(bambooMat, p, p.clone().add(v(r(0.41, 1.51), 0.073, r(-0.7, 0.52))), 0.021)
    }
  }
  if (i === 14) {
    for (let [x, z] of [
      [-32, -9],
      [-28, -14],
      [-17, -16],
      [-14.4, -11.4],
      [3, -9],
      [9.47, -13.17],
      [17.56, -16],
      [30, -13],
    ]) {
      const h = ground(x, z)
      tree.plant('cedar', x, h - 0.17, z, 0.91, r(0, TAU), 0x9ba59a, 1.611)
      tree.plant('fern', x + 0.6, h - 0.024, z + 0.22, 2, r(0, TAU))
      tree.rock('trunk', x, h + 0.239, z - 1.27, 4.331, 0.81, 2.1, 0.5)
    }
  }
  if (i === 15) reeds(root, b, ground, r, leaf)
  if (i === 16) flightRoost(b, tree, ground, r)
  ready()
  b.finish()
  return tree.finish()
}
