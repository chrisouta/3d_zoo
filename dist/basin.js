// The watershed is shared by the terrain meshes, paths and planting plan.
import { smooth, mix, fb, rng } from './space.js'
import { HUB, junctions, sampleCurve, frames, projection, isLand, isGallery, isSea, paths } from './delta.js'
// The headstream splits below the upland lake and flows out through the estuary.
export const channels = [
  [
    [-68, -360, 14],
    [-99, -264, 10],
    [-87, -208, 8],
    [-19, -161, 14],
    [7, -127, 22],
    [-17, -103, 12],
    [-30, -56, 9],
    [-8, -25, 18],
    [3, 0, 35],
    [7, 34, 18],
    [18, 75, 9],
    [4, 116, 26],
    [20, 165, 31],
    [62, 201, 30],
    [79, 268, 59],
    [145, 412, 153],
  ],
  [
    [-32, -44, 8],
    [-78, -57, 8],
    [-118, -28, 7],
    [-143, -19, 16],
    [-179, 14, 19],
    [-151, 50, 10],
    [-92, 51, 8],
    [-63, 21, 9],
    [-23, 11, 14],
    [-5, 2, 25],
  ],
  [
    [5, -3, 23],
    [43, -7, 19],
    [70, -26, 12],
    [102, -47, 9],
    [133, -74, 15],
    [172, -74, 20],
    [206, -84, 10],
    [216, -128, 10],
    [202, -174, 9],
    [218, -265, 12],
  ],
  [
    [80, -36, 8],
    [75, -6, 9],
    [95, 28, 13],
    [137, 47, 18],
    [170, 79, 10],
    [204, 112, 21],
    [233, 185, 42],
    [327, 320, 130],
  ],
  [
    [3, 110, 16],
    [-25, 135, 13],
    [-71, 157, 13],
    [-122, 151, 28],
    [-161, 182, 33],
    [-182, 256, 57],
    [-216, 342, 111],
  ],
]
const riverGrid = new Map(),
  index = (x, z) => Math.floor(x / 24) * 100 + Math.floor(z / 24)
