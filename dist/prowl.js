import { smooth as s } from './space.js'
import { sculpt, curve, event, clock } from './articulate.js'
const { abs, sin, cos } = Math

// Crown, throat, shoulders and tail coordinates in each scanned pose.
// A lion enters a call from a nearly closed jaw. The lioness answers
// after a pause. The three cats do not share a root transform.
const hunt = {
  lion: {
    neck: [0.095, 0.24, 0.63],
    head: [0.3, 0.797],
    jaw: [0.364, 0.764, 0.805],
    tail: [0.331, 0.592, 0.092, 0.387, 0.212],
    rate: 1.75,
    pose(t) {
      const call = event(t, 22, 3.54, 1.12, 2.4, 1.64)
      const breath = event(t, 22, 8.73, 0.54, 0.42, 0.71)
      return [
        curve(
          t,
          22,
          [0, 0, 2.7, -0.13, 5.1, 0.063, 7, 0.063, 10, 0.21, 13, 0.21, 16.9, -0.146, 19.5, -0.146, 22, 0],
        ),
        0.315 - 0.365 * call - 0.178 * breath,
        0.023 * sin(t * 1.35) * call,
        -0.692 + 0.65 * call + 0.24 * breath + 0.055 * call * sin(7.5 * t),
        0.18 + 0.72 * call,
      ]
    },
  },
  lioness: {
    neck: [0.093, 0.261, 0.662],
    head: [0.325, 0.805],
    jaw: [0.368, 0.764, 0.801],
    tail: [0.29, 0.633, -0.036, 0.365, 0.188],
    rate: 2.03,
    pose(t) {
      const call = event(t, 22, 9.3, 0.96, 2.76, 1.32)
      return [
        curve(
          t,
          22,
          [
            0, 0.06, 2.75, 0.237, 5, 0.237, 7.1, -0.28, 8.4, -0.28, 10, -0.04, 13, -0.04, 14.4, -0.162, 18,
            0.21, 22, 0.06,
          ],
        ),
        0.347 - 0.39 * call + 0.061 * sin(t * 1.5),
        -0.046 * call,
        -0.694 + 0.621 * call + 0.047 * call * sin(9 * t),
        0.43 + 0.4 * call,
      ]
    },
  },
  cub: {
    neck: [0.184, 0.293, 0.647],
    head: [0.359, 0.743],
    tail: [0.231, 0.671, 0.02, 0.349, 0.463],
    rate: 3.72,
    pose(t) {
      const scent = event(t, 9.79, 0.65, 0.643, 1.63, 0.88)
      return [
        curve(
          t,
          9.79,
          [
            0, 0.051, 0.87, 0.218, 2.49, 0.218, 3.86, -0.316, 5.37, -0.316, 6, 0.067, 7.68, 0.067, 8.27,
            0.208, 9.79, 0.051,
          ],
        ),
        0.298 * scent - 0.128 + 0.037 * scent * sin(11 * t),
        0.094 * sin(t * 1.21),
        0,
        0.41 + 0.38 * scent,
      ]
    },
  },
  hyena: {
    neck: [0.119, 0.278, 0.697],
    head: [0.288, 0.702],
    jaw: [0.375, 0.609, 0.565],
    tail: [0.334, 0.64, -0.017, 0.412, 0.559],
    rate: 3.53,
    pose(t) {
      const scent = event(t, 12.74, 0.81, 1.12, 2.24, 1.34)
      const alert = event(t, 12.74, 7.28, 0.6, 1.97, 1.17)
      return [
        0.108 * scent * sin(t * 3.28) - 0.326 * alert + 0.134 * event(t, 12.74, 5, 0.66, 0.54, 0.62),
        0.252 * scent - 0.217 * alert + 0.024 * scent * sin(10.3 * t),
        0.105 * alert,
        -0.093 + 0.075 * cos(7.2 * t + 0.45 * sin(t)),
        0.21 + 0.57 * alert,
      ]
    },
  },
  cheetah: {
    neck: [0.168, 0.297, 0.751],
    head: [0.378, 0.837],
    tail: [0.372, 0.794, 0.063, 0.428, 0.442],
    rate: 2.73,
    pose(t) {
      const aim = event(t, 13.55, 3.78, 0.78, 3.618, 0.95)
      return [
        curve(
          t,
          13.55,
          [
            0, 0.018, 0.85, 0.018, 1.65, -0.27, 3.45, -0.27, 4.27, 0.095, 7.7, 0.095, 8.31, 0.284, 10.3,
            0.284, 12.72, 0.018,
          ],
        ),
        -0.106 + 0.133 * aim + 0.018 * sin(3.21 * t),
        -0.042 * aim,
        0,
        0.24 + 0.53 * event(t, 13.55, 8.48, 0.91, 1.55, 1.6),
      ]
    },
  },
  leopard: {
    neck: [0.122, 0.284, 0.645],
    head: [0.333, 0.672],
    tail: [0.331, 0.725, 0.02, 0.417, 0.412],
    rate: 2.41,
    pose(t) {
      const crouch = event(t, 14.22, 0.47, 1.58, 2.33, 1.73)
      return [
        0.156 * crouch * sin(1.37 * t) - 0.248 * event(t, 14.22, 7.19, 0.73, 3.16, 1.92),
        -0.091 + 0.236 * crouch + 0.022 * crouch * sin(9.4 * t),
        0.062 * event(t, 14.22, 5.1, 0.77, 0.44, 0.47),
        0,
        0.38 + 0.24 * crouch,
      ]
    },
  },
  tiger: {
    neck: [0.087, 0.235, 0.667],
    head: [0.293, 0.763],
    tail: [0.283, 0.619, 0, 0.358, 0.258],
    rate: 1.55,
    pose(t) {
      const sniff = event(t, 17.73, 3.35, 1.12, 2.16, 1.06)
      const down = event(t, 17.73, 11.31, 1.46, 1.21, 1.95)
      return [
        curve(
          t,
          17.73,
          [
            0, 0.02, 1.82, 0.33, 3.31, 0.33, 5.11, 0.181, 6.35, 0.181, 8.83, -0.278, 11.6, -0.278, 14.84,
            0.094, 17.73, 0.02,
          ],
        ),
        -0.187 * sniff + 0.234 * down + 0.019 * sniff * sin(8.61 * t),
        -0.07 * sniff,
        0,
        0.43 + 0.289 * down,
      ]
    },
  },
  wolf: {
    neck: [0.064, 0.235, 0.627],
    head: [0.261, 0.751],
    tail: [0.281, 0.66, 0, 0.361, 0.441],
    rate: 2.34,
    pose(t) {
      const breeze = event(t, 17.27, 2.14, 1.28, 2.95, 1.61)
      return [
        curve(
          t,
          17.27,
          [
            0, 0.054, 1.4, -0.25, 2.5, -0.25, 4.39, 0.084, 6, 0.084, 7.64, 0.342, 9.61, 0.342, 10.45, -0.073,
            14.68, -0.073, 17.27, 0.054,
          ],
        ),
        -0.336 * breeze + 0.03 * breeze * cos(11.25 * t) + 0.079 * event(t, 17.27, 9.36, 0.74, 2, 0.75),
        0.074 * breeze,
        0,
        0.22 + 0.38 * breeze,
      ]
    },
  },
  brown: {
    neck: [0.061, 0.193, 0.591],
    head: [0.298, 0.729],
    rate: 1.49,
    pose(t) {
      const nose = event(t, 18.43, 0.67, 2.68, 4.47, 2.11)
      const lift = event(t, 18.43, 11.83, 1.7, 1.59, 2)
      return [
        0.195 * nose * sin(0.91 * t) - 0.223 * lift,
        0.388 * nose - 0.231 * lift + 0.031 * lift * sin(6.32 * t),
        0.063 * lift,
        0,
        0,
      ]
    },
  },
}

