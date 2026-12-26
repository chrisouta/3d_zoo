// The ten imported armatures have different bone axes, rest postures and
// clip conventions. Use their actual joint hierarchy in a planted pose.
// Bone numbers refer to the skin's joints array, not scene traversal order.
import * as T from './three.module.min.js'
import { reach as r, bout as b, player } from './landtiming.js'

const routines = {
  // A kangaroo balances on the long hind feet. Its forearms settle as it
  // looks up. Each ear can then turn without rotating the whole head.
  kangaroo: [
    0,
    14.7,
    (t, j) => {
      const listen = r(t, 0.26, 0.54, 1.08, 0.94),
        scan = r(t, 4.24, 0.82, 1.72, 0.84)
      const browse = r(t, 8.35, 1.25, 2.4, 1.41),
        chew = b(t, 9.42, 0.51, 5)
      const yaw = 17 * listen - 34 * scan - 8 * browse
      j(9, yaw * 0.31, 11 * browse - 5 * listen)
      j(10, yaw * 0.26, 7 * browse - 4 * listen)
      j(11, yaw * 0.43, 6 * browse - 3 * scan + 0.9 * chew, 4 * scan)
      j(12, 0, 4.1 * chew)
      j(21, 19 * listen - 15 * scan, -11 * listen, 12 * b(t, 0.03, 0.35, 2))
      j(23, -22 * scan - 16 * browse, 9 * b(t, 6.45, 0.29, 2), -9 * listen)
      j(29, 0, 7 * listen - 5 * browse)
      j(53, 0, 5 * listen - 6 * browse)
      j(30, 0, -8 * listen + 3 * browse)
      j(54, 0, -5 * listen + 4 * browse)
      j(96, 0, -17.1)
      j(101, 2.1 * r(t, 7.53, 1.73, 1.21, 1.86), -2.7)
    },
  ],
  // Use only the sniffing stance. The later section of this source clip
  // translates the hind feet while the animal remains in its enclosure.
  wombat: [
    0.15,
    13.4,
    (t, j) => {
      const lower = r(t, 0.58, 1.51, 3.54, 1.27),
        rise = r(t, 7.36, 0.98, 1.94, 1.55)
      const sweep = r(t, 2.4, 1.38, 0.13, 1.48),
        sniff = b(t, 2.04, 0.46, 3) + b(t, 4.25, 0.39, 3) + b(t, 8.45, 0.32, 3)
      j(5, -9 * lower + 11 * sweep + 3 * rise, 17 + 19 * lower - 7 * rise)
      j(6, -15 * lower + 18 * sweep + 14 * rise, 9 + 15 * lower - 5 * rise + 1.9 * sniff, 4 * sweep)
      j(12, 0, 2.7 * sniff)
      j(10, 12 * rise, 0, -14 * b(t, 6.61, 0.44, 2))
      j(11, -11 * rise, 8 * b(t, 11.86, 0.42, 1))
    },
  ],
  // The head is a separate child of the rig root on this quoll. Leave
  // the IK foot targets planted and turn the skull around its own pivot.
  quoll: [
    0,
    10.6,
    (t, j) => {
      const sniff = b(t, 0.88, 0.31, 4) + b(t, 6.88, 0.34, 4)
      const track = r(t, 0.16, 0.71, 2.01, 0.56),
        check = r(t, 3.61, 0.49, 1.56, 0.81)
      const low = r(t, 6.14, 0.65, 1.56, 0.94)
      j(28, 16 * track - 24 * check - 9 * low, 18 * track - 11 * check + 21 * low + 2.7 * sniff, 4 * check)
      j(34, -9 * check, 9 * b(t, 3.53, 0.28, 2))
      j(35, 0, 14 * b(t, 5.81, 0.34, 1))
      for (let i = 20; i <= 25; i++) {
        const u = t - 0.094 * (i - 20)
        j(i, 2.75 * r(u, 0.31, 1.08, 1.45, 1.55) - 3.4 * r(u, 4.59, 1.55, 1.35, 1.25), -0.83 * track)
      }
    },
  ],
  // The original take walks a full lap. Retain the neutral stance and
  // articulate the six cervical joints as a curve, counter-rotating the head.
  emu: [
    0,
    15.2,
    (t, j) => {
      const scout = r(t, 0.41, 0.35, 1.67, 0.66),
        bend = r(t, 3.22, 1.37, 2.52, 1.24)
      const listen = r(t, 9.25, 0.6, 1.51, 0.74),
        nod = b(t, 4.88, 0.83, 2)
      const y = 25 * scout - 15 * bend - 22 * listen
      j(7, 0.09 * y, 10 * bend - 3 * listen)
      j(8, 0.12 * y, 14 * bend + 1.5 * nod)
      j(9, 0.11 * y, 10 * bend + 1.5 * nod)
      j(10, 0.12 * y, -5 * bend + 2 * nod)
      j(11, 0.18 * y, -8 * bend - 6 * scout)
      j(12, 0.38 * y, 14 * bend + 6 * nod - 4 * listen, 8 * listen)
      j(13, 0, 4 * b(t, 11.92, 0.52, 2))
    },
  ],
  // The trunk chain is below the tusk fork. Curl from the tip back towards
  // the wrist of the trunk, then unfurl in the opposite order.
  asian: [
    0,
    18.3,
    (t, j) => {
      const look = r(t, 6.45, 2.55, 1.13, 2.65)
      const fan = r(t, 0.56, 0.58, 0.08, 1.15) + r(t, 9.21, 0.46, 0.03, 1.16) + r(t, 11.1, 0.52, 0.11, 0.93)
      j(33, -4 * look, -2.1 * look)
      for (let i = 38; i <= 47; i++) {
        const u = i - 38
        const curl = r(t, 3.33 + (9 - u) * 0.151, 2.45, 2.8 + u * 0.131, 2.97)
        const sweep = r(t - 0.13 * u, 0.13, 1.3, 1.12, 2.46) - r(t - 0.13 * u, 11.06, 2.1, 0.89, 2.36)
        j(i, 0, (u < 3 ? -3.15 : u > 7 ? 7.34 : 11.2) * curl - 0.85 * sweep, (u < 6 ? 3.05 : 1.75) * sweep)
      }
      j(54, -16 * fan, 0, -3 * fan)
      j(55, -11 * fan)
      j(58, 15.1 * fan, 0, 3 * fan)
      j(59, 12 * fan)
      for (let i = 27; i < 31; i++) {
        const u = t - 0.131 * (i - 27)
        j(i, 0, 0, 6 * r(u, 1.81, 0.98, 0.17, 1.53) - 7 * r(u, 11.85, 0.85, 0.23, 1.46))
      }
    },
  ],
  meerkat: [
    5.37,
    11.8,
    (t, j) => {
      const a = r(t, 0.34, 0.34, 1.29, 0.43),
        c = r(t, 2.46, 0.52, 1.06, 0.6)
      const sky = r(t, 5.35, 0.61, 1.13, 0.37),
        right = r(t, 7.98, 0.37, 0.76, 0.45)
      const yaw = 36 * a - 43 * c + 14 * sky + 28 * right
      j(13, yaw * 0.18, -6 * sky + 3 * right)
      j(14, yaw * 0.45, -9 * sky + 3 * a)
      j(15, yaw * 0.37, -8 * sky + 8 * right, 5 * c - 6 * a)
      j(5, 0, -6 * sky + 3 * right)
      j(10, 0, -4 * sky + 4 * right)
    },
  ],
  raccoon: [
    4.22,
    13.8,
    (t, j) => {
      const wash = r(t, 1.44, 0.65, 2.34, 0.83) + r(t, 8.45, 0.85, 1.48, 0.76)
      const paw = b(t, 2.17, 0.76, 3) + b(t, 9.31, 0.68, 2),
        check = r(t, 5.86, 0.52, 1, 0.75)
      const rub = b(t, 2.45, 0.76, 3) + b(t, 9.56, 0.68, 2)
      j(7, -8 * check, 12 * wash)
      j(8, -21 * check + 6 * paw, 18 * wash - 7 * check + 3 * rub, 4 * check)
      j(26, 0, -9 * wash + 4 * rub, -5 * wash)
      j(42, 0, -7 * wash + 3 * paw, 5 * wash)
      j(27, 0, -10 * wash + 8 * paw, -5 * wash)
      j(43, 0, -8 * wash + 7 * rub, 5 * wash)
      j(16, -12 * b(t, 5.22, 0.33, 1))
      j(20, 8 * b(t, 11.64, 0.42, 1))
      j(99, 5.1 * r(t, 4.42, 1.18, 0.68, 1.07))
    },
  ],
  alligator: [
    0,
    21.6,
    (t, j) => {
      // A long bask and a slow change in gape. Exclude the final attack turn.
      const close = r(t, 1.69, 2.34, 6.24, 2.91),
        watch = r(t, 4.39, 1.71, 2.45, 1.68)
      const swallow = b(t, 6.9, 1.32, 1)
      j(12, -2.7 * watch, 1.65 * close)
      j(13, -3.3 * watch, 1.53 * close)
      j(14, -2 * watch, 2.56 * close)
      j(15, 0, -15.75 * close + 2 * swallow)
      j(16, 0, 2.36 * swallow)
      j(97, 3.34 * r(t, 13.57, 2.03, 1.14, 2.55))
      j(99, 4.42 * r(t, 14.02, 2.11, 1.19, 2.48))
    },
  ],
  goat: [
    0.02,
    14.6,
    (t, j) => {
      const chew = b(t, 0.45, 0.69, 4) + b(t, 9.02, 0.64, 5)
      const nose = r(t, 4.16, 0.93, 2.26, 1.08),
        turn = r(t, 8.14, 0.78, 2.49, 0.97)
      j(7, -5.7 * turn, 10 * nose)
      j(8, -5.4 * turn, 9 * nose)
      j(9, -7.8 * turn, 8.5 * nose)
      j(10, -11 * turn, 9.4 * nose + 1.26 * chew, 4 * turn)
      j(21, 2.8 * chew, 5.25 * chew)
      j(13, -11 * b(t, 3.39, 0.31, 2), 0, 8 * turn)
      j(17, 14 * b(t, 12.76, 0.286, 2))
      j(46, 8 * b(t, 6.14, 0.33, 2))
    },
  ],
  quail: [
    0.03,
    10.4,
    (t, j, peck) => {
      const down = r(t, 0.81, 0.51, 0.63, 0.4) + r(t, 4.66, 0.47, 1.44, 0.47)
      const tap = b(t, 1.27, 0.33, 2) + b(t, 5.14, 0.427, 3)
      peck(0.883 * down + 0.113 * tap)
      const watch = r(t, 2.72, 0.24, 0.66, 0.23) - r(t, 7.45, 0.29, 0.95, 0.32)
      j(5, 11 * watch)
      j(6, 17 * watch, -8 * Math.abs(watch), 4 * watch)
      j(7, 6 * watch, 0, -6 * b(t, 9.1, 0.36, 2))
    },
  ],
}

