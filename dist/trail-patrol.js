import { bridges, deckLevel, sampleCurve } from './delta.js'

// Distances follow the walker's actual lane, including the rise of each span.
// Rows contain [east, south, height, outward-east, outward-south]. A companion
// can use the same distance with a positive offset and stay abreast on bends.
export function route(id, role, control) {
  const rows = sampleCurve(control, 0.39)
  const stations = [0]
  for (let i = 1; i < rows.length; i++) {
    const a = rows[i - 1],
      b = rows[i]
    stations.push(stations[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]))
  }
  const length = stations.at(-1)
  function at(s, across = 0) {
    const d = Math.max(0, Math.min(length, s))
    let i = 0,
      j = rows.length - 1
    while (j - i > 1) {
      const k = (i + j) >> 1
      if (stations[k] < d) i = k
      else j = k
    }
    const a = rows[i],
      b = rows[j]
    const fraction = (d - stations[i]) / (stations[j] - stations[i])
    const value = (k) => a[k] + (b[k] - a[k]) * fraction
    return { x: value(0) + across * value(3), y: value(2), z: value(1) + across * value(4) }
  }
  return { id, role, length, at }
}

// Use the same transverse sections as walkways.js. Stop before the rail ends,
// signage and counter queues at each landing. Split the two longest spans
// into separate beats with room for both people to turn around.
const patrolSide = { WA: -1, WL: 1, WR: -1, WU: 1, FA: 1, FG: -1, LG: 1, KM: -1, RK: -1, US: 1, ZA: 1 }
const wardens = new Set(['WA', 'WU', 'FG', 'KM', 'US'])
function crossing(path) {
  const { id, points, length } = path
  const side = patrolSide[id]
  const role = wardens.has(id) ? 'ranger' : 'walker'
  const start = path.from === 'W' ? 21.3 : 8.6
  const end = length - 8.6
  function section(name, job, lo, hi) {
    const rows = []
    for (const { index, at } of path.parts) {
      if (at < lo || at > hi) continue
      const a = points[index - 1],
        b = points[index + 1]
      const [x, z, y] = points[index]
      const factor = side / Math.hypot(b[0] - a[0], b[1] - a[1])
      const nx = (a[1] - b[1]) * factor,
        nz = (b[0] - a[0]) * factor
      rows.push([x + nx * 0.74, z + nz * 0.74, deckLevel(path, at, y), nx, nz])
    }
    return route(name, job, rows)
  }
  if (length <= 100) return [section(id, role, start, end)]
  const mid = (start + end) / 2
  return [
    section(id, role, start, mid - 1.8),
    section(id + '-2', role === 'ranger' ? 'walker' : 'ranger', mid + 1.8, end),
  ]
}

// The ring between the compass and the district panels is paved at 48 mm.
// Leave the north-west sector clear for the drinks counter and café seating.
function pavilion(id, role, bearings) {
  return route(
    id,
    role,
    bearings.map(([degrees, radius]) => {
      const angle = (degrees * Math.PI) / 180
      const x = Math.sin(angle),
        z = -Math.cos(angle)
      return [x * radius, z * radius, 0.048, x, z]
    }),
  )
}
export const patrols = [
  pavilion('W-north', 'ranger', [
    [-20, 7.12],
    [-11, 6.14],
    [0, 5.33],
    [15, 4.98],
    [31, 5.18],
  ]),
  pavilion('W-east', 'walker', [
    [52, 6.75],
    [79, 6.23],
    [102, 6.05],
    [129, 6.2],
    [155, 6.93],
  ]),
  ...bridges.flatMap(crossing),
]