export function carnivore(r) {
  const n = r.name,
    spec = hunt[n]
  if (!spec) return null
  const { neck, head, tail, jaw, pose, rate } = spec
  const dir = n === 'brown' ? -1 : 1
  const local = clock(r.phase, 17.1)
  const lion = n === 'lion' || n === 'lioness'
  const high = (y, z) => s(0.303, 0.585, y + 0.362 * Math.max(0, dir * z - 0.263))
  const arc = (y, z) => dir * z + 0.121 * (y - 0.618)
  return sculpt(r, (add, b) => {
    add('chest', [0, 0.47, 0.02], (x, y, z) => s(0.228, 0.505, y) * s(0.254, 0.061, abs(z)))
    add('neck', [0, neck[2], dir * neck[0]], (x, y, z) => s(neck[0], neck[1], arc(y, z)) * high(y, z))
    add(
      'head',
      [0, head[1], dir * head[0]],
      (x, y, z) => s(head[0] - 0.115, head[0] + 0.043, arc(y, z)) * high(y, z),
      'neck',
    )
    if (n === 'cheetah') {
      // Front and rear paws touch in the scan. Use the connected
      // foreleg and claw islands below the wrist to avoid pulling the
      // rear toes forward with their neighbours.
      const right = (x, y, z, mesh, j) => {
        if (y < 0.233 && mesh.geometry.attributes.position.count === 5793)
          return (j >= 2721 && j <= 3189) || (j >= 4479 && j < 4664) ? 1 : 0
        return s(0.013, 0.113, x) * s(-0.064, -0.012, z - 0.073 * y) * s(0.14, 0.08, z)
      }
      add('wrist', [0.26, 0.352, 0.061], (x, y, z, m, j) => right(x, y, z, m, j) * s(0.518, 0.241, y))
      add('paw', [0.247, 0.118, 0.023], (x, y, z, m, j) => right(x, y, z, m, j) * s(0.201, 0.081, y), 'wrist')
    }
    if (n === 'leopard') {
      const near = (x, y, z) => s(0.131, 0.255, z) * s(0.158, 0.006, x) * s(0.477, 0.254, y)
      add('wrist', [-0.121, 0.348, 0.217], near)
      add('paw', [-0.1, 0.132, 0.322], (x, y, z) => near(x, y, z) * s(0.228, 0.097, y), 'wrist')
    }
    if (jaw)
      add(
        'jaw',
        [0, jaw[1], jaw[0]],
        (x, y, z) => s(jaw[0] - 0.014, jaw[0] + 0.048, z) * s(jaw[2] + 0.025, jaw[2] - 0.083, y),
        'head',
      )
    if (tail) {
      const [base, root, X, end, h] = tail
      const endWeight = (x, y, z) => {
        if (n === 'lion' || n === 'lioness')
          return s(0.307, 0.37, -z) * s(0.07, -0.06, x) * s(0.055, 0.185, y)
        if (n === 'cheetah') return s(0.374, 0.414, -z) * s(-0.071, 0.074, x) * s(0.28, 0.34, y)
        if (n === 'tiger') return s(0.235, 0.29, -z) * s(0.193, 0.071, abs(x)) * s(0.078, 0.149, y)
        if (n === 'leopard') return s(0.316, 0.371, -z) * s(0.137, 0.209, y)
        if (n === 'hyena') return s(0.358, 0.409, -z) * s(0.375, 0.437, y)
        if (n === 'wolf') return s(0.295, 0.374, -z) * s(0.154, 0.221, y)
        return s(0.259, 0.372, -z) * s(0.252, 0.39, y)
      }
      add('tail', [X, root, -base], (x, y, z) => endWeight(x, y, z) * s(root + 0.04, root - 0.159, y))
      add('tip', [X, h, -end], (x, y, z) => endWeight(x, y, z) * s(h + 0.073, h - 0.135, y), 'tail')
    }
    return (dt, time) => {
      const t = local(time)
      const [yaw, pitch, roll, close, tailing] = pose(lion ? time : t)
      const breath = sin(t * rate + 0.26 * sin(t * 0.812))
      b.chest.scale.set(1 + 0.021 * breath, 1 + 0.013 * breath, 1)
      b.neck.rotation.set(dir * (pitch * 0.508 + 0.014 * breath), yaw * 0.495, roll * 0.25)
      b.head.rotation.set(dir * pitch * 0.492, yaw * 0.505, roll * 0.75)
      if (n === 'cheetah') {
        const forwards = event(t, 13.55, 3.62, 0.851, 4.24, 1.064)
        const lift = event(t, 13.55, 3.57, 0.352, 0.114, 0.457) + event(t, 13.55, 8.69, 0.418, 0.191, 0.554)
        b.wrist.position.z = (0.061 * r.d) / r.h + 0.063 + 0.085 * forwards
        b.wrist.position.y = 0.352 + 0.068 * lift
        b.paw.rotation.x = 0.268 * lift
        b.chest.position.z = (0.02 * r.d) / r.h + 0.019 * forwards
      } else if (n === 'leopard') {
        const low = event(t, 14.22, 0.47, 1.58, 2.33, 1.73)
        const lift = event(t, 14.22, 0.57, 0.292, 0.11, 0.44) + event(t, 14.22, 4.85, 0.352, 0.08, 0.54)
        b.chest.position.y = 0.47 - 0.045 * low
        b.wrist.position.z = (0.217 * r.d) / r.h - 0.106 * (1 - low)
        b.wrist.position.y = 0.348 + 0.073 * lift
        b.paw.rotation.x = 0.142 * lift
      }
      if (jaw) b.jaw.rotation.x = close
      if (tail) {
        const beat = rate * t * 0.79 + sin(t * 0.541)
        const lash = event(t, 9.49, 0.6, 0.35, 0.92, 0.72)
        const amount = tailing * (lion ? 0.53 : 1)
        b.tail.rotation.set(0.047 * amount, 0.151 * sin(beat) * amount, 0.284 * sin(beat - 0.274) * amount)
        b.tip.rotation.set(
          0.127 * amount * (1 + sin(beat - 0.9)),
          0.34 * sin(beat - 1.09) * amount,
          0.252 * lash * sin(6.1 * t),
        )
      }
    }
  })
}
