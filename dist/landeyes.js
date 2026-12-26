import * as T from './three.module.min.js'
import { at, color, Forms } from './landforms.js'
import { contours } from './landsculpt.js'

// Original socket centres in measured body space. The azimuth of each
// head is independent of the body (several scans are looking sideways).
// radius / iris / gaze spread / head turn / left & right sockets / pupil
const eyes = {
  panda: [0.0132, 0x56391f, 34, 0, [-0.108, 0.499, 0.43], [0.108, 0.499, 0.43]],
  yak: [0.0097, 0x5c371e, 56, 0, [-0.157, 0.741, 0.406], [0.157, 0.741, 0.406], 0.43],
  rabbit: [0.0143, 0x50321d, 62, 0, [-0.161, 0.552, 0.433], [0.161, 0.552, 0.433]],
  deer: [0.0107, 0x704924, 72, 0, [-0.126, 0.714, 0.375], [0.126, 0.714, 0.375], 0.52],
  sheep: [0.0139, 0x977041, 71, 0, [-0.219, 0.823, 0.43], [0.219, 0.823, 0.43], 0.35],
  donkey: [0.0114, 0x5c391f, 71, 0, [-0.198, 0.803, 0.429], [0.198, 0.803, 0.429], 0.53],
  armadillo: [0.0074, 0x512d1a, 71, 0, [-0.141, 0.49, 0.449], [0.141, 0.49, 0.449]],
  hare: [0.0168, 0x402725, 72, 41, [-0.07964, 0.76004, 0.44296], [0.05882, 0.77048, 0.36964]],
  badger: [0.0068, 0x533624, 56, -20, [-0.219, 0.814, 0.416], [-0.066, 0.805, 0.447]],
  ferret: [0.0072, 0x371b14, 55, -5, [-0.358, 0.76, 0.443], [-0.177, 0.76, 0.45]],
  bobcat: [0.0085, 0x8c6b3f, 31, 104, [0.06016, 0.78342, 0.25579], [0.03606, 0.78754, 0.1891], 1.13],
  squirrel: [0.0079, 0x502e20, 60, 71, [0.21106, 0.50379, 0.18761], [0.27763, 0.55199, 0.11901]],
  cassowary: [0.0164, 0x9d602c, 73, 0, [-0.10303, 0.86778, 0.30871], [0.06744, 0.86778, 0.30871]],
  kookaburra: [0.0138, 0x644018, 42, 0, [-0.256, 0.89, 0.201], [0.218, 0.89, 0.201]],
  cockatoo: [0.0098, 0x482716, 65, 0, [-0.227, 0.733, 0.252], [0.227, 0.733, 0.252]],
  kingfisher: [0.0172, 0x4e301e, 74, 1, [-0.00932, 0.9277, 0.05966], [0.28755, 0.9277, 0.05642]],
  roller: [0.0115, 0x683b1b, 67, -46, [0.01341, 0.94492, 0.22459], [0.18348, 0.96409, 0.343]],
  peacock: [0.0047, 0x5f3d20, 69, 0, [-0.00593, 0.86352, 0.46363], [0.07214, 0.86352, 0.46363]],
  woodpecker: [0.0171, 0x8c7c75, 62, 6, [-0.32831, 0.95506, -0.22834], [-0.17562, 0.96128, -0.24647]],
  raven: [0.0102, 0x3e3027, 66, -2, [-0.165, 0.918, 0.371], [0.044, 0.917, 0.368]],
  goldeneagle: [0.011, 0x754925, 47, -64, [-0.05546, 0.90394, 0.40977], [0.00097, 0.88926, 0.49345]],
  barnowl: [0.0265, 0x391918, 24, 62, [-0.17228, 0.90043, 0.32896], [-0.1042, 0.90043, 0.21606]],
  turkeyvulture: [0.014, 0x50241d, 63, -35, [-0.02223, 0.9548, 0.33075], [0.10145, 0.97149, 0.38746]],
  goose: [0.0072, 0x493122, 69, -12, [-0.08749, 0.95275, 0.36713], [0.07104, 0.95507, 0.381]],
  tundraswan: [0.0062, 0x452a17, 74, 10, [-0.173, 0.929, 0.41], [-0.027, 0.935, 0.402]],
  redhead: [0.0113, 0xeab341, 74, -4, [-0.065, 0.939, 0.299], [0.163, 0.937, 0.307]],
  shoveler: [0.0102, 0xe4b249, 72, 8, [-0.149, 0.94, 0.322], [0.102, 0.952, 0.312]],
  shelduck: [0.0065, 0x4a2d15, 74, 8, [-0.05465, 0.89801, 0.39547], [-0.01353, 0.95304, 0.38864]],
  quail: [0.0108, 0x39211b, 66, 2, [-0.18849, 0.87526, 0.33829], [0.19352, 0.87688, 0.33571]],
}

