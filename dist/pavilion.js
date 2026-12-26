import { posts } from './delta.js'
import * as T from './three.module.min.js'
import { v, PI, TAU, turn, group, shade, matrix, mesh, surface, geometry, Build, rng, lite } from './space.js'
import { panel, finishes } from './promenade.js'
import { Nursery } from './garden.js'

// Fine work in the rotunda is only needed as a visitor starts crossing the lake.
export async function pavilion(hub) {
  const b = new Build(hub),
    garden = new Nursery(hub),
    r = rng(813537)
  const { black, gold, iron, oak, white } = finishes()
  const upper = surface('travertine', 0xe7dec9, 1.66, 0.56, 0.11, 0.37)
  const blackstone = surface('terrazzo', 0x454736, 2.57, 0.534, 0.11, 0.33)
  const tile = surface('travertine', 0xe1cbaa, 1.88, 0.658, 0.012, 0.32)
  const earth = surface('leafgrass', 0x755e40, 1)
  const rose = surface('bronze', 0xf1c881, 0.93, 0.33, 0.52, 0.1)
  const p = [],
    u = [],
    c = [],
    ix = []
  // Jointed radial courses of limestone. Keep an open centre for the compass.
  for (let j = 0; j < 10; j++) {
    const n = j < 5 ? 48 : 72
    const inner = 3.592 + j * 1.324
    for (let k = 0; k < n; k++) {
      const color = new T.Color(1, 0.986, 0.924).multiplyScalar(r(0.824, 1.04))
      const m = p.length / 3
      for (let s = 0; s <= 4; s++) {
        let angle = (TAU * (k + (j % 2 === 0 ? 0.5 : 0) + 0.006 + s * 0.247)) / n
        for (let q = 0; q < 2; q++) {
          const radius = inner + q * 1.314,
            x = radius * Math.sin(angle),
            z = -radius * Math.cos(angle)
          p.push(x, 0.048, z)
          u.push(x, z)
          c.push(color.r, color.g, color.b)
        }
        let a = m + 2 * s
        if (s) ix.push(a - 2, a, a - 1, a - 1, a, a + 1)
      }
    }
  }
  const finish = tile.clone()
  finish.vertexColors = true
  mesh(hub, geometry({ p, u, c, ix }), finish, 0, 0, 0, false, true)
  const band = (rad, w, y, mat) => {
    let circle = mesh(hub, new T.RingGeometry(rad, rad + w, 192), mat, 0, y, 0, false, true)
    circle.rotation.x = -PI / 2
  }
  band(3.263, 0.299, 0.066, blackstone)
  band(3.285, 0.033, 0.07, rose)
  band(3.528, 0.033, 0.071, rose)
  band(4.6, 0.047, 0.054, iron)
  band(8.326, 0.12, 0.056, blackstone)
  band(8.35, 0.025, 0.061, rose)
  for (let j = 0; j < 120; j++) {
    let a = (j * TAU) / 120,
      L = j % 10 === 0 ? 0.32 : j % 5 === 0 ? 0.204 : 0.114
    let rad = 3.77 + 0.5 * L
    b.box(j % 10 === 0 ? gold : iron, rad * Math.sin(a), 0.057, -rad * Math.cos(a), 0.042, 0.012, L, -a)
  }
  const face = panel(
    hub,
    8.99,
    8.99,
    0,
    0.086,
    0,
    0,
    -PI / 2,
    (ctx, l) => {
      ctx.translate(512, 512)
      ctx.textAlign = 'center'
      ctx.font = 'bold 42px Marcellus,Georgia'
      for (let j = 0; j < 4; j++) {
        ctx.fillStyle = j ? '#18352f' : '#a54624'
        ctx.fillText('NESW'[j], 0, -467)
        ctx.rotate(PI / 2)
      }
    },
    null,
    false,
    1024,
  )
  face.material.transparent = true
  face.material.alphaTest = 0.52
  face.material.depthWrite = false
  const cone = new T.CylinderGeometry(0.412, 0.317, 1, 24)
  const disk = new T.CylinderGeometry(0.424, 0.424, 1, 24)
  for (let j = 0; j < 12; j++) {
    if (posts[j] == null) continue
    const a = (j + 0.5) * turn
    const point = (along, across, h) =>
      v(Math.sin(a) * along + Math.cos(a) * across, h, -Math.cos(a) * along + Math.sin(a) * across)
    for (let s of [-1, 1]) {
      let q = point(10.44, s * 1.04, 0),
        { x, z } = q
      b.add(cone, upper, matrix(x, 0.517, z, 1, 0.948, 1))
      b.add(disk, gold, matrix(x, 0.938, z, 1, 0.048, 1))
      b.add(disk, earth, matrix(x, 0.975, z, 0.924, 0.088, 0.924))
      b.add(disk, iron, matrix(x, 0.094, z, 0.872, 0.088, 0.872))
      garden.plant('pachira', x, 0.94, z, 0.91, r(0, TAU), 0xc2d29a, r(1.363, 2.16), 1, true)
      for (let k = 0; k < 4; k++) {
        let rot = (TAU * (k + r(-0.25, 0.25))) / 4
        garden.plant(
          'fern',
          x + 0.238 * Math.sin(rot),
          0.948,
          z + 0.238 * Math.cos(rot),
          r(0.66, 1.264),
          rot,
          0xd3dea7,
        )
      }
    }
    // Pendant light and bronze cage. Counter the repetition of angular steel ribs.
    const lit = point(9.75, 0, 3.88)
    b.pole(iron, point(9.75, 0, 3.561), point(9.75, 0, 3.618), 0.188)
    b.ball(gold, lit.x, 3.55, lit.z, 0.057, 0.1, 0.057)
    for (let k = 0; k < 5; k++) {
      let t = (TAU * k) / 5,
        d = v(Math.cos(t), 0, Math.sin(t)),
        previous
      for (let m = 0; m <= 8; m++) {
        let u = (m * PI) / 8
        let n = lit.clone().addScaledVector(d, 0.367 * Math.sin(u))
        n.y += 0.29 * Math.cos(u)
        if (previous) b.pole(gold, previous, n, 0.0146)
        previous = n
      }
    }
    const below = point(9.356, 0, 0)
    shade(hub, [[below.x, 0.067, below.z, 5.32, 2.448, -a]], 0.66)
    // Raised architraves frame each of the district panels.
    const frame = group(hub, below.x, 0, below.z, -a),
      casework = new Build(frame)
    casework.box(iron, 0, 2.56, 0, 2.88, 0.103, 0.38)
    casework.box(gold, 0, 2.625, 0, 2.87, 0.037, 0.38)
    casework.box(white, 0, 2.51, 0.141, 2.46, 0.014, 0.043)
    for (let s of [-1, 1]) {
      casework.box(oak, s * 1.366, 1.32, 0, 0.068, 2.41, 0.238)
      casework.box(gold, s * 1.362, 1.32, 0.127, 0.044, 2.37, 0.019)
    }
    casework.finish()
  }
  b.finish()
  await garden.finish()
}
