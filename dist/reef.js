import { reefFront, backwater } from './colonies.js'
import * as T from './three.module.min.js'
import {
  v,
  group,
  rng,
  time,
  clamp,
  TAU,
  PI,
  mix,
  smooth,
  geometry,
  mesh,
  fb,
  surface,
  instances,
  matrix,
  lite,
  shade,
  colorMap,
  noise,
  Build,
} from './space.js'
import { Nursery } from './garden.js'
import { underwater } from './caustic.js'

function thicket(b, r, center, size, mat, color, flat = false, level = 4) {
  const turn = r(0, TAU)
  function branch(p, dir, h, at) {
    let q = p.clone().addScaledVector(dir, h)
    b.pole(mat, p, q, Math.max(0.005 * size, h * (0.046 + 0.021 * at)), color)
    if (at <= 0) {
      b.ball(mat, q.x, q.y, q.z, 0.018 * size, 0.036 * size, 0.018 * size, color)
      return
    }
    const n = at === 2 && !flat ? 3 : 2
    for (let j = 0; j < n; j++) {
      let theta = flat ? turn + PI * j + r(-0.16, 0.16) : r(0, TAU)
      const spread = r(0.52, 1.44)
      let direction = dir
        .clone()
        .multiplyScalar(0.64)
        .add(v(spread * Math.cos(theta), r(-0.27, 0.74), spread * Math.sin(theta)))
        .normalize()
      if (direction.y < 0.08) direction.y += 0.3
      branch(q, direction, h * r(0.51, 0.81), at - 1)
    }
  }
  branch(center, v(0, 1, 0), size * 0.33, level)
}
const leafMats = new Map()
function seaGrass(root, places, r, fresh) {
  let p = [],
    c = [],
    u = [],
    ix = []
  const side = new T.Color()
  for (let [x, y, z, size] of places) {
    const count = lite ? 7 : 15
    const tone = fresh ? r(0.174, 0.31) : r(0.154, 0.352)
    for (let j = 0; j < count; j++) {
      let a = r(0, TAU),
        dx = Math.cos(a),
        dz = Math.sin(a),
        h = r(0.28, 1.13) * size,
        w = r(0.007, 0.03) * size,
        s = r(0.15, 0.91),
        twist = r(-1, 1)
      side.setHSL(tone + r(-0.015, 0.031), r(0.31, 0.66), r(0.17, 0.41))
      const n0 = p.length / 3
      for (let k = 0; k <= 7; k++) {
        let t = k / 7
        let rad = h * (Math.pow(t, 1.52) * s + 0.055),
          width = w * (1 - Math.pow(t, 2.12) * 0.993),
          curl = a + twist * 2 * t
        let X = x + dx * rad + Math.sin(4 * t + z) * t * 0.054 * h,
          Y = y + h * (t - 0.43 * s * t * t),
          Z = z + dz * rad
        p.push(
          X - Math.cos(curl) * width,
          Y,
          Z + Math.sin(curl) * width,
          X + Math.cos(curl) * width,
          Y,
          Z - Math.sin(curl) * width,
        )
        let g = t * 0.94 + 0.19
        c.push(side.r * g, side.g * g, side.b * g, side.r * g * 0.82, side.g * g * 0.86, side.b * g * 0.81)
        u.push(0, t, 1, t)
        if (k) {
          let m = n0 + k * 2
          ix.push(m - 2, m, m - 1, m, m + 1, m - 1)
        }
      }
    }
  }
  if (!ix.length) return
  let mat = leafMats.get(fresh)
  if (!mat) {
    mat = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide })
    mat.onBeforeCompile = (s) => {
      s.uniforms.uTime = time
      s.vertexShader =
        'uniform float uTime;\n' +
        s.vertexShader.replace(
          '#include <begin_vertex>',
          `
    #include <begin_vertex>
    transformed.x+=sin(position.x*1.7+position.y*1.9+uTime*.83+position.z)*.056*uv.y*uv.y;
   `,
        )
      s.fragmentShader = s.fragmentShader.replace(
        '#include <opaque_fragment>',
        'outgoingLight+=diffuseColor.rgb*.24;\n#include <opaque_fragment>',
      )
    }
    leafMats.set(fresh, mat)
  }
  mesh(root, geometry({ p, c, u, ix }), mat, 0, 0, 0, false, true)
}
function anemone(root, x, y, z, scale, r) {
  const p = [],
    u = [],
    c = [],
    ix = [],
    n = lite ? 7 : 10,
    m = lite ? 12 : 21,
    body = new T.Color()
  for (let a = 0; a < (lite ? 75 : 156); a++) {
    const angle = 2.39996 * a,
      radius = Math.sqrt(a / (lite ? 75 : 156))
    let dx = Math.cos(angle),
      dz = Math.sin(angle),
      len = r(0.52, 1.11)
    let n0 = p.length / 3
    for (let j = 0; j <= m; j++) {
      const t = 1 - Math.pow(1 - j / m, 1.56)
      let height = t * len,
        off = radius * (0.41 + 0.32 * t),
        cx = dx * off + 0.13 * Math.sin(angle + 3 * t) * t,
        cz = dz * off + 0.06 * Math.cos(t * 5 + dx * 3) * t
      let radius0 =
        (0.017 + 0.014 * smooth(0.71, 0.91, t)) *
        Math.sqrt(Math.max(0.002, 1 - Math.pow(Math.max(0, (t - 0.911) / 0.089), 2)))
      body.setHSL(0.93 + 0.132 * t, 0.473 + 0.162 * t, 0.129 + 0.373 * t)
      for (let q = 0; q < n; q++) {
        let a0 = (q * TAU) / n
        p.push(cx + Math.cos(a0) * radius0, height, cz + Math.sin(a0) * radius0)
        u.push(q / n, t)
        c.push(body.r, body.g, body.b)
        if (j) {
          let k = n0 + j * n + q,
            l = n0 + j * n + ((q + 1) % n)
          ix.push(k - n, k, l - n, l - n, k, l)
        }
      }
    }
  }
  const mat = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.34, side: T.DoubleSide })
  mat.onBeforeCompile = (s) => {
    s.uniforms.uTime = time
    s.vertexShader =
      'uniform float uTime;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        `
   #include <begin_vertex>
   transformed.x+=uv.y*.19*sin(1.45*uTime+position.z*2.3+position.y*2.);
   transformed.z+=uv.y*.11*cos(uTime*.8+position.x*1.91);
  `,
      )
  }
  mesh(root, geometry({ p, c, ix, u }), mat, x, y, z, false, true).scale.setScalar(scale)
}
export async function bottom(tank, spec, index) {
  const { w, h, d, fresh, deep, small, floor, id } = spec
  if (deep) return
  const r = rng(index * 1743 + 5908)
  const root = group(tank)
  const dim = Math.min(d, w),
    amp = small ? 0.036 : deep ? 1.3 : 0.36
  const height = (x, z) =>
    floor + amp * (fb(x * 0.72 + x / dim, z * 0.81 + z / dim) - 0.46) + smooth(0.17, 0.97, -z / d) * amp * 0.7
  const clay = new T.MeshStandardMaterial({
    map: colorMap(fresh ? 'pebbles' : 'sand_02.jpg'),
    color: fresh ? 0x657862 : 0xc4dad9,
    roughness: 0.94,
  })
  const p = [],
    u = [],
    ix = [],
    nx = small ? 31 : 104,
    nz = small ? 18 : 45
  for (let a = 0; a <= nz; a++)
    for (let j = 0; j <= nx; j++) {
      let x = w * (j / nx - 0.5),
        z = (-d * a) / nz
      p.push(x, height(x, z), z)
      u.push(x / (small ? 0.89 : 4), z / (small ? 0.89 : 4))
      let q = a * (nx + 1) + j
      if (j && a) ix.push(q - nx - 2, q - nx - 1, q - 1, q - 1, q - nx - 1, q)
    }
  mesh(root, geometry({ p, u, ix }), clay, 0, 0, 0, false, true)
  // Continue the substrate behind the glass plane when using the underwater lens.
  const extra = [],
    im = [],
    uv = []
  for (let j = 0; j <= nx; j++) {
    let x = w * (j / nx - 0.5)
    for (let k = 0; k <= 12; k++) {
      let z = (d * 1.71 * k) / 12
      extra.push(x, height(x, z), z)
      uv.push(x / (small ? 0.89 : 4), z / (small ? 0.89 : 4))
      let q = 13 * j + k
      if (j && k) im.push(q - 14, q - 13, q - 1, q - 1, q - 13, q)
    }
  }
  const sand = mesh(tank, geometry({ p: extra, u: uv, ix: im }), clay, 0, 0, 0, false, true)
  sand.userData.front = true
  if (id === 'jelly') {
    underwater(clay, false, 0.5, 1)
    return
  }
  const nursery = new Nursery(root),
    b = new Build(root),
    plants = []
  // Porous rock faces and coral skeletons break the sand line.
  const stems = new T.MeshStandardMaterial({ roughness: 0.71, map: colorMap('pebbles') })
  const rockBase = new T.MeshStandardMaterial({ roughness: 0.87, map: colorMap('aerial_grass_rock.jpg') })
  const colours = [0xdd7249, 0xefa377, 0xcaa5bd, 0xdd8c6a, 0xb89dcb, 0x75b2be, 0xe5bd7e]
  const benthic = ['limulus', 'kingcrab', 'aster', 'clam', 'jplobster', 'octopus', 'monkfish'].includes(id)
  const ledges = small ? 7 : deep ? 21 : lite ? 29 : fresh ? 37 : 69
  for (let j = 0; j < ledges; j++) {
    let x = r(-0.48, 0.48) * w,
      z = -d * r(fresh ? 0.47 : 0.34, 0.97)
    if (!small && !deep && j < 16) {
      x = (j / 15 - 0.5) * 0.95 * w
      z = -d * r(0.79, 0.976)
    }
    if (!small && !deep && j >= 16 && !fresh && j % 3 === 0) z = -d * r(0.103, 0.34)
    if (!small && !deep && !fresh && x > 4 && x < 23) z = -d * r(0.826, 0.965)
    let y = height(x, z),
      rad = small ? r(0.196, 0.425) : deep ? r(4, 10) : r(0.764, 2.84)
    let rise = rad * r(0.56, 1.27)
    if (!deep && -z > d * 0.67) {
      rise *= 1.66
      if (!small && j < 16) {
        rad = fresh ? r(1.92, 3.91) : r(2.9, 5.41)
        rise = rad * r(0.67, 1.18)
      }
      if (small) rise = r(0.34, 1.06)
    }
    if (!deep && !small && !fresh && x > 4 && x < 23) {
      rise = Math.min(rise, 1.98)
      rad = Math.min(rad, 2.43)
    }
    if (!deep && -z < d * 0.34) rise = Math.min(rise, 1.35)
    if (fresh && !small && -z < d * 0.56) rise = Math.min(rise, 1.126)
    if (small && Math.abs(x) < 1.016) z = -d * r(0.71, 0.95)
    if (small && j < 3) {
      x = (j % 2 ? 1 : -1) * w * 0.42
      z = -d * r(0.15, 0.83)
    }
    if (benthic && Math.abs(x) < 1.19) x = (j % 2 ? 1 : -1) * 1.43
    let color = new T.Color(0.57, 0.76, 0.81).multiplyScalar(r(0.6, 1))
    nursery.rock(
      j % 2 ? 'moss' : 'coast',
      x,
      y + rise * 0.33,
      z,
      rad * 1.53,
      rise,
      rad * 1.5,
      r(0, TAU),
      color,
      0.04,
      r(-0.29, 0.28),
      j % 2 ? j % 3 : 0,
      false,
    )
    if (!deep && !fresh) {
      let a = rad * r(0.66, 1.18)
      if (j % 4 !== 1)
        nursery.rock(
          j % 3 ? 'coralstone' : 'coralshelf',
          x,
          y + 0.724 * rise,
          z,
          a * 1.22,
          a * 0.836,
          a,
          r(0, TAU),
          new T.Color(r(0.86, 1.33), r(0.85, 1.18), r(0.81, 1.28)),
          0,
          0.05,
          0,
          false,
        )
      if ((j % 2 || small || -z < d * 0.49) && !benthic) {
        const c = new T.Color(colours[j % 7]).multiplyScalar(2.24)
        thicket(
          b,
          r,
          v(x + rad * 0.36, y + 0.56 * rise, z + rad * 0.261),
          rad * r(0.49, 0.83),
          stems,
          c,
          r() < 0.46,
          lite ? 2 : 3,
        )
      }
    }
    if (fresh || small) plants.push([x, y, z, (small ? 0.62 : 2.52) * r(0.52, 1.42)])
  }
  if (!deep) {
    const count = small ? 21 : fresh ? 343 : 74
    for (let j = 0; j < count; j++) {
      let x = r(-0.487, 0.487) * w,
        z = -r(0.07, 0.88) * d,
        y = height(x, z)
      if (j % 7 === 0 && !small && -z > d * 0.33) {
        nursery.rock(
          fresh ? 'trunk' : 'coralbranch',
          x,
          y + 0.27,
          z,
          r(1.13, 2.4),
          r(0.592, 1.26),
          r(0.96, 1.84),
          r(0, TAU),
          0xb9beb1,
          0.063,
          r(-0.25, 0.25),
          0,
          false,
        )
      }
      if (-z < 0.58 * d && small && Math.abs(x) < 0.71) continue
      if (!small && fresh && -z < 0.414 * d && (Math.abs(x - 8.76) < 1.83 || Math.abs(x + 22.6) < 3.27))
        continue
      if (!small && fresh && -z < d * 0.32) {
        plants.push([x, y - 0.054, z, r(0.09, 0.67)])
        continue
      }
      plants.push([x, y - 0.02, z, (small ? 0.71 : fresh ? 1.76 : 0.68) * r(0.45, 1.36)])
    }
    if (!fresh && !benthic && id !== 'leatherback') reefFront(root, height, nursery, index, small, floor)
    if (fresh && !small) backwater(root, height, nursery, index)
    const pebble = new T.DodecahedronGeometry(1, 0)
    for (let j = 0; j < (small ? 160 : 670); j++) {
      let x = r(-0.498, 0.498) * w,
        z = -d * r(0.002, 0.664),
        y = height(x, z),
        a = (small ? 0.026 : 0.072) * Math.pow(r(), 2.5) + 0.004
      b.add(
        pebble,
        rockBase,
        matrix(x, y, z, a * 1.7, a * r(0.46, 1), a, r(0, TAU), r(0, TAU)),
        new T.Color(r(0.48, 1.13), r(0.56, 1.21), r(0.53, 1.19)),
      )
    }
    seaGrass(root, benthic ? plants.filter((p) => Math.abs(p[0]) > 1.15) : plants, r, fresh)
    if (id === 'clown')
      for (let x of [-0.2, 0.139, 0.436, -0.48])
        anemone(root, x, floor + 0.01, -0.82 + r(-0.13, 0.11), r(0.394, 0.543), r)
    if (id === 'seahorse')
      seaGrass(
        root,
        Array.from({ length: 9 }, () => [r(-0.68, 0.68), floor, -r(0.59, 1.65), r(0.47, 1.04)]),
        r,
        false,
      )
  }
  b.finish(false, true)
  await nursery.finish()
  const copies = new Map()
  root.traverse((m) => {
    if (!m.material || m.material.userData.wet) return
    let src = m.material
    if (src === clay || src === stems || src === rockBase || src.vertexColors) {
      if (!src.isMeshLambertMaterial) underwater(src, fresh, small ? 0.48 : 1.23, small ? 2.6 : 0.62)
      return
    }
    if (!copies.has(src))
      copies.set(src, underwater(src.clone(), fresh, small ? 0.78 : 1.15, small ? 2.91 : 0.62))
    m.material = copies.get(src)
  })
}