// Project a landmark along the viewing direction onto its own side of the
// skin. Re-project after changes to skull proportions or the surface mesh.
export function shell(s, p, n, r) {
  const { samples: I, P } = s
  const ray = new T.Ray(p.clone().addScaledVector(n, 3 * r), n.clone().negate())
  const a = at(),
    b = at(),
    c = at(),
    q = at()
  let nearest = null,
    d = Infinity
  for (let i = 0; i < I.length; i += 3) {
    const j = I[i] * 3,
      k = I[i + 1] * 3,
      l = I[i + 2] * 3
    if (n.y === 0) {
      const y = p.y
      if ((P[j + 1] < y && P[k + 1] < y && P[l + 1] < y) || (P[j + 1] > y && P[k + 1] > y && P[l + 1] > y))
        continue
    }
    a.fromArray(P, j)
    b.fromArray(P, k)
    c.fromArray(P, l)
    if (!ray.intersectTriangle(a, b, c, false, q)) continue
    const gap = q.distanceToSquared(p)
    if (gap < d) {
      nearest = q.clone()
      d = gap
    }
  }
  return d < 9 * r * r ? nearest : null
}

export function ocular(s, id) {
  const recipe = eyes[id]
  if (!recipe) return null
  const [r, tone, spread, turn, left, right, pupil = 1] = recipe
  const iris = new Forms(),
    joint = []
  for (let side of [-1, 1]) {
    const yaw = ((turn + side * spread) * Math.PI) / 180
    const n = at(Math.sin(yaw), 0, Math.cos(yaw))
    const rot = new T.Euler(0, yaw, 0)
    const target = at(...(side < 0 ? left : right))
    contours[id]?.(target)
    target.multiply(s.size)
    const separate = ['deer', 'armadillo', 'sheep', 'donkey', 'rabbit', 'kookaburra'].includes(id)
    const p = separate ? target : shell(s, target, n, r)
    if (!p) continue
    p.addScaledVector(n, (separate ? -0.206 : -0.159) * r)
    const anchor = s.nearest(p)
    const wide = pupil < 0.7
    function place(x, y, z) {
      return at(x, y, z).applyEuler(rot).multiplyScalar(r).add(p)
    }
    function lens(z, w, h, d, c, x = 0, y = 0) {
      iris.ellipsoid(place(x, y, z), at(w, h, d).multiplyScalar(r), color(c), rot, 16, 10)
    }
    lens(-0.24, wide ? 1.237 : 1.04, wide ? 0.84 : 0.99, 0.64, 0x191310)
    lens(0.115, 0.841, wide ? 0.68 : 0.837, 0.352, tone)
    const black = pupil > 1 ? 0.457 : wide ? 0.79 : tone === 0xeab341 || tone === 0xe4b249 ? 0.515 : 0.677
    lens(0.266, black, black * pupil, 0.239, 0x080606)
    // Two small reflected points are readable at the closest viewing range.
    lens(0.478, 0.109, 0.118, 0.043, 0xf5eddb, -0.207, 0.236)
    lens(0.451, 0.047, 0.045, 0.02, 0xcacdd3, -0.03, 0.319)
    const path = []
    for (let i = 0; i < 9; i++) {
      const a = (i / 8) * Math.PI
      path.push(
        place(
          (wide ? 1.13 : 1) * Math.cos(a),
          (wide ? 0.71 : 0.87) * Math.sin(a) - 0.013,
          0.001 + 0.066 * Math.sin(a),
        ),
      )
    }
    iris.cord(
      path,
      path.map((p, j) => r * (0.042 + 0.092 * Math.sin((j / 8) * Math.PI))),
      color(0x34251e),
      6,
    )
    while (joint.length * 3 < iris.pos.length) joint.push(anchor)
  }
  return iris.pos.length ? s.project(iris, joint) : null
}
