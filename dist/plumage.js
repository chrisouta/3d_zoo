import { smooth as s, TAU } from './space.js'
import { sculpt, curve, event, clock } from './articulate.js'
const { abs, sin, cos } = Math

function perched(r) {
  const parrot = r.name === 'macaw',
    snow = r.name === 'owl'
  const local = clock(r.phase, 16.33)
  return sculpt(r, (add, b) => {
    // The base and branch are part of the owl scans. The beak must move
    // with the cranium while both feet and the bark stay attached.
    if (parrot) {
      add('chest', [0, 0.603, 0.137], (x, y, z) => s(0.604, 0.726, y) * s(-0.127, 0.075, z))
      add(
        'head',
        [0, 0.874, 0.328],
        (x, y, z) => s(0.668, 0.878, y) * s(0.133, 0.326, z + 0.5 * (y - 0.76)),
        'chest',
      )
      add('fan', [0, 0.561, 0.022], (x, y, z) => s(-0.024, -0.174, z) * s(0.661, 0.416, y))
    } else {
      add('chest', [0, 0.461, 0], (x, y, z) => s(0.261, 0.56, y))
      add('head', [0, snow ? 0.746 : 0.704, 0.137], (x, y, z) => s(0.55, 0.677, y), 'chest')
    }
    return (dt, time) => {
      const t = local(time)
      if (parrot) {
        const tidy = event(t, 13.43, 4.7, 0.84, 2.104, 0.737)
        const investigate = event(t, 13.43, 0.68, 0.39, 0.61, 0.536)
        const glimpse = curve(
          t,
          13.43,
          [
            0, 0.13, 0.8, -0.4, 1.9, -0.4, 2.4, 0.225, 4, 0.225, 5.75, 0.91, 7.44, 0.91, 8.35, 0.105, 9.28,
            0.105, 9.78, -0.217, 12.76, 0.13,
          ],
        )
        b.chest.rotation.set(
          0.129 * investigate + 0.084 * tidy + 0.019 * sin(t * 2.9),
          0.243 * tidy,
          0.095 * investigate,
        )
        b.head.rotation.set(
          0.189 * investigate + tidy * (0.438 + 0.089 * sin(6.77 * t)),
          glimpse,
          -0.236 * investigate + 0.111 * tidy,
        )
        b.fan.rotation.set(0.084 * tidy + 0.147 * investigate, 0.092 * tidy, 0)
      } else if (snow) {
        const hunt = event(t, 15.87, 8.31, 0.45, 1.33, 0.79)
        const turn = curve(
          t,
          15.87,
          [
            0, 0.19, 1.36, 0.19, 2.19, -0.569, 4.78, -0.569, 5.38, -0.144, 7.44, -0.144, 8.01, 0.807, 10.48,
            0.807, 11.02, 0.926, 13.82, 0.926, 14.935, 0.19,
          ],
        )
        b.chest.rotation.set(0.053 * hunt + 0.008 * sin(1.84 * t), 0.243 * turn, 0)
        b.head.rotation.set(0.201 * hunt - 0.046, 0.757 * turn, -0.192 * hunt + 0.054 * sin(1.23 * t))
      } else {
        const focus = event(t, 13.65, 3.55, 0.37, 1.91, 0.73)
        const turn = curve(
          t,
          13.65,
          [
            0, -0.17, 1.36, -0.17, 2, 0.56, 3.3, 0.56, 3.68, 0.74, 6.18, 0.74, 7.13, -0.822, 10.01, -0.822,
            10.53, -0.497, 12, -0.497, 12.7, -0.17,
          ],
        )
        b.chest.rotation.set(0.013 * sin(t * 2.29), 0.171 * turn, 0.042 * focus)
        b.head.rotation.set(
          0.168 * focus - 0.081,
          0.829 * turn,
          0.245 * focus - 0.113 * event(t, 13.65, 8.93, 0.36, 0.78, 0.36),
        )
      }
    }
  })
}

