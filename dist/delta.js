// Survey coordinates. X increases to the east, Z to the south. The third
// ordinate is the finished level of each junction, in metres above the quay.
export const HUB = 21
export const hamlets = [
  {
    name: ['赤土河谷', 'Ochre Valley', '赤土の谷'],
    en: 'Ochre Valley',
    ids: [0, 11, 12, 2, 1],
    tone: '#995023',
    place: [-155, 3],
    lead: 0,
  },
  {
    name: ['雪岭源流', 'Glacier Range', '雪嶺の水源'],
    en: 'Glacier Range',
    ids: [10, 8, 13, 14],
    tone: '#375f77',
    place: [-15, -141],
    lead: 8,
  },
  {
    name: ['云雾森林', 'Cloud Forest', '雲霧の森'],
    en: 'Cloud Forest',
    ids: [15, 3, 16, 4],
    tone: '#246047',
    place: [173, -72],
    lead: 3,
  },
  {
    name: ['百花温室', 'Living Gardens', '花と生きものの庭'],
    en: 'Living Gardens',
    ids: [17, 18, 5],
    tone: '#816135',
    place: [143, 60],
    lead: 5,
  },
  {
    name: ['河海之滨', 'River to Reef', '川から海へ'],
    en: 'River to Reef',
    ids: [9, 19, 6, 7, 20],
    tone: '#10616c',
    place: [-2, 135],
    lead: 6,
  },
]
export const circuit = hamlets.flatMap((d) => d.ids)
export const districtOf = (i) => hamlets.findIndex((d) => d.ids.includes(i))
export function code(i) {
  const k = districtOf(i)
  return k < 0 ? 'W' : String.fromCharCode(k + 65) + (hamlets[k].ids.indexOf(i) + 1)
}
// Keep the original visitor-centre URL in existing bookmarks.
export const publicId = (i) => (i === HUB ? 13 : i < 12 ? i + 1 : i + 2)
export const fromId = (n) => (n === 13 ? HUB : n < 13 ? n - 1 : n - 2)
export const junctions = {
  W: [0, 0, 0],
  A: [-55, 38, 0],
  B: [-129, 103, 0],
  C: [-220, 71, 0],
  D: [-243, -25, 2.4],
  E: [-170, -99, 2],
  F: [-113, -17, 0],
  G: [-101, -113, 5.6],
  I: [-47, -203, 10],
  J: [58, -190, 10],
  K: [83, -89, 5.6],
  L: [-19, -69, 3.4],
  M: [149, -171, 4.3],
  N: [244, -134, 2.2],
  P: [272, -36, 2.2],
  Q: [202, 29, 0],
  R: [103, -1, 0],
  S: [64, 80, 0],
  T: [154, 118, 0],
  U: [31, 78, 0],
  V: [70, 184, 0],
  X: [-5, 248, 0],
  Y: [-106, 224, 0],
  Z: [-64, 131, 0],
}
// Bends describe lateral offset and climb in each local frame. The halls have
// level floors. Open-air paths rise into the tree crowns and descend to hides.
const roads = [
  [
    'AB',
    [
      [-28, 3.4, 0.95],
      [-16, 2.9, 0.56],
      [-6, -0.37, 0.08],
      [4, 0.24, 0.04],
      [18, -0.97, 0.05],
      [30, 1.93, 0.69],
    ],
  ],
  [
    'EF',
    [
      [-26, 2.4, 1.5],
      [-17, -0.56, 0.89],
      [-3, -1.25, 0.3],
      [7, 2.22, 0.16],
      [22, -0.77, 0.08],
      [31, 0.65, 0.15],
    ],
  ],
  [
    'DE',
    [
      [-23, 0.4, 0.56],
      [-10, -1.06, 0.22],
      [1, 2.85, 0.34],
      [9, 0.91, 0.2],
      [24, -1.17, 0.08],
      [35, 2, 0],
    ],
  ],
  [
    'NP',
    [
      [-30, 1, 0.66],
      [-21, -0.4, 0.17],
      [-13, 0.45, 0.35],
      [-3, 3.95, 2.41],
      [9, 1.71, 3.12],
      [20, -0.29, 1.55],
      [28, 1.5, 0.76],
    ],
  ],
  ['QR'],
  ['TQ'],
  ['VX'],
  ['XY'],
  [
    'IJ',
    [
      [-31, -0.55, 0.49],
      [-23, -0.35, 0.07],
      [-10, 0.43, 0.14],
      [-2, 0.28, 0.13],
      [10, -0.46, 0.23],
      [22, 0.67, 0.4],
      [34, -0.22, 0.8],
    ],
  ],
  ['UA'],
  [
    'GI',
    [
      [-28, 1.78, 0.6],
      [-18, -0.72, 0.21],
      [-4, -0.56, 0.08],
      [5, 1.81, 0.24],
      [16, -1.04, 0.01],
      [25, 0.02, 0.38],
      [36, 3.47, 1.58],
    ],
  ],
  [
    'BC',
    [
      [-25, -0.52, 0.23],
      [-16, 1.74, 0.6],
      [-6, 3.37, 1.14],
      [7, 0.5, 0.39],
      [16, -0.87, 0.04],
      [29, 0.92, 0.11],
    ],
  ],
  [
    'CD',
    [
      [-34, 2.5, 0],
      [-19, 1.53, 0.53],
      [-5, -1.1, 0.72],
      [5, 1.8, 1.42],
      [17, -0.15, 1.98],
      [31, 2.58, 2.1],
    ],
  ],
  [
    'JK',
    [
      [-32, -0.7, 3.82],
      [-19, 2.67, 2.68],
      [-3, -0.9, 1.51],
      [10, 0.46, 0.76],
      [27, -0.5, 0.26],
      [35, 1.7, 0.84],
    ],
  ],
  [
    'KL',
    [
      [-34, -1.3, 1.95],
      [-26, 1.47, 1.44],
      [-17, 3.16, 1.82],
      [-3, -0.59, 0.57],
      [14, 0.18, 0.3],
      [23, 3.93, 0.22],
      [33, 2.56, 0.64],
    ],
  ],
  [
    'MN',
    [
      [-30, -0.13, 2.18],
      [-19, 3.8, 1.76],
      [-6, 2.8, 1.27],
      [4, -1.06, 1.32],
      [20, 2.41, 0.32],
      [34, -0.43, 0.21],
    ],
  ],
  [
    'PQ',
    [
      [-32, 0.32, 2.48],
      [-21, -0.86, 2.89],
      [-11, 1.21, 3.2],
      [0, 4.64, 2.37],
      [18, 0.07, 0.31],
      [27, -0.8, 0.19],
      [37, 2.41, 0.46],
    ],
  ],
  ['RS'],
  ['ST'],
  ['UV'],
  ['YZ'],
]
export const frames = roads.map(([ends, bends], i) => {
  const [a, b] = [...ends].map((k) => junctions[k])
  const [dx, dz] = [b[0] - a[0], b[1] - a[1]],
    len = Math.hypot(dx, dz),
    h = len / 2
  const x = (a[0] + b[0]) / 2,
    z = (a[1] + b[1]) / 2,
    y = Math.min(a[2], b[2])
  const sin = dz / len,
    cos = dx / len,
    angle = Math.atan2(dz, dx)
  return {
    id: i,
    ends,
    a,
    b,
    x,
    z,
    y,
    sin,
    cos,
    angle,
    h,
    bends,
    world(u, w, v = 0) {
      return [x + u * cos - w * sin, z + u * sin + w * cos, y + v]
    },
    local(X, Z) {
      return [(X - x) * cos + (Z - z) * sin, (Z - z) * cos - (X - x) * sin]
    },
  }
})
frames[HUB] = {
  id: HUB,
  sin: 0,
  cos: 1,
  x: 0,
  z: 0,
  y: 0,
  angle: 0,
  local: (x, z) => [x, z],
  world: (x, z, y = 0) => [x, z, y],
}
export const bearings = (i) => frames[i]?.angle || 0
export const isLand = (i) => !!frames[i]?.bends
export const isGallery = (i) => [4, 5, 17, 18].includes(i)
export const isSea = (i) => [6, 7, 9, 19, 20].includes(i)
const lerp = (a, b, t) => a + (b - a) * t
const limit = (t) => Math.min(1, Math.max(0, t))
const ease = (t) => limit(t) ** 2 * (3 - 2 * limit(t))
function cubic(a, b, c, d, t) {
  const u = t * t
  return b + 0.5 * ((c - a) * t + (2 * a - 5 * b + 4 * c - d) * u + (3 * b - a - 3 * c + d) * t * u)
}
export function sampleCurve(control, stride = 1.46) {
  const out = [control[0]]
  for (let j = 0; j < control.length - 1; j++) {
    const a = control[Math.max(0, j - 1)],
      b = control[j],
      c = control[j + 1],
      d = control[Math.min(control.length - 1, j + 2)]
    const steps = Math.max(2, Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / stride))
    for (let k = 1; k <= steps; k++) out.push(b.map((n, i) => cubic(a[i], n, c[i], d[i], k / steps)))
  }
  return out
}
export function lane(i, x) {
  const f = frames[i]
  if (isGallery(i)) {
    let z = 0
    for (let side of [-1, 1]) {
      const center = 16.75 * side
      if (Math.abs(x - center) < 13.42) z = side * 8.49 * ease((13.42 - Math.abs(x - center)) / 10.74)
    }
    return [x, z, 0]
  }
  if (!f.bends) return [x, 0, 0]
  const stops = [[-f.h, 0, f.a[2] - f.y], ...f.bends, [f.h, 0, f.b[2] - f.y]]
  for (let j = 1; j < stops.length; j++) {
    const [a, u, p] = stops[j - 1],
      [b, w, q] = stops[j]
    if (x <= b) {
      const t = ease((x - a) / (b - a))
      return [x, lerp(u, w, t), lerp(p, q, t)]
    }
  }
  return [x, 0, f.b[2] - f.y]
}
// Linear references along each link allow the same survey to drive paving,
// hit tests, path finding, the visitor map and the elevated navigation view.
export const links = [],
  paths = [],
  segments = [],
  lookouts = [],
  bridges = []
