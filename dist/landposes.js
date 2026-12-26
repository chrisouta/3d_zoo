// Pivots are specified in fractions of the calibrated width, height and
// depth. Masks run from the outermost fixed vertices to the first rigid
// ones. Angles are yaw, forward pitch and roll, all in degrees.
import { ease as s, reach as r, bout as b } from './landtiming.js'
import { birdPoses } from './birdposes.js'

export const landPoses = {
  ...birdPoses,
  panda: {
    period: 16.5,
    pivots: [
      [0, 0.641, 0.144],
      [0, 0.543, 0.309],
      [0.195, 0.594, 0.365],
      [-0.195, 0.594, 0.365],
    ],
    skin(x, y, z) {
      const neck = s(0.095, 0.274, z) * s(0.121, 0.258, y)
      const ear = s(0.57, 0.696, y) * s(0.263, 0.336, z)
      return [neck, s(0.235, 0.332, z), ear * (x > 0), ear * (x < 0)]
    },
    pose(t, j) {
      const feed = r(t, 0.65, 1.66, 4.35, 1.79),
        check = r(t, 9.17, 1.1, 1.75, 1.45)
      const nose = b(t, 2.52, 1.02, 4),
        pick = r(t, 3.54, 0.9, 0.42, 1.12)
      j(0, 4 * feed - 8 * pick + 7 * check, 22 * feed - 7 * check)
      j(1, 7 * feed - 12 * pick + 13 * check, 6 * feed + 2.6 * nose - 3 * check, -4 * pick + 3 * check)
      j(2, 0, -12 * b(t, 8.64, 0.34, 1))
      j(3, 0, -8 * b(t, 11.58, 0.44, 2))
    },
  },
  tasmanian: {
    period: 12.3,
    pivots: [
      [0, 0.574, 0.173],
      [0, 0.652, 0.317],
      [0, 0.525, -0.174],
      [0, 0.48, -0.318],
    ],
    skin(x, y, z) {
      return [
        s(0.08, 0.294, z + 0.23 * (y - 0.52)) * s(0.23, 0.52, y),
        s(0.195, 0.347, z + 0.235 * (y - 0.53)) * s(0.18, 0.48, y),
        s(-0.168, -0.278, z) * s(0.3, 0.421, y),
        s(-0.251, -0.379, z) * s(0.3, 0.413, y),
      ]
    },
    pose(t, j) {
      const lift = r(t, 0.48, 0.37, 1.23, 0.84),
        turn = r(t, 3.19, 0.46, 0.91, 0.77)
      const low = r(t, 5.92, 1.12, 2.44, 1.16),
        sniff = b(t, 7.06, 0.312, 3) + b(t, 8.69, 0.325, 2)
      j(0, -7 * lift + 9 * turn, 22 * low - 8 * lift)
      j(1, -13 * lift + 18 * turn - 8 * low, 14 * low + 2.9 * sniff - 6 * lift, -3 * turn)
      j(2, 5 * low - 4 * lift, 3 * turn)
      j(3, 6 * r(t, 6.53, 1.14, 1.79, 1.55), 6 * r(t, 0.73, 0.68, 1.2, 0.73))
    },
  },
  armadillo: {
    period: 11.92,
    pivots: [
      [0, 0.505, 0.285],
      [0, 0.479, 0.354],
      [0, 0.533, -0.122],
      [0, 0.395, -0.32],
    ],
    skin(x, y, z) {
      // Head and bony plates meet at a short, clearly defined collar.
      return [
        s(0.272, 0.348, z) * s(0.209, 0.338, y + z - 0.302),
        s(0.323, 0.389, z),
        s(-0.113, -0.185, z) * s(0.32, 0.44, y),
        s(-0.237, -0.395, z),
      ]
    },
    pose(t, j) {
      const probe = r(t, 0.41, 0.76, 4.06, 0.93) + r(t, 7.54, 0.8, 1.79, 0.93)
      const sweep = r(t, 1.65, 1.42, 0.25, 1.37),
        nose = b(t, 1.21, 0.538, 3) + b(t, 3.57, 0.438, 3) + b(t, 8.61, 0.426, 3)
      j(0, -4 * probe + 9 * sweep, 8 * probe)
      j(1, -9 * probe + 13 * sweep, 8.3 * probe + 3.4 * nose)
      j(2, 3 * probe - 4 * sweep)
      j(3, -4.8 * r(t, 2.31, 1.54, 0.39, 1.48))
    },
  },
  ferret: {
    period: 10.9,
    pivots: [
      [0, 0.482, 0.149],
      [0, 0.687, 0.309],
      [0, 0.174, -0.237],
      [0, 0.59, 0.403],
    ],
    skin(x, y, z) {
      return [
        s(0.118, 0.246, z) * s(0.18, 0.449, y),
        s(0.226, 0.333, z),
        s(-0.256, -0.433, z) * s(0.03, 0.171, y),
        s(0.406, 0.483, z),
      ]
    },
    pose(t, j) {
      const investigate = r(t, 0.49, 0.59, 1.86, 0.63),
        alert = r(t, 4.08, 0.38, 1.37, 0.96)
      const lower = r(t, 7.01, 0.57, 1.65, 0.86),
        sniff = b(t, 1.25, 0.236, 5) + b(t, 4.5, 0.338, 3) + b(t, 7.71, 0.263, 4)
      j(0, 9 * investigate - 8 * alert, 17 * investigate - 9 * alert + 22 * lower)
      j(
        1,
        13 * investigate - 21 * alert - 8 * lower,
        13 * investigate - 5 * alert + 17 * lower + 2 * sniff,
        8 * alert,
      )
      j(2, -4 * investigate + 6 * alert)
      j(3, 0, 3.4 * sniff)
    },
  },
  badger: {
    period: 17.63,
    pivots: [
      [0, 0.487, 0.146],
      [-0.035, 0.62, 0.284],
      [0, 0.53, 0.356],
    ],
    skin(x, y, z) {
      const lift = s(0.161, 0.351, y)
      const jaw = s(0.304, 0.415, z) * s(0.618, 0.429, y)
      return [s(0.06, 0.232, z) * lift, s(0.201, 0.321, z) * lift, jaw]
    },
    pose(t, j) {
      const look = r(t, 1.64, 0.96, 2.14, 1.74),
        yawn = r(t, 7.53, 1.46, 1.93, 2.05)
      const rest = r(t, 13.43, 1.15, 0.84, 1.37)
      j(0, 4.7 * look, -6 * yawn + 4 * rest)
      j(1, 9.4 * look - 6 * rest, -8 * yawn + 6 * rest + 2 * b(t, 3.31, 0.53, 2), -4.3 * look)
      j(2, 0, -10.6 + 10.6 * yawn)
    },
  },
  bobcat: {
    period: 16.85,
    pivots: [
      [-0.063, 0.469, 0.246],
      [-0.054, 0.653, 0.23],
      [-0.052, 0.798, 0.164],
      [-0.042, 0.801, 0.296],
    ],
    skin(x, y, z) {
      const ear = s(0.813, 0.904, y)
      return [s(0.409, 0.623, y), s(0.55, 0.704, y), ear * s(0.265, 0.194, z), ear * s(0.223, 0.279, z)]
    },
    pose(t, j) {
      const settle = r(t, 0.74, 1.39, 2.07, 1.38),
        listen = r(t, 6.41, 0.84, 2.9, 1.46),
        tilt = r(t, 11.95, 0.89, 1.18, 1.42)
      j(0, -11 * listen + 3 * tilt, 3.7 * settle, -6 * settle)
      j(1, -22 * listen + 8 * tilt, 1.6 * settle + 7 * tilt, 6 * listen - 6 * settle)
      j(2, 8 * listen, 13 * b(t, 5.91, 0.37, 2))
      j(3, -11 * tilt, -9 * b(t, 10.36, 0.41, 1))
    },
  },
  squirrel: {
    period: 10.64,
    pivots: [
      [0.157, 0.421, 0.061],
      [0.231, 0.502, 0.123],
      [-0.122, 0.475, -0.32],
      [0.107, 0.712, -0.239],
    ],
    skin(x, y, z) {
      const front = s(-0.025, 0.147, z),
        tail = s(-0.075, -0.217, z)
      // The branch and all four paws lie below the moving silhouette.
      return [
        front * s(0.278, 0.455, y),
        s(0.035, 0.18, z) * s(0.325, 0.462, y),
        tail * s(0.38, 0.655, y),
        tail * s(0.566, 0.763, y),
      ]
    },
    pose(t, j) {
      const turn = r(t, 0.34, 0.32, 0.71, 0.44),
        alert = r(t, 5.24, 0.34, 1.63, 0.69)
      const bite = b(t, 2.09, 0.269, 6) + b(t, 8.13, 0.301, 4),
        tail = b(t, 4.76, 0.46, 2)
      j(0, -5 * turn + 7 * alert, -6 * alert + 2 * bite)
      j(1, -11 * turn + 13 * alert, -4 * alert + 3 * bite, -4 * turn)
      j(2, -9.6 * alert + 9.1 * tail, -10.7 * tail)
      j(3, -12.4 * b(t, 4.93, 0.46, 2), 7 * r(t, 5.66, 0.47, 1.06, 1.04))
    },
  },
  rabbit: {
    period: 12.8,
    pivots: [
      [0, 0.506, 0.207],
      [0, 0.531, 0.335],
      [0.131, 0.604, 0.337],
      [-0.133, 0.605, 0.334],
    ],
    skin(x, y, z) {
      const up = s(0.205, 0.414, y),
        ear = s(0.619, 0.731, y) * s(0.243, 0.324, z)
      return [s(0.193, 0.307, z) * up, s(0.272, 0.376, z) * up, ear * (x > 0), ear * (x < 0)]
    },
    pose(t, j) {
      const nibble = r(t, 0.31, 0.76, 3.08, 0.88),
        hear = r(t, 5.52, 0.47, 1.68, 0.74),
        scan = r(t, 9.29, 0.62, 1.31, 0.66)
      const chew = b(t, 1.02, 0.315, 5) + b(t, 2.83, 0.262, 5)
      j(0, 7 * hear - 3 * scan, 18 * nibble - 8 * hear)
      j(1, 11 * hear - 8 * scan, 8 * nibble + 2.46 * chew - 6 * hear)
      j(2, -16 * hear, -18 * nibble + 12 * b(t, 5.16, 0.41, 2), -9 * hear)
      j(3, 19 * scan, -11 * nibble - 14 * scan, 9 * b(t, 8.73, 0.34, 2))
    },
  },
  hare: {
    period: 13.9,
    pivots: [
      [0, 0.581, 0.182],
      [-0.132, 0.726, 0.273],
      [-0.041, 0.824, 0.22],
      [-0.322, 0.712, 0.228],
    ],
    skin(x, y, z) {
      const front = s(0.024, 0.224, z + 0.31 * (y - 0.562)),
        head = front * s(0.52, 0.721, y)
      const rear = s(0.823, 0.919, y) * s(0.327, 0.238, z)
      const near = s(-0.228, -0.347, x) * s(0.634, 0.759, y) * front
      return [front * s(0.466, 0.676, y), head, rear, near]
    },
    pose(t, j) {
      const call = r(t, 1.09, 0.44, 0.98, 0.85),
        tilt = r(t, 5.32, 0.82, 1.31, 0.64),
        rest = r(t, 8.41, 1.36, 1.48, 1.63)
      j(0, 8 * call - 4 * tilt, 6 * rest)
      j(1, 14 * call - 11 * tilt, 8 * rest + 1.05 * b(t, 10.17, 0.263, 4), 6 * tilt)
      j(2, 13 * call, 14 * call - 9 * rest, 8 * b(t, 3.31, 0.48, 1))
      j(3, -21 * tilt, 0, -23 * call - 8 * b(t, 7.63, 0.43, 1))
    },
  },
  yak: {
    period: 19.61,
    pivots: [
      [0, 0.665, 0.174],
      [0, 0.717, 0.343],
      [0, 0.759, -0.446],
      [0, 0.587, 0.411],
    ],
    skin(x, y, z) {
      const lead = z + 0.062 * (y - 0.574),
        jaw = s(0.407, 0.471, z) * s(0.613, 0.528, y)
      return [
        s(0.14, 0.29, lead) * s(0.339, 0.584, y),
        s(0.257, 0.352, lead),
        s(-0.387, -0.475, z) * s(0.82, 0.58, y),
        jaw,
      ]
    },
    pose(t, j) {
      const lean = r(t, 0.91, 1.84, 3.45, 2.09),
        chew = b(t, 2.72, 0.87, 4) + b(t, 8.2, 0.985, 5)
      const glance = r(t, 12.79, 1.21, 1.65, 1.88)
      j(0, 5 * glance, 19 * lean)
      j(1, 12 * glance - 6 * lean, 9 * lean + 1 * chew, -4 * glance)
      j(2, 0, 2.14 * glance, 16 * r(t, 6.38, 0.47, 0.14, 0.62) - 9 * r(t, 7.16, 0.59, 0.12, 1.14))
      j(3, 2.8 * chew, 4.7 * chew)
    },
  },
  sheep: {
    period: 14.42,
    pivots: [
      [0, 0.717, 0.215],
      [0, 0.792, 0.339],
      [0, 0.71, 0.415],
      [0, 0.727, -0.409],
    ],
    skin(x, y, z) {
      const collar = z + 0.087 * (y - 0.524)
      return [
        s(0.121, 0.32, collar) * s(0.359, 0.535, y),
        s(0.243, 0.393, collar),
        s(0.381, 0.437, z) * s(0.755, 0.658, y),
        s(-0.413, -0.481, z) * s(0.518, 0.73, y),
      ]
    },
    pose(t, j) {
      const tip = r(t, 0.94, 1.25, 2.87, 1.34),
        chew = b(t, 2.46, 0.658, 4) + b(t, 6.87, 0.726, 6)
      const look = r(t, 8.58, 0.83, 1.83, 0.97)
      j(0, -7 * look, 25 * tip)
      j(1, 6 * tip - 12 * look, 13 * tip + 1.7 * chew - 5 * look, 3 * look)
      j(2, 2 * chew, 6 * chew)
      j(3, 0, 0, 11 * b(t, 11.91, 0.42, 2))
    },
  },
  donkey: {
    period: 17.31,
    pivots: [
      [0, 0.626, 0.144],
      [0, 0.797, 0.296],
      [0.136, 0.873, 0.306],
      [0, 0.687, -0.405],
    ],
    skin(x, y, z) {
      const collar = z + 0.117 * (y - 0.536)
      return [
        s(0.12, 0.261, collar) * s(0.413, 0.604, y),
        s(0.25, 0.354, collar),
        s(0.868, 0.944, y) * s(0.012, 0.139, x),
        s(-0.412, -0.432, z) * s(0.167, 0.11, Math.abs(x)) * s(0.711, 0.58, y),
      ]
    },
    pose(t, j) {
      const lower = r(t, 0.29, 1.6, 2.38, 1.78),
        listen = r(t, 7.17, 0.79, 2.05, 1.35)
      const swish =
        r(t, 3.63, 0.49, 0.12, 0.67) - r(t, 4.37, 0.59, 0.15, 0.87) + r(t, 12.72, 0.68, 0.12, 1.08)
      j(0, 6 * listen, 17 * lower)
      j(1, -7 * lower + 13 * listen, 11 * lower - 8 * listen + 2 * b(t, 2.13, 0.54, 3))
      j(2, 19 * listen, 15 * b(t, 6.58, 0.436, 2) - 10 * lower, -9 * listen)
      j(3, 0, -3 * swish, 19 * swish)
    },
  },
  deer: {
    period: 15.5,
    pivots: [
      [0, 0.499, 0.118],
      [0, 0.682, 0.295],
      [0, 0.533, -0.45],
    ],
    skin(x, y, z) {
      // All of the antlers and both eyes move as a rigid head.
      const collar = z + 0.197 * (y - 0.56)
      return [
        s(0.099, 0.228, collar) * s(0.342, 0.535, y),
        s(0.225, 0.318, collar),
        s(-0.408, -0.478, z) * s(0.397, 0.493, y),
      ]
    },
    pose(t, j) {
      const check = r(t, 0.42, 0.49, 1.52, 0.91),
        dip = r(t, 4.49, 1.36, 2.01, 1.22),
        rear = r(t, 10.41, 0.87, 1.62, 1.33)
      j(0, 9 * check - 12 * rear, 19 * dip - 5 * check)
      j(1, 21 * check - 19 * rear + 9 * dip, 15 * dip - 4 * rear + 1.65 * b(t, 5.95, 0.388, 3), 3 * rear)
      j(2, 0, 14 * b(t, 8.17, 0.384, 2))
    },
  },
}