// Keep the source eyelids, including the alligator’s inner membranes. A
// brief local blend retains their curved path without copying root motion.
const blinks = {
  kangaroo: [3, [25, 26], (t) => r(t, 2.14, 0.074, 0.035, 0.126) + r(t, 8.48, 0.091, 0.044, 0.164)],
  wombat: [4.158, [8, 9, 14, 15], (t) => r(t, 6.11, 0.106, 0.064, 0.175) + r(t, 11.44, 0.09, 0.04, 0.161)],
  quoll: [0.947, [36, 37, 38, 39], (t) => r(t, 3.54, 0.071, 0.036, 0.129) + r(t, 9.43, 0.101, 0.042, 0.127)],
  emu: [
    5,
    [20, 21],
    (t) =>
      r(t, 2.81, 0.061, 0.025, 0.089) + r(t, 8.04, 0.068, 0.015, 0.083) + r(t, 13.43, 0.06, 0.021, 0.104),
  ],
  raccoon: [
    14.474,
    [17, 18, 21, 22],
    (t) => r(t, 1.18, 0.082, 0.026, 0.13) + r(t, 6.15, 0.087, 0.031, 0.167) + r(t, 10.94, 0.075, 0.05, 0.16),
  ],
  goat: [
    13.658,
    [15, 16, 19, 20],
    (t) =>
      r(t, 3.62, 0.106, 0.031, 0.124) + r(t, 8.18, 0.071, 0.032, 0.109) + r(t, 13.3, 0.089, 0.036, 0.127),
  ],
  alligator: [
    17.263,
    [
      18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 35, 39, 40, 41, 42, 43, 44, 45, 46, 47, 48,
      49, 50, 51, 52, 53, 56,
    ],
    (t) => r(t, 3.94, 0.24, 0.31, 0.52) + r(t, 15.92, 0.31, 0.82, 0.59),
  ],
}