function way(id, points, r, zone, from, to, type = 'raised', features = {}) {
  let length = 0
  const path = { id, zone, points, r, from, to, type, ...features, parts: [] }
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1],
      b = points[i]
    const dx = b[0] - a[0],
      dz = b[1] - a[1],
      dd = dx * dx + dz * dz
    if (dd < 1e-8) continue
    const dist = Math.sqrt(dd + (a[2] - b[2]) ** 2)
    const part = { a, b, dx, dz, dd, dist, path, index: i - 1, at: length }
    path.parts.push(part)
    segments.push(part)
    length += dist
  }
  path.length = length
  links.push(path)
  return path
}
for (const f of frames.slice(0, HUB)) {
  const i = f.id
  const n = Math.ceil((2 * f.h) / 1.14),
    pts = []
  for (let j = 0; j <= n; j++) pts.push(f.world(...lane(i, f.h * ((2 * j) / n - 1))))
  const walk = f.bends ? 'ridge' : isGallery(i) ? 'glass' : 'sea'
  paths[i] = way('trail' + i, pts, f.bends ? 2.22 : isGallery(i) ? 2.36 : 1.98, i, ...f.ends, walk)
}
function join(keys, controls, type = 'bridge', radius = 1.91) {
  const [a, b] = keys
  const pts = sampleCurve([junctions[a], ...controls, junctions[b]])
  const p = way(keys, pts, radius, HUB, a, b, type)
  bridges.push(p)
}
join('WA', [
  [-19, 11, 0.45],
  [-31, 24, 1.24],
  [-45, 29, 0.5],
])
join('WL', [
  [-5, -22, 0.48],
  [-12, -41, 2.24],
])
join('WR', [
  [22, -3, 0.5],
  [39, -9, 1.51],
  [65, -8, 0.72],
  [81, -2, 0.39],
])
join('WU', [
  [9, 20, 0.33],
  [10, 44, 1.28],
  [25, 56, 0.71],
])
join(
  'FA',
  [
    [-104, 4, 0.54],
    [-89, 18, 0.81],
    [-71, 24, 0.35],
  ],
  'reed',
)
join(
  'FG',
  [
    [-107, -44, 2.37],
    [-113, -62, 4.31],
    [-108, -87, 5.31],
  ],
  'trestle',
)
join(
  'LG',
  [
    [-42, -74, 4.14],
    [-66, -95, 6.66],
    [-84, -96, 6.11],
  ],
  'pine',
)
join(
  'KM',
  [
    [96, -105, 6.72],
    [108, -128, 9.84],
    [120, -154, 7.52],
  ],
  'canopy',
)
join(
  'RK',
  [
    [101, -26, 4.38],
    [88, -52, 7.2],
    [86, -70, 6.31],
  ],
  'canopy',
)
join(
  'US',
  [
    [41, 77, 0.27],
    [52, 78, 0.224],
  ],
  'reed',
)
join(
  'ZA',
  [
    [-55, 106, 0.79],
    [-49, 79, 0.65],
    [-57, 56, 0.34],
  ],
  'reed',
)
// Extra walks leave and rejoin the main footway. Each is independent of
// the animal placement and has its own deck height, railings and vistas.
export const spurs = []
function spur(i, start, controls, end, type) {
  const f = frames[i]
  const raw = [lane(i, start), ...controls, lane(i, end)]
  const pts = sampleCurve(raw).map((c) => f.world(...c))
  const branch = way('spur' + i, pts, 1.59, i, null, null, type, { fork: [start, end] })
  spurs.push(branch)
}
spur(
  0,
  -28,
  [
    [-21, 11, 2.56],
    [-5, 15, 4.72],
    [9, 12, 3.44],
    [16, 5, 1.71],
  ],
  24,
  'hide',
)
spur(
  1,
  -19,
  [
    [-9, 7, 2],
    [7, 12, 3.63],
    [20, 9, 2.06],
  ],
  27,
  'reed',
)
spur(
  3,
  -29,
  [
    [-21, 10, 3.72],
    [-5, 17, 6.81],
    [12, 16, 6.97],
    [24, 9, 4.46],
  ],
  32,
  'canopy',
)
spur(
  10,
  -28,
  [
    [-21, 9, 2.92],
    [-10, 17, 4.3],
    [6, 15, 3.21],
    [15, 9, 1.57],
  ],
  22,
  'pine',
)
spur(
  12,
  -24,
  [
    [-12, 11, 2.24],
    [4, 12.4, 2.38],
    [17, 8, 2.12],
  ],
  26,
  'hide',
)
spur(
  14,
  -29,
  [
    [-14, 13, 4.63],
    [4, 13, 4.76],
    [19, 13, 3.7],
  ],
  32,
  'trestle',
)
spur(
  15,
  -28,
  [
    [-16, 13, 5.12],
    [5, 15, 5.84],
    [18, 10, 3.66],
  ],
  27,
  'canopy',
)
spur(
  16,
  -19,
  [
    [-4, 13, 5.24],
    [15, 13, 3.71],
  ],
  26,
  'reed',
)
for (const i of [4, 5, 17, 18]) {
  const f = frames[i]
  for (const side of [-1, 1]) {
    const start = 16.75 * side - 13.42,
      end = 16.75 * side + 13.42
    const pts = Array.from({ length: 40 }, (_, j) => {
      const [x, z] = lane(i, start + ((end - start) * j) / 39)
      return f.world(x, -z)
    })
    const branch = way('path' + i + '-' + side, pts, 2.371, i, null, null, 'court', { fork: [start, end] })
    spurs.push(branch)
  }
}
export function pointOn(path, d) {
  let part = path.parts.find((e) => e.at + e.dist >= d) || path.parts.at(-1)
  const t = limit((d - part.at) / part.dist)
  return part.a.map((a, i) => lerp(a, part.b[i], t))
}
export function atSegment(s, x, z) {
  const t = limit(((x - s.a[0]) * s.dx + (z - s.a[1]) * s.dz) / s.dd)
  const X = s.a[0] + s.dx * t,
    Z = s.a[1] + s.dz * t
  return {
    x: X,
    z: Z,
    h: lerp(s.a[2], s.b[2], t),
    dist: Math.hypot(x - X, z - Z),
    at: s.at + s.dist * t,
    part: s,
  }
}
const cell = 16,
  nearby = new Map()
