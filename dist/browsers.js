// Neck pivots and skin masks for the grassland animals. Positive pitch drops
// the muzzle. The two scans facing -Z keep their original exhibit facing.
import { smooth as s } from './space.js'
import { sculpt, curve, event, clock } from './articulate.js'
const { abs, sin, cos } = Math
const perch = (z, y, x = 0) => [x, y, z]

// Withers, poll, muzzle mask, ear plane and tail root, measured independently.
// Tail -1 means the mesh has a short tuft that should stay with the rump.
const build = {
  buffalo: {
    base: [0.117, 0.616],
    poll: [0.277, 0.513],
    band: [0.12, 0.277],
    low: [0.15, 0.42],
    tail: [0.386, 0.641],
  },
  gazelle: {
    base: [0.123, 0.526],
    poll: [0.356, 0.722],
    band: [0.083, 0.326],
    low: [0.416, 0.563],
    ear: [0.294, 0.734, 0.179],
    tail: [0.421, 0.589],
  },
  zebra: {
    base: [0.139, 0.62],
    poll: [0.331, 0.841],
    band: [0.084, 0.326],
    low: [0.35, 0.603],
    ear: [0.36, 0.884, 0.081],
    tail: [0.273, 0.713],
  },
  rhino: {
    base: [0.109, 0.612],
    poll: [0.26, 0.621],
    band: [0.065, 0.271],
    low: [0.324, 0.557],
    ear: [0.23, 0.765, 0.171],
  },
  wildebeest: {
    base: [0.063, 0.653],
    poll: [0.257, 0.655],
    band: [0.04, 0.259],
    low: [0.3, 0.51],
    tail: [0.412, 0.752],
  },
  moose: { base: [0.063, 0.714], poll: [0.277, 0.696], band: [0.081, 0.241], low: [0.425, 0.61] },
  hog: {
    base: [0.152, 0.627],
    poll: [0.296, 0.71],
    band: [0.121, 0.302],
    low: [0.32, 0.505],
    ear: [0.3, 0.816, 0.172],
    tail: [0.337, 0.696],
  },
  bison: {
    base: [0.08, 0.61],
    poll: [0.31, 0.482],
    band: [0.058, 0.29],
    low: [0.23, 0.42],
    tail: [0.439, 0.671],
    reverse: true,
  },
  dromedary: {
    base: [0.097, 0.572],
    poll: [0.337, 0.822],
    band: [0.046, 0.316],
    low: [0.394, 0.546],
    ear: [0.353, 0.903, 0.157],
    tail: [0.407, 0.711],
  },
  dc: {
    base: [0.087, 0.693],
    poll: [0.342, 0.763],
    band: [0.035, 0.308],
    low: [0.416, 0.625],
    tail: [0.375, 0.817],
  },
  hippo: { base: [0.113, 0.601], poll: [0.28, 0.65], band: [0.079, 0.275], low: [0.28, 0.453] },
  hippo2: {
    base: [0.113, 0.53],
    poll: [0.314, 0.511],
    band: [0.093, 0.326],
    low: [0.197, 0.423],
    ear: [0.238, 0.623, 0.142],
  },
}

