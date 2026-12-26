import { at, color, dice, Forms } from './landforms.js'

function crest(s, g, pin, r) {
  // Forward-curling sulphur feathers are narrow in front view, but visibly
  // fan apart when the cockatoo presents the side of its head.
  for (let i = 0; i < 24; i++) {
    const t = i / 23
    const x = r(-0.019, 0.019)
    const start = at(x, 0.766, r(0.157, 0.275)).multiply(s.size)
    const end = at(x * 1.35, 0.848 + 0.148 * Math.sin(t * 2.88) + r(-0.01, 0.01), 0.035 + t * 0.429).multiply(
      s.size,
    )
    const bend = at(r(-0.004, 0.004), 0.053 * t - 0.019, -0.044 - 0.023 * t)
    const n = at(i % 2 ? -1 : 1, 0.11, r(-0.33, 0.33)).normalize()
    g.vane(
      start,
      end,
      bend,
      n,
      r(0.017, 0.028),
      color(i % 6 ? 0xffed83 : 0xfff6ab, r(0.88, 1.15)),
      8 + (i % 4),
      9,
      0.096,
    )
  }
  for (let i = 0; i < 52; i++) {
    const a = (i / 52) * Math.PI * 2
    const start = at(0.174 * Math.sin(a), 0.738, 0.215 + 0.086 * Math.cos(a)).multiply(s.size)
    const end = at(0.073 * Math.sin(a), r(0.801, 0.856), 0.218 + 0.121 * Math.cos(a)).multiply(s.size)
    const n = at(Math.sin(a), 0.24, Math.cos(a)).normalize()
    g.vane(
      start,
      end,
      n.clone().multiplyScalar(0.016),
      n,
      0.023,
      color(0xfff6d2, r(0.88, 1.12)),
      4 + (i % 4),
      4,
      0.09,
    )
  }
}
function pileated(s, g, pin, r) {
  for (let i = 0; i < 119; i++) {
    const t = r(),
      u = r(-1, 1),
      x = -0.252 - 0.032 * t
    const base = at(x + 0.068 * u, 0.998 - 0.018 * u * u, -0.226 - t * 0.112).multiply(s.size)
    const end = at(
      -0.298 + 0.038 * u - 0.017 * t,
      0.987 - 0.019 * t - 0.013 * u * u,
      -0.39 - t * 0.113,
    ).multiply(s.size)
    const n = at(u * 1.22, 1, -0.15).normalize()
    g.vane(
      base,
      end,
      n.clone().multiplyScalar(0.016),
      n,
      0.021,
      color(i % 6 ? 0xc83a36 : 0xe65745, r(0.79, 1.27)),
      4 + (i % 4),
      5,
      0.14,
    )
  }
}
function fan(s, g, pin, r) {
  for (let i = 0; i < 21; i++) {
    const t = i / 20
    const start = at(0.031, 0.892, 0.449).multiply(s.size)
    const end = at(0.029 + r(-0.021, 0.021), 1 - 0.071 * (t - 0.5) ** 2, 0.424 + t * 0.044).multiply(s.size)
    const root = start.clone().lerp(end, 0.68)
    g.vane(
      root,
      end,
      at(0, 0.0007, 0),
      at(i % 2 ? -1 : 1, 0.11, 0.08),
      0.0042,
      color(i % 3 ? 0x0b6397 : 0x173877, r(0.8, 1.3)),
      8 + (i % 4),
      4,
      0.1,
    )
  }
}
function topknot(s, g, pin, r) {
  const root = at(0, 0.936, 0.391).multiply(s.size)
  for (let i = 0; i < 11; i++) {
    const x = r(-0.028, 0.028)
    const start = at(x, 0.932, 0.39).multiply(s.size)
    const end = at(x * 0.81, r(0.916, 0.946), r(0.484, 0.501)).multiply(s.size)
    g.vane(
      start,
      end,
      at(0, 0.0184, 0),
      at(i % 2 ? -1 : 1, 0.31, 0.16),
      0.011,
      color(0x302319, r(0.47, 1.01)),
      8 + (i % 4),
      9,
      0.08,
    )
  }
  pin(root)
}
function wing(s, g, pin, r) {
  for (let side of [-1, 1])
    for (let i = 0; i < 10; i++) {
      const t = i / 9
      const near = side < 0
      const x = 0.219 + 0.134 * t
      const z = -0.128 - 0.018 * t - (near ? 0.025 : 0)
      const start = at(side * x, near ? 0.483 - 0.078 * t : 0.748 + 0.004 * t, z).multiply(s.size)
      const tip = at(
        side * (0.266 + 0.233 * t),
        near ? 0.443 - 0.436 * t : 0.714 - 0.239 * t,
        (near ? -0.232 : -0.19) - 0.123 * t,
      ).multiply(s.size)
      const n = at(0.29 * side, 1, -0.38).normalize()
      g.vane(
        start,
        tip,
        at(side * 0.019, 0.017, 0),
        n,
        0.019,
        color(i % 2 ? 0x382d30 : 0x29242b, r(0.84, 1.18)),
        8 + (i % 4),
        7,
        0.13,
      )
    }
}
const birds = { cockatoo: crest, woodpecker: pileated, peacock: fan, quail: topknot, shelduck: wing }
export function plumage(s, id) {
  const fn = birds[id]
  if (!fn) return null
  const g = new Forms(),
    joint = []
  function pin(point) {
    const id = s.nearest(point)
    while (joint.length * 3 < g.pos.length) joint.push(id)
  }
  fn(s, g, pin, dice(714788))
  return s.project(g, joint)
}
