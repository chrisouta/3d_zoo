// Feet, perch and tree bark belong to the fixed side of each mask.
// A long neck needs multiple flexion points. Small perched birds instead
// make quick changes of gaze and hold the new bearing.
import { ease as s, reach as r, bout as b } from './landtiming.js'

export const birdPoses = {
  ostrich: {
    period: 16.42,
    pivots: [
      [0, 0.588, 0.319],
      [0, 0.746, 0.378],
      [0, 0.918, 0.351],
    ],
    skin(x, y, z) {
      const throat = s(0.147, 0.252, z)
      return [s(0.549, 0.66, y) * throat, s(0.684, 0.824, y) * throat, s(0.826, 0.927, y) * throat]
    },
    pose(t, j) {
      const near = r(t, 0.51, 0.61, 1.56, 0.63),
        far = r(t, 2.88, 0.89, 2.01, 0.84)
      const peer = r(t, 7.44, 1.41, 2.23, 1.13),
        lift = r(t, 13.43, 0.57, 0.79, 0.51)
      const yaw = 34 * near - 44 * far + 18 * peer
      j(0, 0.15 * yaw, 18 * peer - 5 * lift)
      j(1, 0.23 * yaw, 9 * peer + 4 * b(t, 9.21, 0.74, 2))
      j(2, 0.62 * yaw, 13 * peer - 8 * lift - 3 * far, 6 * near)
    },
  },
  cassowary: {
    period: 15.44,
    pivots: [
      [-0.025, 0.593, 0.281],
      [-0.031, 0.798, 0.264],
      [0, 0.69, 0.274],
    ],
    skin(x, y, z) {
      const front = s(0.109, 0.201, z),
        wattle = s(0.696, 0.561, y) * s(0.231, 0.303, z) * s(0.422, 0.481, y)
      return [s(0.552, 0.695, y) * front + wattle, s(0.71, 0.804, y) * front, wattle]
    },
    pose(t, j) {
      const low = r(t, 0.9, 1.18, 2.37, 1.36),
        turn = r(t, 7.01, 0.55, 2.18, 0.74)
      const other = r(t, 11.31, 0.61, 1.14, 0.91)
      j(0, -7 * turn + 8 * other, 19 * low - 6 * turn)
      j(1, -22 * turn + 19 * other + 8 * low, 14 * low + 4 * b(t, 2.3, 0.96, 2), -4 * other)
      j(2, 0, -12 * low + 5 * r(t, 7.32, 0.42, 0.18, 0.61), -6 * r(t, 7.11, 0.48, 0.21, 0.53))
    },
  },
  peacock: {
    period: 13.6,
    pivots: [
      [0.021, 0.535, 0.389],
      [0.022, 0.796, 0.443],
      [0, 0.392, 0.062],
      [0, 0.235, -0.137],
    ],
    skin(x, y, z) {
      const neck = s(0.326, 0.41, z),
        train = s(0.151, -0.042, z)
      return [s(0.439, 0.672, y) * neck, s(0.69, 0.814, y) * neck, train, s(-0.044, -0.277, z)]
    },
    pose(t, j) {
      const tip = r(t, 0.63, 0.74, 1.17, 0.77),
        glance = r(t, 4.27, 0.41, 1.66, 0.86)
      const inspect = r(t, 8.52, 0.88, 1.41, 1.39)
      j(0, -7 * glance + 6 * inspect, 12 * tip + 16 * inspect)
      j(
        1,
        21 * tip - 37 * glance + 21 * inspect,
        13 * tip + 15 * inspect + 5 * b(t, 9.52, 0.518, 2),
        -8 * glance,
      )
      const settle = r(t, 5.48, 1.21, 0.57, 1.84)
      j(2, -2.61 * settle, 1.84 * settle)
      j(3, 1.4 * r(t, 5.97, 1.15, 0.57, 1.66), 0.57 * settle)
    },
  },
  tundraswan: {
    period: 19.1,
    pivots: [
      [0, 0.402, 0.278],
      [0, 0.612, 0.292],
      [0, 0.793, 0.316],
      [0, 0.865, 0.356],
    ],
    skin(x, y, z) {
      const neck = s(0.142, 0.217, z),
        head = y + 0.672 * Math.max(0, z - 0.316)
      return [
        s(0.349, 0.521, y) * neck,
        s(0.478, 0.723, y) * neck,
        s(0.637, 0.844, head) * neck,
        s(0.729, 0.894, head) * neck,
      ]
    },
    pose(t, j) {
      const watch = r(t, 0.71, 0.83, 1.63, 1.13),
        preen = r(t, 5.17, 1.61, 3.01, 1.66)
      const smooth = b(t, 6.98, 0.83, 3),
        tilt = r(t, 13.13, 1.13, 1.85, 1.16)
      j(0, 5 * watch - 19 * preen, 11 * tilt - 24 * preen, 8 * preen)
      j(1, 9 * watch - 33 * preen, 15 * tilt - 9 * preen, 12 * preen)
      j(2, -51 * preen, 9 * tilt + 33 * preen)
      j(3, 27 * watch - 34 * preen + 4 * smooth - 16 * tilt, 9 * tilt + 26 * preen + 8 * smooth, -8 * watch)
    },
  },
  goose: {
    period: 13.74,
    pivots: [
      [0, 0.689, 0.331],
      [0, 0.817, 0.327],
      [0, 0.869, 0.395],
      [0, 0.555, -0.326],
    ],
    skin(x, y, z) {
      const lead = s(0.183, 0.309, z)
      return [
        s(0.632, 0.781, y) * lead,
        s(0.733, 0.858, y) * lead,
        s(0.382, 0.453, z) * s(0.825, 0.887, y),
        s(-0.271, -0.403, z) * s(0.395, 0.567, y),
      ]
    },
    pose(t, j) {
      const call = r(t, 1.03, 0.47, 1.44, 0.72),
        beak = b(t, 1.46, 0.532, 2)
      const nod = b(t, 4.23, 1.07, 2),
        turn = r(t, 7.25, 0.78, 2.52, 1.23)
      j(0, 9 * call - 14 * turn, -14 * call + 11 * nod)
      j(1, 17 * call - 33 * turn, 8 * nod - 7 * call + 7 * turn, 5 * turn)
      j(2, 0, -4 * beak)
      j(3, 0, 6 * b(t, 10.18, 0.384, 2))
    },
  },
  redhead: {
    period: 14.6,
    pivots: [
      [0, 0.601, 0.232],
      [0, 0.764, 0.177],
      [0, 0.833, 0.252],
    ],
    skin(x, y, z) {
      const throat = s(-0.079, 0.062, z),
        head = y + 0.523 * Math.max(0, z - 0.197)
      return [
        s(0.536, 0.725, y) * throat,
        s(0.621, 0.821, head) * throat,
        s(0.326, 0.44, z) * s(0.683, 0.752, y),
      ]
    },
    pose(t, j) {
      const preen = r(t, 1.32, 1.08, 2.24, 1.39),
        stroke = b(t, 2.69, 0.69, 3)
      const look = r(t, 7.34, 0.5, 1.75, 0.71),
        tip = r(t, 10.58, 0.63, 0.96, 0.81)
      j(0, 42 * preen - 11 * look, 17 * tip - 16 * preen, -16 * preen)
      j(1, 74 * preen - 24 * look + 9 * tip + 5 * stroke, 34 * preen + 11 * tip + 7 * stroke, 5 * look)
      j(2, 0, 2.8 * stroke)
    },
  },
  shoveler: {
    period: 12.68,
    pivots: [
      [0, 0.204, -0.04],
      [0, 0.596, 0.219],
      [0, 0.763, 0.218],
      [0, 0.819, 0.318],
    ],
    skin(x, y, z) {
      const front = s(0.016, 0.143, z),
        head = y + 0.643 * Math.max(0, z - 0.218)
      // Tip from the waterline, keeping the submerged webbing planted.
      return [
        s(0.039, 0.185, y),
        s(0.528, 0.706, y) * front,
        s(0.681, 0.81, head) * front,
        s(0.312, 0.393, z) * s(0.646, 0.724, y),
      ]
    },
    pose(t, j) {
      const low = r(t, 0.63, 1.09, 4.62, 0.94),
        sweep = r(t, 2.02, 0.68, 0.38, 0.77) + r(t, 4.01, 0.67, 0.23, 0.69)
      const bill = b(t, 2.29, 0.34, 4) + b(t, 4.43, 0.29, 5),
        turn = r(t, 8.42, 0.51, 1.44, 0.81)
      j(0, 0, 21 * low)
      j(1, 7 * low - 13 * sweep - 7 * turn, 28 * low - 5 * turn)
      j(2, 14 * low - 25 * sweep - 20 * turn, 10 * low + 1.9 * bill, -4 * sweep)
      j(3, 0, 1.68 * bill)
    },
  },
  kookaburra: {
    period: 12.9,
    pivots: [
      [0, 0.675, 0.132],
      [0, 0.814, 0.142],
      [0, 0.848, 0.239],
      [0, 0.359, -0.11],
    ],
    skin(x, y, z, material) {
      const face = material.includes('wings') ? 0 : 1
      const bill = s(0.264, 0.344, z) * s(0.868, 0.816, y) * s(0.716, 0.781, y)
      const head = y + 0.37 * Math.max(0, z - 0.178)
      return [
        face * s(0.604, 0.803, y),
        face * s(0.707, 0.854, head),
        bill,
        s(-0.076, -0.217, z) * s(0.419, 0.283, y),
      ]
    },
    pose(t, j) {
      const call = r(t, 0.78, 0.62, 1.83, 0.63),
        laugh = b(t, 1.36, 0.293, 6)
      const scan = r(t, 4.75, 0.29, 1.12, 0.46),
        tip = r(t, 7.87, 0.52, 1.92, 0.72)
      j(0, 8 * scan - 7 * tip, -12 * call + 8 * tip)
      j(1, 26 * scan - 18 * tip, -17 * call + 3 * laugh + 11 * tip, 6 * tip)
      j(2, 0, 4.2 * laugh)
      j(3, 0, 5 * call - 4 * tip)
    },
  },
  cockatoo: {
    period: 14.34,
    pivots: [
      [0, 0.554, 0.165],
      [0, 0.701, 0.228],
      [0, 0.767, 0.257],
    ],
    skin(x, y, z) {
      return [s(0.509, 0.653, y), s(0.62, 0.739, y), s(0.758, 0.887, y)]
    },
    pose(t, j) {
      const raise = r(t, 1.09, 0.47, 2.21, 1.28),
        look = r(t, 2.31, 0.38, 1.24, 0.55)
      const bob = b(t, 5.7, 0.716, 2),
        preen = r(t, 8.69, 0.79, 2.54, 1.16)
      j(0, 9 * look - 12 * preen, 12 * bob + 11 * preen)
      j(1, 21 * look - 41 * preen, -8 * raise + 8 * bob + 17 * preen, -12 * look + 10 * preen)
      j(2, 0, -35 + 33 * raise + 9 * bob - 5 * preen)
    },
  },
  roller: {
    period: 10.7,
    pivots: [
      [0.093, 0.692, 0.203],
      [0.109, 0.833, 0.248],
      [0.077, 0.415, -0.102],
    ],
    skin(x, y, z) {
      return [s(0.632, 0.792, y), s(0.708, 0.87, y), s(0.416, 0.248, y) * s(-0.127, -0.256, z)]
    },
    pose(t, j) {
      const high = r(t, 0.29, 0.26, 0.84, 0.42),
        side = r(t, 2.16, 0.22, 0.71, 0.31)
      const dive = r(t, 4.36, 0.48, 1.27, 0.54),
        back = r(t, 7.53, 0.39, 1.25, 0.56)
      const yaw = 23 * high - 19 * side + 38 * dive - 31 * back
      j(0, 0.31 * yaw, -4 * high + 8 * dive)
      j(1, 0.69 * yaw, -7 * high + 13 * dive + 5 * back, 8 * side - 7 * back)
      j(2, 0, 8 * b(t, 6.36, 0.331, 2))
    },
  },
  kingfisher: {
    period: 11.77,
    pivots: [
      [0.127, 0.672, -0.06],
      [0.126, 0.815, 0.013],
    ],
    skin(x, y, z) {
      return [s(0.568, 0.758, y), s(0.655, 0.824, y)]
    },
    pose(t, j) {
      const watch = r(t, 0.25, 0.69, 3.42, 0.93),
        tip = b(t, 1.92, 0.72, 2)
      const turn = r(t, 6.44, 0.26, 1.07, 0.36),
        drop = r(t, 8.5, 0.47, 1.28, 0.6)
      j(0, 6 * watch - 9 * turn, 12 * watch + 4 * tip + 8 * drop)
      j(1, 13 * watch - 26 * turn - 9 * drop, 18 * watch - 3 * tip + 17 * drop, 7 * watch - 9 * drop)
    },
  },
  woodpecker: {
    period: 10.5,
    pivots: [
      [-0.219, 0.585, -0.293],
      [-0.213, 0.882, -0.306],
    ],
    skin(x, y, z) {
      // A section of log shares this mesh. Exclude its top and far side.
      const bird = s(0.106, 0.021, z) * Math.max(s(0.116, 0.007, x), s(0.58, 0.678, y))
      const skull = s(0.834, 0.884, y)
      return [Math.max(skull, bird * s(0.462, 0.815, y)), s(0.812, 0.896, y) * s(0.077, -0.064, x)]
    },
    pose(t, j) {
      const lean = r(t, 0.92, 0.44, 1.05, 0.44) + r(t, 6.57, 0.51, 1.17, 0.49)
      const tap = b(t, 1.51, 0.196, 4, 0.93, 0.32) + b(t, 7.31, 0.289, 3, 0.94, 0.34)
      const listen = r(t, 3.34, 0.28, 1.62, 0.43)
      // At impact the tip sits at (0.162, 0.784, 0.335) on the log.
      j(0, 5 * listen + 27 * lean, 27.8 * lean + 8.2 * tap)
      j(1, 17 * listen, -4 * lean - 3 * tap, -7 * listen)
    },
  },
  turkeyvulture: {
    period: 17.2,
    pivots: [
      [0, 0.815, 0.197],
      [0.034, 0.898, 0.314],
    ],
    skin(x, y, z) {
      const neck = s(0.116, 0.266, z)
      return [s(0.746, 0.863, y) * neck, s(0.211, 0.347, z) * s(0.758, 0.848, y)]
    },
    pose(t, j) {
      const survey = r(t, 0.81, 1.05, 2.06, 1.04),
        down = r(t, 5.67, 1.29, 2.56, 1.06)
      const other = r(t, 11.44, 0.76, 1.34, 0.98)
      j(0, -13 * survey + 7 * other, 9 * down - 8 * survey)
      j(1, -24 * survey + 7 * down + 19 * other, 13 * down - 6 * survey, -8 * other + 6 * down)
    },
  },
  barnowl: {
    period: 15.8,
    pivots: [
      [-0.167, 0.699, 0.201],
      [-0.208, 0.846, 0.221],
    ],
    skin(x, y, z) {
      return [s(0.57, 0.823, y), s(0.624, 0.847, y) * s(-0.225, 0.036, z)]
    },
    pose(t, j) {
      const left = r(t, 0.67, 0.47, 2.11, 0.79),
        listen = r(t, 1.41, 0.59, 0.63, 0.53)
      const low = r(t, 5.2, 0.56, 1.37, 0.68),
        right = r(t, 8.52, 0.68, 2.41, 0.89)
      const tip = r(t, 9.34, 0.52, 0.73, 0.68),
        look = r(t, 13.09, 0.44, 0.88, 0.57)
      const yaw = -52 * left + 18 * low + 46 * right - 24 * look
      j(0, 0.28 * yaw, 7 * low)
      j(1, 0.72 * yaw, 11 * low - 6 * look, 13 * listen - 11 * tip)
    },
  },
  raven: {
    period: 12.84,
    pivots: [
      [-0.04, 0.665, 0.208],
      [-0.079, 0.832, 0.266],
      [-0.093, 0.847, 0.371],
      [0.077, 0.327, -0.143],
    ],
    skin(x, y, z) {
      const beak = s(0.369, 0.438, z) * s(0.868, 0.824, y) * s(0.735, 0.798, y)
      return [
        s(0.614, 0.791, y) * s(-0.028, 0.168, z),
        s(0.71, 0.836, y + 0.36 * Math.max(0, z - 0.284)) * s(0.07, 0.193, z),
        beak,
        s(-0.183, -0.391, z) * s(0.49, 0.249, y),
      ]
    },
    pose(t, j) {
      const think = r(t, 0.21, 0.47, 1.34, 0.53),
        call = r(t, 3.54, 0.48, 1.32, 0.71)
      const croak = b(t, 4.04, 0.64, 2),
        lean = r(t, 7.18, 0.61, 1.04, 0.51),
        turn = r(t, 10.02, 0.38, 0.82, 0.59)
      j(0, -6 * think + 9 * turn, -12 * call + 11 * lean)
      j(1, -18 * think + 26 * turn + 7 * lean, -11 * call + 12 * lean + 3 * croak, -13 * think + 5 * turn)
      j(2, 0, 4 * croak)
      j(3, 0, 4 * call)
    },
  },
  goldeneagle: {
    period: 16.8,
    pivots: [
      [0.13, 0.728, 0.267],
      [0.135, 0.865, 0.354],
    ],
    skin(x, y, z) {
      const head = y + 0.615 * Math.max(0, z - 0.35),
        neck = s(0.428, 0.207, Math.abs(x - 0.13))
      return [
        s(0.628, 0.794, y) * s(0.048, 0.139, z) * neck,
        s(0.702, 0.847, head) * s(0.129, 0.222, z) * neck,
      ]
    },
    pose(t, j) {
      const lift = r(t, 0.41, 0.76, 2.58, 0.89),
        far = r(t, 5.07, 0.74, 2.06, 0.87)
      const turn = r(t, 9.15, 0.67, 2.75, 0.81),
        inspect = r(t, 13.36, 0.59, 1.31, 0.63)
      j(0, 8 * lift - 7 * far + 13 * turn, -8 * lift + 7 * inspect)
      j(1, 14 * lift - 18 * far + 24 * turn, -11 * lift - 8 * turn + 11 * inspect, -6 * far + 5 * inspect)
    },
  },
  shelduck: {
    period: 11.9,
    // This scan is already banked. The two wrist angles compensate for
    // different resting dihedrals before the downstroke begins.
    pivots: [
      [-0.101, 0.617, -0.055],
      [0.105, 0.62, -0.055],
      [-0.254, 0.514, -0.133],
      [0.255, 0.723, -0.133],
    ],
    skin(x, y, z) {
      const span = Math.abs(x)
      const lift = s(0.105, 0.207, span),
        tip = s(0.204, 0.374, span)
      return x < 0 ? [lift, 0, tip, 0] : [0, lift, 0, tip]
    },
    pose(t, j) {
      const glide = r(t, 2.21, 0.62, 1.27, 0.51) + r(t, 7.41, 0.48, 1.49, 0.62)
      const beat = 1 - glide
      const a = (2 * Math.PI * t) / 11.9,
        phase = 46 * a + 0.62 * Math.sin(3 * a)
      const stroke = (35 * Math.sin(phase) + 5 * Math.sin(2 * phase - 0.79)) * beat
      const flex = (18 * Math.sin(phase - 1.024) - 9) * beat
      const pull = beat * 5.3 * Math.cos(phase - 0.54)
      j(0, -pull, 4.1 * beat * Math.cos(phase), -14 - stroke)
      j(1, pull, 4.1 * beat * Math.cos(phase), 5 + stroke)
      j(2, -4 * beat, 0, -9 - flex)
      j(3, 4 * beat, 0, 4 + flex)
    },
  },
}