for (const river of channels) {
  const pts = sampleCurve(river, 8.14)
  for (let j = 1; j < pts.length; j++) {
    const [x, z, w] = pts[j - 1],
      p = pts[j],
      dx = p[0] - x,
      dz = p[1] - z
    const reach = Math.max(p[2], w) + 31
    const s = [x, z, w, dx, dz, p[2] - w, 1 / (dx * dx + dz * dz)]
    for (let a = Math.floor((x - reach) / 24); a <= Math.floor((x + reach) / 24); a++)
      for (let b = Math.floor((z - reach) / 24); b <= Math.floor((z + reach) / 24); b++) {
        const k = a * 100 + b
        if (!riverGrid.has(k)) riverGrid.set(k, [])
        riverGrid.get(k).push(s)
      }
  }
}
export function bank(x, z) {
  let d = 1e3
  const grid = riverGrid.get(index(x, z))
  if (grid)
    for (let a of grid) {
      const t = Math.min(1, Math.max(0, ((x - a[0]) * a[3] + (z - a[1]) * a[4]) * a[6]))
      const u = x - a[0] - t * a[3],
        v = z - a[1] - t * a[4]
      d = Math.min(d, Math.sqrt(u * u + v * v) - a[2] - a[5] * t)
    }
  return Math.min(
    d + 2.65,
    236 -
      z +
      0.11 * x +
      36 * Math.sin(x * 0.016) +
      28 * Math.cos(x * 0.024 + 1.22) +
      (fb(0.027 * x, z * 0.026) - 0.43) * 55,
    Math.hypot(x * 1.06, z) - 30,
  )
}
export function region(x, z) {
  if ((x < -94 && z > -116 && z < 148) || (x < -45 && z > -13 && z < 93)) return 0
  if (z < -55 && x < 97) return 1
  if (z < 4.8 && x > 59) return 2
  if (x > 96 && z < 158) return 3
  return 4
}
// Find the nearest active enclosure without scanning the rest of the valley.
const borders = new Map()
for (const f of frames.slice(0, HUB)) {
  for (let a = Math.floor((f.x - 92) / 24); a <= Math.floor((f.x + 92) / 24); a++)
    for (let b = Math.floor((f.z - 92) / 24); b <= Math.floor((f.z + 92) / 24); b++) {
      const k = a * 100 + b
      if (!borders.has(k)) borders.set(k, [])
      borders.get(k).push(f)
    }
}
export function blockAt(x, z) {
  let best,
    dd = Infinity
  const nearby = borders.get(index(x, z))
  if (nearby)
    for (const f of nearby) {
      const i = f.id,
        X = x - f.x,
        Z = z - f.z,
        u = X * f.cos + Z * f.sin,
        w = Z * f.cos - X * f.sin
      const land = !!f.bends,
        garden = isGallery(i)
      const dx = Math.max(0, Math.abs(u) - (land ? 32 : garden ? 30 : 34))
      const dz = land
        ? Math.max(
            w - ([0, 1, 3, 8, 10, 12, 13, 14, 15, 16].includes(i) ? (i === 13 ? 11 : 22) : 3),
            -w - 24,
            0,
          )
        : garden
          ? Math.max(0, Math.abs(w) - 14)
          : Math.max(w - 6, -w - 14, 0)
      const q = dx * dx + dz * dz
      if (q >= dd) continue
      best = { i, x: u, z: w, f }
      dd = q
    }
  if (best) best.distance = Math.sqrt(dd)
  return best
}
export const altitude = (x, z, parcel = blockAt(x, z), path = projection(x, z), edge = bank(x, z)) => {
  const low = fb(0.038 * x, 0.038 * z),
    mass = fb(0.013 * x + 11, 0.014 * z - 7),
    patch = fb(0.111 * x, 0.098 * z)
  const ridge = Math.max(0, -z - 170 - Math.abs(x - 2) * 0.157)
  const ice = smooth(0, 91, ridge)
  const hills = smooth(0.371, 0.899, mass * 0.69 + low * 0.31)
  let floor = -0.23 + (0.5 + 2.4 * low + 5.2 * hills) * smooth(0, 17, edge)
  floor += smooth(-53, -176, z) * smooth(167, 54, Math.abs(x - 4)) * (6 + 13 * hills + low * 9)
  floor += ice * (16 + 55 * low + patch * 9) + Math.max(0, 1.6 - Math.abs(x + 11) / 47) * 25 * ice
  floor += smooth(224, 383, Math.hypot(x, z)) * (4 + 23 * hills + 18 * patch)
  const water = clampBank(edge + (patch - 0.46) * 6.21 + smooth(0, 21, -z - 182) * 12)
  floor = mix(-3.81, floor, water)
  if (parcel) {
    const { f, distance: d, i, x: u, z: w } = parcel
    const inner = -0.36 + f.y
    let val = inner
    if (f.bends) val -= 0.62 * Math.max(smooth(-2, -6, w), smooth(2, 5, w))
    const blend = f.bends ? smooth(16, 1, d) : smooth(7.45, 0, d)
    floor = mix(floor, val, blend)
  }
  if (path) floor = Math.min(floor, path.h - 0.26 + Math.max(0, path.dist - path.part.path.r - 1.41) * 0.54)
  // Level the ground under the round refreshment plazas, including the edges between two trails.
  if (path && (path.at < 14 || path.at > path.part.path.length - 14)) {
    for (const key of ['B', 'K', 'N', 'S', 'X']) {
      const [a, b, y] = junctions[key]
      const d = Math.hypot(x - a, z - b)
      if (d < 10.5) floor = Math.min(floor, y - 0.44 + Math.max(0, d - 7.9) * 0.95)
    }
  }
  return floor
}
function clampBank(edge) {
  return smooth(-6.7, 3.3, edge)
}