const key = (x, z) => Math.floor(x / cell) * 127 + Math.floor(z / cell)
for (const s of segments) {
  const code = key(s.a[0], s.a[1])
  if (!nearby.has(code)) nearby.set(code, [])
  nearby.get(code).push(s)
}
export function projection(x, z, all = false) {
  let best = null,
    d = Infinity
  function compare(s) {
    const t = limit(((x - s.a[0]) * s.dx + (z - s.a[1]) * s.dz) / s.dd)
    const u = x - s.a[0] - s.dx * t,
      v = z - s.a[1] - s.dz * t
    const dd = u * u + v * v
    if (dd < d) {
      d = dd
      best = s
    }
  }
  if (!all) {
    const base = key(x, z)
    for (let a = -1; a <= 1; a++)
      for (let b = -1; b <= 1; b++) {
        const near = nearby.get(base + 127 * a + b)
        if (near) for (let s of near) compare(s)
      }
  } else for (let s of segments) compare(s)
  if (best) return atSegment(best, x, z)
}
export const walkMetres = Math.round(links.reduce((n, l) => n + l.length, 0))
// Radial bays of the information pavilion, clockwise from north.
export const posts = [1, 2, null, 3, null, null, 4, null, null, 0, null, null]

// Paving and first-person motion share the same approach to each landing.
export function deckLevel(path, at, height) {
  for (const [node, d] of [
    [path.from, at],
    [path.to, path.length - at],
  ]) {
    if (!node) continue
    const start = node === 'W' ? 16.95 : 4.33
    if (d < start + 4) height = lerp(junctions[node][2], height, ease((d - start) / 4))
  }
  return height
}
