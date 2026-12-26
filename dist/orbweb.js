// The spider looks down the web. Keep the orb and the supporting twigs together
// in the same local coordinates as the specimen. Dimensions are proportional to a 24 mm female.
import * as T from './three.module.min.js'
import { tools, V, TAU } from './form.js'
export function addOrbWeb(body, size) {
  const F = tools(8571)
  const { group, tube, ball, skin, r } = F
  const brace = group(body)
  const k = size / 0.024
  const tilt = 0.958
  brace.scale.setScalar(k * 0.001)
  body.rotation.x = tilt
  body.position.y += 0.107 * k
  const wood = skin('#64442b', 0.78, 0.00032)
  const bark = skin('#896342', 0.74, 0.00027)
  const bud = skin('#7f9142', 0.64, 0.00024)
  const dewdrop = F.mat('#bee2db', { roughness: 0.21 })
  const lines = []
  const line = (p, q) => lines.push(...p.toArray(), ...q.toArray())
  const anchors = []
  // The feet rest near y=0. Upward in the exhibit is the -Z direction here.
  for (let s of [-1, 1]) {
    const base = [s * (95 + s * 8), 0, 107 / Math.sin(tilt) + 3]
    const lower = [s * 101, -1, 84 + s * 4]
    const flank = [s * 115, -0.7, 9 + s * 11]
    const crown = [s * (105 + s * 6), -1, -107 + s * 11]
    const end = [s * (109 + s * 9), -4, -126 + s * 8]
    tube(brace, wood, [base, lower, flank, crown, end], (u) => 5.6 - 4.08 * u, 30, 10)
    tube(brace, bark, [flank, [s * 128, 1, -23], [s * 142, 8, -66]], (u) => 3.4 - 2.62 * u, 17, 8)
    tube(
      brace,
      bark,
      [crown, [s * 89, 3, -119 + s * 9], [s * 73, 6, -146 + s * 9]],
      (u) => 2.5 - 1.87 * u,
      13,
      7,
    )
    for (const [x, y, z] of [lower, flank, crown]) {
      ball(brace, bark, [x, y, z], [4.1, 3.91, 6.68], [0, 0.26 * s, 0.13], 12)
      anchors.push(new V(x, y, z))
    }
    for (let j = 0; j < 3; j++) {
      let a = (j % 2 ? 1 : -1) * r(0.5, 1.14) * s
      let leaf = group(brace, [s * (74 + 7 * j), 5, -144 + 10 * j + s * 9], [r(-0.4, 0.1), a, 0])
      let l = r(12, 22)
      const geo = F.surface(12, 5, (t, u) => [
        l * 0.24 * (2 * u - 1) * Math.pow(Math.sin(t * Math.PI), 0.75),
        2.3 * Math.sin(t * Math.PI) - 0.84 * Math.abs(2 * u - 1),
        -t * l,
      ])
      bud.side = T.DoubleSide
      F.mesh(leaf, geo, bud)
      tube(
        leaf,
        bark,
        [
          [0, 0, 0],
          [0, 2.32, -l * 0.5],
          [0, 1.31, -l * 0.8],
        ],
        (u) => 0.295 - 0.199 * u,
        12,
        6,
      )
    }
  }
  const count = 31,
    turns = 24
  const dirs = [],
    rim = []
  const center = new V(-0.8, 0.18, -10.74)
  for (let j = 0; j < count; j++) {
    const a = ((j + r(-0.18, 0.18)) * TAU) / count
    let amp = 1 + 0.057 * Math.cos(3 * a - 1.1) + 0.024 * Math.sin(6 * a + 2)
    let p = new V(93 * Math.sin(a) * amp, r(-1.56, 0.24), 88 * Math.cos(a) * amp - 8)
    dirs.push(p)
    rim.push(center.clone().lerp(p, 1.07))
  }
  const pos = (j, u) => center.clone().lerp(dirs[j % count], u)
  for (let j = 0; j < count; j++) {
    const p = rim[j],
      q = rim[(j + 1) % count]
    line(center, p)
    line(p, q)
    if (j % 3 === 0) {
      let nearest = anchors.reduce((a, b) => (a.distanceToSquared(p) < b.distanceToSquared(p) ? a : b))
      line(p, nearest)
    }
  }
  for (let i = 0; i < turns; i++) {
    for (let j = 0; j < count; j++) {
      const f = (i + j / count) / (turns + 1)
      const start = 0.057 + 0.979 * f
      const end = 0.057 + 0.979 * (f + 1 / (count * (turns + 1)))
      const p = pos(j, start),
        q = pos(j + 1, end)
      const mid = p.clone().lerp(q, 0.5)
      mid.z += r(0.04, 0.79) * f
      mid.y -= r(0, 0.52) * f
      line(p, mid)
      line(mid, q)
      if (F.random() < 0.054 && f > 0.278) ball(brace, dewdrop, mid.toArray(), r(0.104, 0.414), [], 7)
    }
  }
  // Fine translucent silk stays one device pixel wide even on a distant view.
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(lines, 3))
  const silk = new T.LineSegments(
    geo,
    new T.LineBasicMaterial({ color: 0xf2d995, transparent: true, opacity: 0.31, depthWrite: false }),
  )
  F.combine(brace)
  brace.add(silk)
  return { w: 0.289 * k, h: 0.25 * k, d: 0.18 * k, at: [0, 0.123 * k, -0.002 * k] }
}