// Timelines describe a complete bout, including the recovery and a rest.
// Look, lower, side tilt and mastication are deliberately not phase locked.
const routines = {
  buffalo(t) {
    const scrape = event(t, 13.7, 2.1, 1.19, 1.18, 1.32)
    const toss = event(t, 13.7, 6.14, 0.42, 0.31, 1.02)
    return [
      0.176 * curve(t, 13.7, [0, 0, 1.9, -1, 3.8, -1, 5.75, 0.31, 7.3, 0.31, 9.12, 1, 11, 1, 13.7, 0]),
      0.126 * scrape - 0.254 * toss - 0.06,
      0.063 * scrape * sin(6.7 * t) - 0.049 * toss,
      toss,
    ]
  },
  gazelle(t) {
    const listen = event(t, 9.75, 1.05, 0.37, 2.21, 0.84)
    const sniff = event(t, 9.75, 5.12, 0.94, 1.2, 1.31)
    return [
      curve(
        t,
        9.75,
        [
          0, 0.02, 1.5, 0.02, 2.1, -0.369, 3.72, -0.369, 4.52, 0.184, 6.72, 0.184, 7.5, 0.349, 8.38, 0.349,
          9.75, 0.02,
        ],
      ),
      -0.157 * listen + (0.246 + 0.035 * sin(11 * t)) * sniff,
      0.073 * listen,
      0.43 * sniff,
    ]
  },
  zebra(t) {
    const grass = event(t, 17.4, 0.95, 2.07, 3.62, 2.35)
    const headshake = event(t, 17.4, 11.59, 0.36, 0.24, 0.62) * sin(t * 12.1)
    return [
      curve(
        t,
        17.4,
        [
          0, 0.102, 2.97, -0.057, 6.4, 0.085, 9.55, -0.273, 11.6, -0.273, 14.4, 0.23, 15.43, 0.23, 17.4,
          0.102,
        ],
      ) +
        0.084 * headshake,
      grass * (0.767 + 0.026 * sin(4 * t)) - 0.078 * headshake,
      0.113 * headshake,
      grass + 0.38,
    ]
  },
  rhino(t) {
    const taste = event(t, 16.3, 1.16, 2.58, 4.01, 2.64)
    const lift = event(t, 16.3, 11.6, 0.97, 0.65, 1.37)
    return [
      curve(t, 16.3, [0, 0, 4, 0.186, 6.7, -0.147, 8, -0.147, 12.7, 0.089, 14, 0.089, 16.3, 0]),
      taste * (0.311 + 0.024 * sin(t * 3.35)) - 0.133 * lift,
      0.052 * taste * sin(t * 1.52),
      taste,
    ]
  },
  wildebeest(t) {
    const graze = event(t, 15.84, 3.1, 1.37, 5.03, 1.85)
    const sweep = event(t, 15.84, 0.39, 0.45, 0.71, 0.67)
    return [
      curve(
        t,
        15.84,
        [
          0, -0.071, 2, 0.176, 3.1, 0.176, 4.73, 0.076, 8.83, -0.158, 11.32, -0.158, 13.6, 0.186, 15.84,
          -0.071,
        ],
      ) +
        0.107 * sweep * sin(7 * t),
      0.456 * graze - 0.11 * sweep,
      0.099 * sweep,
      0.6 + graze * 0.4,
    ]
  },
  moose(t) {
    const lift = event(t, 19.5, 1.06, 2.42, 4, 2.15),
      feed = event(t, 19.5, 10.5, 2.41, 2.15, 3.26)
    return [
      curve(
        t,
        19.5,
        [0, -0.025, 2.85, 0.052, 5.72, 0.273, 7, 0.273, 10.76, -0.133, 14, -0.133, 17, 0.025, 19.5, -0.025],
      ),
      -0.197 * lift + 0.296 * feed,
      0.069 * sin(0.848 * t) * lift,
      0.18 + 0.78 * feed,
    ]
  },
  hog(t) {
    const dig = event(t, 11.35, 0.57, 1.19, 3.41, 1.27),
      flick = event(t, 11.35, 6.88, 0.18, 0.07, 0.45)
    return [
      curve(t, 11.35, [0, 0, 1.9, -0.147, 4.28, 0.202, 5.79, 0.084, 7.77, -0.331, 9.56, -0.331, 11.35, 0]),
      (0.345 + 0.054 * sin(5.58 * t)) * dig - 0.19 * flick,
      0.091 * dig * cos(t * 4.3),
      dig,
    ]
  },
  bison(t) {
    const heave = event(t, 16.81, 2.2, 1.47, 2.2, 1.69),
      sweep = event(t, 16.81, 9, 0.96, 2.44, 1.45)
    return [
      0.201 * heave + 0.151 * sweep * sin(1.79 * t) - 0.048,
      -0.211 * heave + 0.148 * sweep,
      0.063 * heave - 0.053 * sweep,
      0.54 + 0.31 * sweep,
    ]
  },
  dromedary(t) {
    const reach = event(t, 21.3, 3.4, 2.54, 3.71, 2.37)
    return [
      curve(
        t,
        21.3,
        [0, 0.02, 2, 0.261, 3.5, 0.261, 6, 0.037, 10.8, -0.267, 14.81, -0.267, 16.3, -0.074, 21.3, 0.02],
      ),
      0.52 * reach - 0.089 * event(t, 21.3, 13.11, 1.78, 1.26, 1.43),
      -0.075 * reach,
      1 - 0.77 * reach,
    ]
  },
  dc(t) {
    const lift = event(t, 13.56, 0.7, 1.32, 2.9, 1.47)
    return [
      -0.259 * lift + 0.189 * event(t, 13.56, 7.3, 0.63, 2.54, 0.87),
      -0.27 * lift + 0.088 * sin(1.67 * t) * lift,
      0.11 * lift,
      0.5,
    ]
  },
  hippo(t) {
    const yawn = event(t, 23.2, 2.4, 2.22, 2.92, 2.6)
    return [0.122 * sin(0.435 * t), 0.236 - 0.263 * yawn, 0.035 * sin(0.94 * t), 1 - yawn]
  },
  hippo2(t) {
    const inspect = event(t, 17.21, 0.26, 2.35, 3.48, 2.67)
    return [0.224 * inspect - 0.043, -0.232 * inspect + 0.019 * cos(1.7 * t), -0.055 * inspect, 0.73]
  },
}
function feeder(r) {
  const n = r.name,
    spec = build[n],
    dir = spec.reverse ? -1 : 1
  const { base, poll, band, low, ear, tail } = spec
  const local = clock(r.phase, 17.39)
  const heavy = ['hippo', 'hippo2', 'rhino', 'bison', 'moose'].includes(n)
  const chewRate =
    {
      zebra: 5.82,
      dromedary: 4.63,
      dc: 5.41,
      gazelle: 7.89,
      buffalo: 4.91,
      wildebeest: 5.45,
      moose: 4.18,
      hog: 6.48,
    }[n] || 3.98
  return sculpt(r, (add, b) => {
    // When a muzzle hangs below the knees its weight follows the
    // skull. Keep the line of influence clear of the supporting legs.
    const high = (x, y, z) => {
      const distal =
        n === 'hippo2'
          ? s(0.214, 0.304, z)
          : n === 'buffalo'
            ? s(0.204, 0.277, z)
            : n === 'moose'
              ? s(0.291, 0.364, z)
              : s(0.182, 0.269, dir * z)
      return Math.max(s(...low, y), distal)
    }
    const front = (y, z) => dir * z + (n === 'moose' ? 0.36 : 0.138) * (y - 0.58)
    add('flank', perch(-0.059, 0.436), (x, y, z) => s(0.214, 0.55, y) * s(0.32, 0.048, abs(z)))
    add('withers', perch(dir * base[0], base[1]), (x, y, z) => s(...band, front(y, z)) * high(x, y, z))
    add(
      'poll',
      perch(dir * poll[0], poll[1]),
      (x, y, z) => s(poll[0] - 0.093, poll[0] + 0.052, front(y, z)) * high(x, y, z),
      'withers',
    )
    if (n === 'hippo') {
      add('jaw', perch(0.324, 0.653), (x, y, z) => s(0.31, 0.413, z) * s(0.726, 0.55, y), 'poll')
    }
    if (tail) {
      const lock = (x, y, z) => {
        let mask = s(tail[0] - 0.011, tail[0] + 0.064, -dir * z) * s(tail[1] + 0.06, tail[1] - 0.116, y)
        if (n === 'wildebeest') mask *= s(0.38, 0.46, y)
        else if (n === 'buffalo') mask *= s(-0.111, 0.012, x) * s(0.23, 0.31, y)
        else if (n === 'zebra') mask *= s(0.192, 0.091, abs(x)) * s(0.31, 0.41, y)
        else if (n === 'dromedary') mask *= s(0.202, 0.11, abs(x)) * s(0.33, 0.41, y)
        else if (n === 'gazelle' || n === 'hog') mask *= s(0.26, 0.373, y)
        else mask *= s(0.34, 0.459, y)
        return mask
      }
      add(
        'switch',
        perch(-dir * tail[0], tail[1]),
        (x, y, z) => lock(x, y, z) * (n === 'zebra' ? 1 : s(0.06, 0.274, y)),
      )
      add(
        'tuft',
        perch(-dir * (tail[0] + 0.065), tail[1] - 0.2),
        (x, y, z) =>
          lock(x, y, z) * s(0.4, 0.13, y) * s(0.488, 0.374, abs(x)) * (n === 'zebra' ? 1 : s(0.05, 0.21, y)),
        'switch',
      )
    }
    if (n === 'buffalo') {
      add('hoof', [-0.191, 0.335, 0.203], (x, y, z, mesh, j) =>
        j > 1780 ? s(-0.033, -0.126, x) * s(0.411, 0.159, y) * s(0.141, 0.212, z) : 0,
      )
    }
    if (ear)
      for (const side of [-1, 1]) {
        add(
          'ear' + side,
          perch(ear[0], ear[1], side * ear[2]),
          (x, y, z) =>
            s(ear[1], ear[1] + 0.091, y) *
            s(ear[2] - 0.056, ear[2] + 0.025, x * side) *
            s(0.14, 0.047, abs(z - ear[0])),
          'poll',
        )
      }
    return (dt, time) => {
      const t = local(time)
      const [look, dip, tilt, chew] = routines[n](t)
      const breath = sin((heavy ? 1.18 : 1.75) * t + 0.27 * sin(t * 0.71))
      const bite = chew * cos(chewRate * t + 0.36 * sin(t * 1.91))
      b.flank.scale.set(1 + 0.016 * breath, 1 + 0.012 * breath, 1)
      b.withers.rotation.set(dir * (dip * 0.72 + 0.008 * breath), look * 0.54, tilt * 0.21)
      b.poll.rotation.set(dir * (dip * 0.28 + 0.018 * bite), look * 0.46 + 0.008 * bite, tilt * 0.79)
      if (b.hoof) {
        // A single pawing gesture: lift, extend, rake back, set down.
        const u = t - 13.7 * Math.floor(t / 13.7)
        const lift = event(u, 13.7, 2.1, 0.42, 0.217, 0.443)
        const scrape = curve(
          u,
          13.7,
          [0, 0, 2.1, 0, 2.55, 0.048, 2.79, 0.042, 3.44, -0.061, 4.14, -0.058, 4.84, 0],
        )
        b.hoof.position.y = 0.313 + 0.104 * lift + 0.052 * event(u, 13.7, 4.14, 0.28, 0.138, 0.294)
        b.hoof.position.z = (0.203 * r.d) / r.h + scrape
        b.hoof.rotation.x = 0.242 * lift
      }
      if (b.jaw) b.jaw.rotation.x = -chew * (0.632 + 0.015 * bite)
      if (tail) {
        const swish =
          event(t, 10.72, 1.23, 0.319, 0.73, 0.68) + event(t, 10.72, 6.05, 0.47, 0.74, 0.72) * 0.66
        const rate = n === 'zebra' ? 6.89 : 5.38
        const down = n === 'zebra' ? 0.68 : 0
        b.switch.rotation.set(
          -down - 0.119 * swish,
          dir * 0.283 * swish * sin(t * rate),
          0.34 * swish * sin(t * rate - 0.34) + 0.031 * sin(1.91 * t),
        )
        b.tuft.rotation.z = 0.31 * swish * sin(t * rate - 1.11)
      }
      if (ear)
        for (const side of [-1, 1]) {
          const flick = event(t, side > 0 ? 6.37 : 8.55, side > 0 ? 1.3 : 3.1, 0.115, 0.08, 0.314)
          b['ear' + side].rotation.set(
            -0.31 * flick,
            side * (0.14 * flick - 0.18 * look),
            -side * 0.29 * flick,
          )
        }
    }
  })
}
function longNeck(r) {
  const local = clock(r.phase, 18.55)
  return sculpt(r, (add, b) => {
    add('barrel', perch(-0.13, 0.478), (x, y, z) => s(0.358, 0.494, y) * s(0.237, 0.133, abs(z + 0.106)))
    add('shoulder', perch(0.077, 0.557, -0.23), (x, y, z) => s(0.493, 0.709, y) * s(-0.071, 0.103, z))
    add('neck', perch(0.241, 0.745, -0.098), (x, y, z) => s(0.636, 0.858, y), 'shoulder')
    add('head', perch(0.387, 0.899, 0.027), (x, y, z) => s(0.806, 0.904, y), 'neck')
    add('chin', perch(0.39, 0.89, 0.12), (x, y, z) => s(0.19, 0.328, x) * s(0.882, 0.852, y), 'head')
    add(
      'tail',
      perch(-0.361, 0.496, -0.23),
      (x, y, z) =>
        s(0.346, 0.411, -z) * s(0.511, 0.383, y) * s(0.107, 0.048, abs(x + 0.23)) * s(0.179, 0.211, y),
    )
    for (const side of [-1, 1])
      add(
        'ear' + side,
        perch(0.382 + side * 0.063, 0.933, 0.079),
        (x, y, z) => s(0.06, 0.099, (z - 0.382) * side) * s(0.914, 0.947, y) * s(0.06, 0.018, abs(x - 0.077)),
        'head',
      )
    return (dt, time) => {
      const t = local(time)
      const reach = event(t, 18.55, 0.18, 2.03, 2.94, 1.79)
      const lean = event(t, 18.55, 10.25, 2.16, 1.32, 2.8)
      const chew = (0.6 - 0.41 * reach + 0.18 * lean) * (0.5 + 0.5 * sin(5.04 * t + 0.55 * sin(0.827 * t)))
      const turn = curve(
        t,
        18.55,
        [0, 0, 2.48, -0.165, 5, -0.165, 8.39, 0.208, 9.54, 0.208, 12.8, 0.416, 14, 0.416, 17.56, 0],
      )
      b.barrel.scale.set(1 + 0.012 * sin(t * 1.72), 1 + 0.011 * sin(1.72 * t - 0.24), 1)
      b.shoulder.rotation.set(0.144 * lean - 0.057 * reach, 0.201 * turn, 0.056 * reach - 0.032 * lean)
      b.neck.rotation.set(0.097 * lean, 0.436 * turn, 0.046 * reach - 0.102 * lean)
      b.head.rotation.set(
        0.071 * lean - 0.074 * reach,
        0.363 * turn + 0.087 * reach,
        0.088 * lean + 0.129 * reach - 0.034 * chew,
      )
      b.chin.rotation.z = -0.11 * chew
      const swish = event(t, 7.45, 0.35, 0.29, 1.08, 0.58)
      b.tail.rotation.z = 0.39 * swish * sin(t * 6.28) + 0.036 * sin(1.21 * t)
      for (const side of [-1, 1]) {
        b['ear' + side].rotation.x =
          side * 0.28 * event(t, side > 0 ? 7.34 : 5.87, side > 0 ? 2.36 : 1.58, 0.116, 0.14, 0.369)
      }
    }
  })
}
export function grazer(r) {
  if (r.name === 'giraffe') return longNeck(r)
  if (build[r.name]) return feeder(r)
  return null
}