function wader(r) {
  const local = clock(r.phase, 19.65)
  return sculpt(r, (add, b) => {
    add('crop', [0.084, 0.573, 0.175], (x, y, z) => s(0.507, 0.61, y) * s(0.045, 0.191, z))
    add('bend', [0.079, 0.795, 0.239], (x, y, z) => s(0.614, 0.789, y), 'crop')
    add('bill', [0.083, 0.926, 0.391], (x, y, z) => s(0.823, 0.919, y + 0.43 * (z - 0.31)), 'bend')
    return (dt, time) => {
      const t = local(time)
      const comb = event(t, 19.65, 4.133, 1.22, 3.37, 1.59)
      const watch = event(t, 19.65, 11.19, 0.67, 2.49, 0.848)
      const yaw = curve(
        t,
        19.65,
        [
          0, 0.15, 1.04, -0.268, 3, -0.268, 5.53, -0.87, 8.77, -0.87, 10.2, 0.056, 11.97, 0.46, 13.98, 0.46,
          16.3, -0.182, 18.79, 0.15,
        ],
      )
      const nibble = comb * sin(t * 5.87)
      b.crop.rotation.set(-0.267 * comb + 0.079 * watch + 0.043 * sin(0.781 * t), 0.33 * yaw, 0.106 * comb)
      b.bend.rotation.set(0.289 * comb - 0.114 * watch, 0.47 * yaw, 0.198 * comb)
      b.bill.rotation.set(0.316 * comb + 0.137 * nibble - 0.129 * watch, 0.5 * yaw, 0.061 * cos(1.12 * t))
    }
  })
}

function raptor(r) {
  const local = clock(r.phase, 9.82)
  return sculpt(r, (add, b) => {
    for (let side of [-1, 1]) {
      const arm = 'arm' + side
      add(
        arm,
        [side * 0.056, 0.705, 0.082],
        (x, y, z) => s(0.045, 0.107, x * side) * s(0.352, 0.638, y) * s(-0.441, -0.282, z),
      )
      add('wrist' + side, [side * 0.223, 0.701, 0.083], (x, y, z) => s(0.167, 0.263, x * side), arm)
      add(
        'feather' + side,
        [side * 0.366, 0.714, 0.07],
        (x, y, z) => s(0.301, 0.418, x * side),
        'wrist' + side,
      )
    }
    add('head', [0, 0.69, 0.288], (x, y, z) => s(0.246, 0.383, z))
    add('rudder', [0, 0.739, -0.173], (x, y, z) => s(-0.186, -0.332, z) * s(0.178, 0.072, abs(x)))
    // The scan has the talons pointing down. Tuck them backwards in flight.
    add('feet', [0, 0.346, 0.041], (x, y, z) => s(0.427, 0.226, y))
    return (dt, time) => {
      const t = local(time)
      const active = event(t, 9.82, 0.4, 0.32, 1.44, 0.52) + 0.78 * event(t, 9.82, 5.4, 0.28, 0.81, 0.39)
      const stroke = t * 15.38 + 0.313 * sin(2.07 * t)
      const wave = sin(stroke) - 0.119 * cos(2 * stroke)
      const fold = 0.5 + 0.5 * cos(stroke - 0.41)
      for (let side of [-1, 1]) {
        const dihedral = 0.058 + 0.026 * sin(2.29 * t + side)
        b['arm' + side].rotation.set(
          0.141 * active * cos(stroke),
          side * active * (0.163 * fold - 0.047),
          side * (dihedral + active * (0.624 * wave + 0.105)),
        )
        b['wrist' + side].rotation.set(
          0.114 * active * cos(stroke - 0.61),
          side * (0.248 * active * fold),
          side * (0.032 + active * (0.389 * sin(stroke - 0.97) - 0.227)),
        )
        b['feather' + side].rotation.set(
          0.07 * active * cos(stroke - 0.98),
          0,
          side * (0.056 + 0.164 * active * sin(stroke - 1.6)),
        )
      }
      b.rudder.rotation.set(
        0.056 * sin(1.67 * t) + 0.078 * active * sin(stroke - 0.81),
        0.113 * sin(0.836 * t),
        0,
      )
      b.head.rotation.set(
        0.119 + 0.112 * event(t, 8.89, 2.03, 0.718, 1.83, 0.77),
        0.194 * sin(0.742 * t),
        0.196,
      )
      b.feet.rotation.x = 1.09
      r.body.position.y = r.w * 0.012 * active * cos(stroke - 0.74)
    }
  })
}

