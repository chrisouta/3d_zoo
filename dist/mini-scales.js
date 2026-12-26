import * as T from './three.module.min.js'
import { sin, abs, ramp, event, timing } from './mini-joints.js'

// The tongue is attached to the same jaw transform that moves the scanned head.
// Draw the two tines and the taper in a single mesh. Retraction takes place
// along the shaft at the lip so the two tips never turn into a floating V.
function fork(body, span, head, lip, length, yaw, colour) {
  const pos = [],
    index = []
  function shaft(from, to, bend, radius, end) {
    const first = pos.length / 3,
      sides = 7,
      count = 6
    for (let i = 0; i <= count; i++) {
      const u = i / count,
        r = radius + (end - radius) * u
      for (let j = 0; j < sides; j++) {
        const a = (j * 2 * Math.PI) / sides
        pos.push(bend * u ** 1.25 + r * Math.cos(a), r * sin(a) * 0.74, from + (to - from) * u)
        if (i === count) continue
        const k = first + i * sides + j,
          n = first + i * sides + ((j + 1) % sides)
        index.push(k, n, n + sides, k, n + sides, k + sides)
      }
    }
  }
  shaft(-0.09, 0.68, 0, 0.029, 0.017)
  for (const s of [-1, 1]) shaft(0.63, 1, 0.086 * s, 0.011, 0.002)
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  geo.setIndex(index)
  geo.computeVertexNormals()
  const tongue = new T.Mesh(geo, new T.MeshStandardMaterial({ color: colour, roughness: 0.43 }))
  body.add(tongue)
  tongue.castShadow = true
  tongue.matrixAutoUpdate = false
  const p = new T.Vector3(...lip).multiply(span),
    size = new T.Vector3(),
    e = new T.Euler(0, 0, 0, 'YXZ')
  return (t, start, hold, count, pitch) => {
    const u = t - start
    const stretch = event(u, 0, 0.16, hold, 0.135)
    tongue.visible = stretch > 0.089
    if (!tongue.visible) return
    const twitch = sin((2 * Math.PI * count * u) / (hold + 0.16))
    size.set(length, length, length * stretch * (0.94 + 0.06 * twitch))
    tongue.matrix
      .makeRotationFromEuler(e.set(pitch + 0.13 * twitch, yaw + 0.06 * sin(17 * u), 0))
      .scale(size)
      .setPosition(p)
      .premultiply(head.matrix)
    tongue.matrixWorldNeedsUpdate = true
  }
}