export function animateRig({ name, raw, body, mixer, phase }) {
  const spec = routines[name]
  if (!spec || !mixer) return null
  let bones
  raw.traverse((m) => {
    if (!bones && m.isSkinnedMesh) bones = m.skeleton.bones
  })
  const [stamp, period, pose] = spec
  const blink = blinks[name]
  function key(at, only) {
    mixer.setTime(at)
    const snapshot = []
    for (let i = 0; i < bones.length; i++) {
      if (only && !only.includes(i)) continue
      snapshot[i] = { q: bones[i].quaternion.clone(), p: bones[i].position.clone() }
    }
    return snapshot
  }
  const closed = blink ? key(blink[0], blink[1]) : null
  const low = name === 'quail' ? key(4.44) : null
  const stand = key(stamp)
  body.updateWorldMatrix(true, true)
  const local = body.matrixWorld.clone().invert()
  const euler = new T.Euler(0, 0, 0, 'YXZ'),
    offset = new T.Quaternion(),
    cache = []
  function move(i, yaw = 0, pitch = 0, roll = 0) {
    const bone = bones[i]
    if (!cache[i]) {
      const parent = local.clone().multiply(bone.parent.matrixWorld)
      const basis = new T.Quaternion()
      parent.decompose(new T.Vector3(), basis, new T.Vector3())
      cache[i] = [basis.normalize(), basis.clone().invert()]
    }
    const [frame, inverse] = cache[i]
    const rad = Math.PI / 180
    offset.setFromEuler(euler.set(pitch * rad, yaw * rad, roll * rad, 'YXZ'))
    offset.premultiply(inverse).multiply(frame)
    if (!low) bone.quaternion.copy(stand[i].q)
    bone.quaternion.premultiply(offset)
  }
  // Blend the alert and peck frames through the whole chain. Both feet
  // occupy identical positions, unlike replaying the source's abrupt cut.
  function peck(weight) {
    for (let i = 0; i < bones.length; i++) {
      bones[i].position.lerpVectors(stand[i].p, low[i].p, weight)
      bones[i].quaternion.slerpQuaternions(stand[i].q, low[i].q, weight)
    }
  }
  return player(period, phase, (t) => {
    pose(t, move, peck)
    if (blink) {
      const amount = blink[2](t)
      for (const i of blink[1]) {
        bones[i].position.lerpVectors(stand[i].p, closed[i].p, amount)
        bones[i].quaternion.slerpQuaternions(stand[i].q, closed[i].q, amount)
      }
    }
  })
}