const groups = {
  emperor: [0, 0.846, 0.027, 0.144, 1.19],
  littlepeng: [0, 0.757, 0.181, 0.253, 1.95],
  afpeng: [0, 0.787, 0.155, 0.212, 1.603],
  chick: [0, 0.775, 0.074, 0.154, 1.327],
}
function penguin(r) {
  const n = r.name,
    [x0, y0, z0, spread, pace] = groups[n]
  const local = clock(r.phase, 14.39)
  const chick = n === 'chick'
  const track = r.opt.track
  return sculpt(r, (add, b) => {
    add('breast', [0, 0.203, 0], (x, y, z) => s(0.113, 0.518, y))
    add('neck', [x0, y0 - 0.116, z0], (x, y, z) => s(y0 - 0.147, y0 + 0.022, y), 'breast')
    add('head', [x0, y0 + 0.034, z0], (x, y, z) => s(y0 - 0.048, y0 + 0.078, y), 'neck')
    for (const side of [-1, 1]) {
      add(
        'fin' + side,
        [0.321 * side, 0.573, 0.04],
        (x, y, z, m) => (m.userData.flipper === side ? s(0.609, 0.465, y) : 0),
        'breast',
      )
      if (chick)
        add('foot' + side, [side * 0.19, 0.103, -0.08], (x, y, z, m) => (m.userData.foot === side ? 1 : 0))
    }
    return (dt, time) => {
      const t = local(time)
      let turn, pitch, lean, raise
      if (n === 'emperor') {
        raise = event(t, 19.2, 2.69, 0.881, 2.44, 1.02)
        turn = curve(
          t,
          19.2,
          [
            0, -0.19, 2, 0.116, 3.7, 0.116, 6, 0.073, 7.89, -0.561, 10.7, -0.561, 12.3, 0.399, 15, 0.399,
            16.47, -0.19,
          ],
        )
        pitch = -0.309 * raise + 0.278 * event(t, 19.2, 11.3, 0.953, 2.641, 1.53)
        lean = -0.035 * raise
      } else if (n === 'afpeng') {
        raise = event(t, 12.81, 7.63, 0.37, 1.86, 0.75)
        turn = curve(
          t,
          12.81,
          [
            0, 0.128, 0.81, 0.128, 1.219, -0.381, 2.732, -0.381, 3.26, 0.492, 5.586, 0.492, 6.41, -0.112, 8.9,
            -0.112, 9.54, 0.128,
          ],
        )
        pitch = 0.473 * event(t, 12.81, 3.26, 0.96, 1.056, 0.655) - 0.113 * raise
        lean = 0.164 * pitch
      } else if (n === 'littlepeng') {
        raise = event(t, 9.281, 1.77, 0.437, 1.183, 0.61)
        turn = curve(
          t,
          9.281,
          [
            0, 0.047, 0.55, -0.273, 2.1, -0.273, 2.61, 0.327, 4.165, 0.327, 4.61, 0.029, 5.84, 0.029, 6.31,
            -0.347, 8.19, -0.347, 9.1, 0.047,
          ],
        )
        pitch = 0.331 * event(t, 9.281, 5.07, 0.59, 1.48, 0.79) - 0.299 * raise
        lean = 0.247 * pitch
      } else {
        raise = 0
        turn = 0.337 * sin(t * 1.14) * event(t, 8.88, 0.18, 1.32, 4.76, 0.69)
        pitch = -0.294 * event(t, 8.88, 2.64, 0.42, 1.72, 0.529)
        lean = 0.072 * pitch
      }
      b.breast.rotation.set(lean + 0.013 * sin(t * pace), 0.059 * turn, 0.031 * sin(0.728 * t))
      b.neck.rotation.set(0.526 * pitch, 0.353 * turn, -0.033 * sin(t * 0.812))
      b.head.rotation.set(0.474 * pitch, 0.588 * turn, 0.112 * turn)
      if (!chick)
        for (const side of [-1, 1]) {
          const paddle = raise * (0.83 + 0.25 * sin(t * 7.52 + side * 0.482))
          b['fin' + side].rotation.set(0.102 * paddle, 0, side * spread * paddle)
        }
      if (chick) {
        const cycle = track ? track.travel / track.stride : 0
        const reach = track ? track.stride / r.h : 0
        b.breast.rotation.z = -0.064 * sin(cycle * TAU)
        for (const side of [-1, 1]) {
          const foot = b['foot' + side]
          const u = cycle + (side > 0 ? 0.042 : 0.542)
          const swing = u - Math.floor(u)
          const swingPhase = s(0.583, 1, swing)
          foot.position.z = (-0.08 * r.d) / r.h + reach * (0.292 - swing + swingPhase)
          foot.position.y = 0.103 + (track ? 0.038 : 0) * sin(swingPhase * Math.PI)
        }
      }
    }
  })
}
export function bird(r) {
  if (groups[r.name]) return penguin(r)
  if (r.name === 'flamingo') return wader(r)
  if (r.name === 'eagle') return raptor(r)
  if (['macaw', 'owl', 'ghowl'].includes(r.name)) return perched(r)
  return null
}