export const scales = {
  komodo(j, span, body) {
    const neck = j([-0.337, 0.64, 0.121], (x, y, z) => ramp(0.108, 0.204, z) * ramp(0.4, 0.69, y))
    const head = j([-0.354, 0.86, 0.206], (x, y, z) => ramp(0.183, 0.232, z) * ramp(0.62, 0.81, y), neck)
    const tip = j([0.213, 0.12, -0.143], (x, y, z) => ramp(0.108, 0.301, x))
    const taste = fork(body, span, head, [-0.3, 0.886, 0.277], 0.218, 0.65, 0xd6b17c)
    return (t) => {
      const u = timing(t, 14.2)
      const reach = event(u, 0.28, 1.27, 1.53, 1.98),
        look = event(u, 6.21, 1.84, 1.46, 2.52)
      neck(0.162 * reach - 0.071 * look, 0.235 * look - 0.156 * reach, 0, 0, 0.009 * sin(2.07 * t))
      head(0.076 * reach, -0.119 * reach + 0.168 * look, 0.05 * look)
      tip(0, 0.146 * event(u, 2.43, 3.3, 1.52, 4.27))
      taste(u, u < 2.1 ? 1.18 : u < 5 ? 2.36 : 8.09, 0.362, 2, 0.161)
    }
  },
  chameleon(j, span) {
    // Two bark materials precede the skin on this perch.
    const skin = (m) => Number(m.endsWith('Default'))
    const neck = j(
      [0.086, 0.764, 0.179],
      (x, y, z, m) => skin(m) * ramp(0.131, 0.039, x) * ramp(0.588, 0.715, y),
    )
    // Centres of the two turrets fitted independently to the scan. The
    // pupil and its scales turn together without twisting the eye socket.
    const eyes = [
      [-0.006, 0.779, 0.178],
      [0.016, 0.779, 0.254],
    ].map(([a, b, c]) =>
      j(
        [a, b, c],
        (x, y, z, m) =>
          skin(m) * ramp(0.0136, 0.0084, Math.hypot((x - a) * span.x, (y - b) * span.y, (z - c) * span.z)),
        neck,
      ),
    )
    const tail = j(
      [0.29, 0.68, 0.069],
      (x, y, z, m) => skin(m) * ramp(0.703, 0.575, y) * ramp(0.145, 0.245, x),
    )
    const back = j(
      [0.167, 0.7, 0.126],
      (x, y, z, m) => skin(m) * ramp(0.7, 0.925, y) * ramp(0.05, 0.16, x) * ramp(0.328, 0.232, x),
    )
    return (t) => {
      const u = timing(t, 15.8)
      const fix = event(u, 0.61, 2.58, 2.27, 2.73),
        newFix = event(u, 8.29, 1.63, 2.3, 2.94)
      neck(
        -0.058 * fix,
        0.268 * fix - 0.206 * newFix,
        -0.115 * fix + 0.054 * newFix,
        0,
        0.004 * sin(1.48 * t),
      )
      eyes[0](0.118 * fix, -0.246 * event(u, 2.7, 0.29, 2.09, 0.73) + 0.173 * newFix)
      eyes[1](
        -0.151 * event(u, 0.28, 0.41, 1.53, 0.61),
        0.271 * event(u, 0.12, 0.43, 1.93, 0.84) - 0.222 * event(u, 7.77, 0.49, 1.18, 0.97),
      )
      tail(0, -0.091 * event(u, 3.5, 2.84, 0.9, 4), 0.065 * event(u, 4.6, 2.78, 1.9, 3.6))
      back(0, 0, 0, 0, 0.006 * sin(1.48 * t - 0.45))
    }
  },
  tortoise(j) {
    const head = j(
      [0, 0.53, 0.215],
      (x, y, z) => ramp(0.198, 0.295, z) * ramp(0.36, 0.602, y) * ramp(0.096, 0.047, abs(x)),
    )
    const fore = j(
      [0.154, 0.349, 0.203],
      (x, y, z) => ramp(0.115, 0.161, x) * ramp(0.15, 0.239, z) * ramp(0.43, 0.079, y),
    )
    return (t) => {
      const u = timing(t, 23.1)
      const lower = event(u, 0.42, 3.1, 2.22, 3.61),
        turn = event(u, 8.12, 3.52, 4.6, 4.9)
      const pull = event(u, 13.2, 2.1, 0.94, 3.5)
      head(
        0.163 * lower - 0.043 * turn,
        0.154 * turn - 0.102 * lower,
        0.042 * turn,
        0,
        -0.036 * pull + 0.005 * sin(1.22 * t),
        -0.023 * pull,
      )
      const shift = event(u, 5.63, 1.27, 0, 1.7)
      fore(-0.037 * shift, 0, 0, 0.007 * shift, 0.036 * shift, 0.006 * shift)
    }
  },
  cobra(j, span, body) {
    const hood = j([0, 0.091, 0.414], (x, y, z) => ramp(0.097, 0.36, y))
    const head = j([0, 0.833, 0.436], (x, y, z) => ramp(0.816, 0.93, y), hood)
    const [x, z] = cobraBend(-0.211, -0.323, span)
    const tail = j([x, 0.075, z], (x, y, z) => ramp(-0.307, -0.43, z))
    const taste = fork(body, span, head, [0, 0.949, 0.496], 0.059, 0, 0x561f38)
    return (t) => {
      const u = timing(t, 11.67)
      const focus = event(u, 0.5, 1.88, 0.75, 2.17) - event(u, 5.13, 1.31, 1.21, 2.17)
      const lean = event(u, 1.95, 0.51, 0.28, 1.78) + 0.7 * event(u, 7.2, 0.7, 0.37, 1.36)
      hood(0.05 * lean, 0.094 * focus, -0.103 * focus + 0.008 * sin(1.38 * t))
      head(0.151 * lean, -0.28 * focus + 0.056 * sin(1.84 * t), 0.047 * focus)
      tail(0, 0.132 * event(u, 5.5, 1.023, 0.2, 2.17))
      taste(u, u < 3 ? 2.225 : u < 6 ? 3.29 : 7.615, 0.238, 2, 0.17)
    }
  },
  agama(j) {
    const neck = j([-0.188, 0.497, 0.336], (x, y, z) => ramp(0.318, 0.415, z) * ramp(0.306, 0.627, y))
    const tail = j([0.3, 0.108, -0.337], (x, y, z) => ramp(-0.294, -0.417, z))
    return (t) => {
      const u = timing(t, 12.85)
      const show = event(u, 0.23, 0.7, 1.8, 0.89)
      const dip = event(u, 1.05, 0.17, 0.052, 0.23) + 0.71 * event(u, 1.72, 0.13, 0.048, 0.29)
      const wait = event(u, 5.18, 0.92, 2.32, 1.53)
      neck(-0.071 * show + 0.207 * dip, 0.23 * wait - 0.074 * show, 0.113 * wait, 0, 0.011 * sin(t * 2.39))
      tail(0, -0.192 * event(u, 3.61, 1.42, 0.84, 3.83))
    }
  },
  bearded(j) {
    // The driftwood, claw tips and elbows are part of the same photogrammetry.
    const neck = j([-0.107, 0.719, 0.229], (x, y, z) => ramp(0.163, 0.308, z) * ramp(0.524, 0.676, y))
    const chin = j(
      [-0.135, 0.76, 0.296],
      (x, y, z) => ramp(0.259, 0.337, z) * ramp(0.865, 0.752, y) * ramp(0.541, 0.684, y),
      neck,
    )
    return (t) => {
      const u = timing(t, 15.45)
      const attention = event(u, 0.34, 1.76, 1.51, 2.4)
      const answer = event(u, 7, 0.95, 2.23, 1.88)
      const dip = event(u, 8.05, 0.24, 0.055, 0.3) + 0.63 * event(u, 8.97, 0.2, 0.08, 0.56)
      neck(
        -0.096 * attention + 0.209 * dip - 0.05 * answer,
        -0.189 * attention + 0.112 * answer,
        0,
        0,
        0.012 * sin(1.39 * t),
      )
      chin(0, 0, 0, 0, -0.058 * answer - 0.014 * event(u, 2.71, 0.15, 0.13, 0.28))
    }
  },
  ringgecko(j) {
    const head = j(
      [0.052, 0.548, 0.268],
      (x, y, z) => ramp(0.242, 0.396, z) * ramp(0.288, 0.145, abs(x - 0.075)),
    )
    const tail = j([0.046, 0.33, -0.184], (x, y, z) => ramp(-0.156, -0.296, z))
    const toes = j([0.374, 0.18, 0.291], (x, y, z) => ramp(0.284, 0.395, x) * ramp(0.184, 0.254, z))
    return (t) => {
      const u = timing(t, 10.81)
      const focus = event(u, 0.26, 0.54, 1.16, 0.85)
      const see = event(u, 4.85, 0.9, 2, 1.24)
      head(-0.062 * focus - 0.025 * see, -0.242 * focus + 0.182 * see, 0, 0, 0.01 * sin(t * 3))
      tail(0, 0.128 * event(u, 1.8, 1.36, 0.42, 1.55) - 0.052 * event(u, 6.72, 0.65, 0.1, 1.27))
      const lift = event(u, 4.17, 0.23, 0.106, 0.284)
      toes(-0.148 * lift, -0.164 * lift, 0.15 * lift, 0, 0.032 * lift)
    }
  },
  mamushi(j, span, body) {
    const neck = j([0.14, 0.42, 0.201], (x, y, z) => ramp(0.131, 0.275, z) * ramp(0.054, 0.146, x))
    const head = j([0.209, 0.683, 0.292], (x, y, z) => ramp(0.244, 0.325, z) * ramp(0.068, 0.149, x), neck)
    const taste = fork(body, span, head, [0.222, 0.798, 0.433], 0.021, 0.036, 0x38222e)
    return (t) => {
      const u = timing(t, 14.83)
      const rise = event(u, 0.19, 1.42, 2.25, 2.72)
      const turn = event(u, 7.28, 1.84, 1.49, 2.83)
      neck(-0.083 * rise - 0.056 * turn, -0.192 * rise + 0.128 * turn)
      head(0.075 * rise + 0.045 * turn, -0.081 * rise + 0.194 * turn, 0.057 * turn)
      taste(u, u < 2.71 ? 1.56 : u < 6 ? 3.28 : 9.02, 0.37, 3, 0.206)
    }
  },
  iguana(j) {
    const skull = j([0.154, 0.845, 0.286], (x, y, z) => ramp(0.817, 0.93, y) * ramp(0.168, 0.313, z))
    const ribs = j(
      [0.094, 0.69, 0.113],
      (x, y, z) => ramp(0.648, 0.765, y) * ramp(0.9, 0.798, y) * ramp(0.276, 0.153, z),
    )
    return (t) => {
      const u = timing(t, 17.1)
      const lean = event(u, 0.36, 2.42, 2.24, 2.71)
      const bob = event(u, 9.12, 0.64, 0.2, 0.81) + 0.7 * event(u, 11.28, 0.6, 0.17, 0.92)
      skull(-0.058 * lean + 0.134 * bob, -0.293 * lean + 0.147 * event(u, 8, 0.95, 3.99, 2.97), 0.082 * lean)
      ribs(0, 0, 0.019 * sin(t * 1.95), 0, 0.0036 * sin(t * 1.95))
    }
  },
  grasslizard(j) {
    const head = j(
      [-0.302, 0.689, 0.352],
      (x, y, z) => ramp(0.301, 0.418, z) * Math.max(ramp(0.213, 0.451, y), ramp(0.371, 0.418, z)),
    )
    const base = j([0.035, 0.192, 0.117], (x, y, z) => ramp(0.181, 0.046, z) * ramp(-0.086, 0.067, x))
    const arc = j([0.205, 0.139, -0.047], (x, y, z) => ramp(0.057, -0.137, z), base)
    const tip = j([0.263, 0.102, -0.285], (x, y, z) => ramp(-0.145, -0.366, z), arc)
    return (t) => {
      const u = timing(t, 12.4)
      const glance = event(u, 0.61, 0.388, 1.55, 0.83) - 0.77 * event(u, 6.22, 0.69, 2.3, 0.41)
      head(-0.039 * abs(glance), -0.221 * glance, 0.082 * glance, 0, 0.011 * sin(t * 3.1))
      const wave = (x) => event(x, 1.1, 1.56, 0.84, 1.83) - 0.66 * event(x, 6.61, 0.91, 0.59, 1.58)
      base(0, 0.087 * wave(u))
      arc(0, -0.201 * wave(u - 0.74))
      tip(0, 0.244 * wave(u - 1.42))
    }
  },
  easternbox(j) {
    const neck = j(
      [0, 0.376, 0.302],
      (x, y, z) => ramp(0.24, 0.374, z) * ramp(0.166, 0.098, abs(x)) * ramp(0.68, 0.562, y),
    )
    const hand = j(
      [-0.289, 0.193, 0.292],
      (x, y, z) => ramp(-0.217, -0.323, x) * ramp(0.258, 0.356, z) * ramp(0.292, 0.165, y),
    )
    return (t) => {
      const u = timing(t, 18.3)
      const pull = event(u, 0.78, 1.02, 1.32, 3.5)
      const look = event(u, 5.13, 1.73, 2.77, 2.23)
      const sniff = event(u, 12.53, 1.08, 0.88, 1.64)
      neck(
        0.102 * pull - 0.115 * look + 0.15 * sniff,
        0.181 * look - 0.123 * sniff,
        0,
        0,
        0.005 * sin(2.8 * t),
        -0.054 * pull,
      )
      const paw = event(u, 9.88, 0.66, 0.24, 0.8)
      hand(-0.073 * paw, -0.084 * paw, 0, 0, 0.025 * paw)
    }
  },
  firebelly(j) {
    const neck = j(
      [0.119, 0.574, 0.271],
      (x, y, z) => ramp(0.222, 0.352, z) * ramp(0.33, 0.211, abs(x - 0.124)),
    )
    const base = j([0.137, 0.467, -0.149], (x, y, z) => ramp(-0.117, -0.259, z))
    const tip = j([0.015, 0.419, -0.348], (x, y, z) => ramp(-0.27, -0.427, z), base)
    const ribs = j(
      [0.134, 0.58, 0.046],
      (x, y, z) => ramp(0.367, 0.782, y) * ramp(0.201, 0.043, abs(z - 0.05)),
    )
    return (t) => {
      const u = timing(t, 13.42)
      const aim = event(u, 0.34, 1.6, 2.52, 1.68) - 0.51 * event(u, 7.05, 0.92, 1.35, 2.32)
      neck(-0.069 * abs(aim), 0.235 * aim, 0)
      base(0, -0.11 * event(u, 2.3, 1.88, 1.43, 2.45) + 0.058 * event(u, 8.9, 0.92, 0.35, 1.39))
      tip(0, 0.243 * event(u, 3.07, 1.77, 1.42, 2.66) - 0.13 * event(u, 9.42, 0.91, 0.48, 1.58))
      ribs(0, 0, 0, 0, 0.017 * sin(2.38 * t))
    }
  },
}

// Lateral drift of the original tail centre every 3% of the model depth,
// beginning where the upright section meets the floor. Remove part of
// the drift before bending the tail so neighbouring S bends do not kink.
const drift = [
  -0.093, -0.092, -0.054, 0.045, 0.197, 0.251, 0.283, 0.187, 0.091, -0.003, -0.201, -0.249, -0.301, -0.268,
  -0.201, -0.129, -0.021, 0.116, 0.186, 0.167, 0.065, -0.112, -0.233, -0.233, -0.164, -0.055, 0.052,
]
export function cobraBend(x, z, span) {
  const u = (0.27 - z) / 0.03
  const i = Math.max(0, Math.min(drift.length - 2, Math.floor(u)))
  const center = drift[i] + (drift[i + 1] - drift[i]) * (u - i)
  const radius = 0.296,
    angle = ((0.378 - z * span.z) * 1.034) / radius
  const offset = x - 0.738 * center * ramp(0.266, 0.128, z)
  const local = radius + offset * span.x
  return [(local * Math.cos(angle) - radius) / span.x, (0.378 - local * Math.sin(angle)) / span.z]
}
