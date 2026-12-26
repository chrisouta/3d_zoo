import { sculpt, clock, curve, event } from './articulate.js'
import { smooth as s } from './space.js'
const { abs, sin, cos } = Math

function greatApe(r) {
  const silver = r.name === 'gorilla'
  const local = clock(r.phase, 18.16)
  return sculpt(r, (add, b) => {
    // On the quadrupedal pose the whole shoulder girdle is between the
    // hands. Keep the knuckles fixed even when the shoulders shift.
    add(
      'ribs',
      [0, 0.382, 0.029],
      (x, y, z) => s(0.142, 0.456, y) * s(0.464, 0.232, abs(x)) * s(0.406, 0.17, abs(z)),
    )
    if (silver) {
      add('nape', [0, 0.685, 0.191], (x, y, z) => s(0.575, 0.719, y) * s(0.062, 0.26, z))
      add(
        'skull',
        [0, 0.79, 0.292],
        (x, y, z) => s(0.618, 0.79, y) * s(0.194, 0.326, z + 0.395 * (y - 0.74)),
        'nape',
      )
    } else {
      add('nape', [0, 0.734, 0.025], (x, y, z) => s(0.649, 0.798, y))
      add('skull', [-0.072, 0.819, 0.029], (x, y, z) => s(0.747, 0.879, y), 'nape')
    }
    return (dt, time) => {
      const t = local(time)
      const inhale = sin(1.634 * t + 0.43 * sin(0.784 * t))
      b.ribs.scale.set(1 + 0.023 * inhale, 1 + 0.019 * inhale, 1 + 0.009 * inhale)
      const across = curve(
        t,
        18.16,
        [0, 0, 1.66, -0.369, 5.74, -0.369, 7.19, 0.065, 9.82, 0.065, 11.44, 0.364, 14.31, 0.364, 16.79, 0],
      )
      const low = event(t, 18.16, 6.74, 1.13, 1.334, 1.11)
      const lift = event(t, 18.16, 0.81, 1.14, 2.52, 1.71)
      const nod = low * 0.291 - lift * 0.178 + 0.017 * inhale
      b.nape.rotation.set(0.52 * nod, 0.403 * across, 0.031 * across)
      b.skull.rotation.set(0.48 * nod + 0.012 * sin(t * 4.82), 0.597 * across, -0.147 * across)
    }
  })
}
function lemur(r) {
  const local = clock(r.phase, 10.378)
  return sculpt(r, (add, b) => {
    add('neck', [-0.168, 0.218, 0.193], (x, y, z) => s(0.112, 0.233, y) * s(0.119, 0.26, z))
    add('face', [-0.232, 0.296, 0.298], (x, y, z) => s(0.16, 0.29, y) * s(0.18, 0.323, z), 'neck')
    // The upper two thirds of the scan are entirely tail.
    for (let i = 0; i < 5; i++) {
      const height = 0.295 + i * 0.136
      add(
        'band' + i,
        [0.126 + 0.46 * (height - 0.27), height, -0.44],
        (x, y, z) => s(height - 0.044, height + 0.079, y) * s(-0.251, -0.396, z),
        i ? 'band' + (i - 1) : 'base',
      )
    }
    return (dt, time) => {
      const t = local(time)
      const cue = event(t, 10.378, 2.19, 0.45, 1.91, 0.427)
      const look = curve(
        t,
        10.378,
        [
          0, 0.02, 1.27, 0.02, 1.81, -0.386, 3.54, -0.386, 4.14, 0.224, 6.46, 0.224, 6.98, -0.25, 8.122,
          -0.25, 8.72, 0.02,
        ],
      )
      b.neck.rotation.set(-0.178 * cue + 0.034 * sin(3.21 * t), 0.431 * look, 0.021 * cue)
      b.face.rotation.set(-0.099 * cue + 0.036 * sin(6.11 * t), 0.569 * look, -0.093 * cue)
      for (let j = 0; j < 5; j++) {
        const sweep = t * 1.487 - 0.509 * j + 0.23 * sin(t * 0.71)
        b['band' + j].rotation.set(0.043 * sin(sweep - 0.61), 0, (0.046 + 0.044 * cue) * cos(sweep))
      }
    }
  })
}
function smallPrimates(r) {
  const sloth = r.name === 'sloth'
  const local = clock(r.phase, sloth ? 27.2 : 13.33)
  return sculpt(r, (add, b) => {
    if (sloth) {
      // Head faces out from the left of the hanging forearm.
      add('belly', [0.05, 0.28, -0.019], (x, y, z) => s(0.194, 0.389, z) * s(0.577, 0.311, y))
      add(
        'head',
        [-0.263, 0.491, 0.084],
        (x, y, z) => s(-0.187, -0.365, x) * s(0.268, 0.413, y) * s(0.757, 0.623, y) * s(-0.199, -0.002, z),
      )
    } else {
      add('chest', [0, 0.323, 0.119], (x, y, z) => s(0.227, 0.575, y) * s(0.364, 0.221, abs(x)))
      add('face', [-0.153, 0.693, 0.297], (x, y, z) => s(0.592, 0.801, y + 0.171 * z - 0.048), 'chest')
      add('tail', [0.06, 0.051, -0.261], (x, y, z) => s(-0.273, -0.41, z))
    }
    return (dt, time) => {
      const t = local(time)
      if (sloth) {
        const slow = event(t, 27.2, 3.87, 4.17, 4.61, 5.39)
        const air = sin(1.163 * t + 0.346 * sin(0.65 * t))
        b.belly.scale.set(1 + 0.015 * air, 1 + 0.018 * air, 1 + 0.012 * air)
        b.head.rotation.set(
          -0.129 * slow + 0.016 * air,
          0.329 * slow - 0.137 * event(t, 27.2, 17.1, 2.23, 1.29, 3.61),
          0.138 * slow,
        )
      } else {
        const look = curve(
          t,
          13.33,
          [
            0, -0.076, 1.824, -0.076, 2.32, 0.428, 5.81, 0.428, 6.721, 0.024, 8.54, 0.024, 9.22, -0.373,
            11.68, -0.373, 12.33, -0.076,
          ],
        )
        const snack = event(t, 13.33, 6.2, 0.89, 1.216, 0.79)
        b.chest.rotation.set(0.071 * snack + 0.013 * sin(2.17 * t), 0.112 * look, 0)
        b.face.rotation.set(0.198 * snack + 0.037 * sin(5.7 * t) * snack, 0.888 * look, -0.132 * look)
        b.tail.rotation.y = 0.225 * event(t, 6.61, 1.84, 0.336, 0.23, 0.818)
      }
    }
  })
}
function trunk(r) {
  const calf = r.name === 'calf'
  const local = clock(r.phase, calf ? 10.3 : 16.5)
  return sculpt(r, (add, b) => {
    const face = calf ? 0.211 : 0.189
    add('head', [0, 0.721, face], (x, y, z) => s(0.377, 0.661, y) * s(face - 0.122, face + 0.058, z))
    for (const side of [-1, 1]) {
      add(
        'ear' + side,
        [side * 0.237, 0.735, face],
        (x, y, z) => s(0.177, 0.399, x * side) * s(0.522, 0.769, y) * s(0.044, 0.204, z),
        'head',
      )
    }
    if (calf) {
      add(
        'foreleg',
        [0.201, 0.397, 0.036],
        (x, y, z) => s(0.015, 0.118, x) * s(0.514, 0.247, y) * s(-0.189, -0.132, z),
      )
      add(
        'toes',
        [0.218, 0.142, -0.033],
        (x, y, z) => s(0.02, 0.122, x) * s(0.233, 0.108, y) * s(-0.189, -0.132, z),
        'foreleg',
      )
      add('proboscis', [0, 0.697, 0.303], (x, y, z) => s(0.296, 0.376, z) * s(0.399, 0.574, y), 'head')
      add('tip', [0.049, 0.766, 0.441], (x, y, z) => s(0.329, 0.421, z) * s(0.621, 0.795, y), 'proboscis')
    } else {
      add('proboscis', [0, 0.518, 0.396], (x, y, z) => s(0.332, 0.432, z) * s(0.723, 0.54, y), 'head')
      add('tip', [0, 0.186, 0.427], (x, y, z) => s(0.207, 0.364, z) * s(0.422, 0.177, y), 'proboscis')
    }
    return (dt, time) => {
      const t = local(time)
      const reach = calf ? event(t, 10.3, 1.58, 0.802, 2.31, 1.263) : event(t, 16.5, 2.66, 2.33, 2.87, 2.16)
      if (calf) {
        // The small elephant was captured with the right foreleg raised.
        // Swing the upper leg and curl the foot only during the lift.
        const lift = event(t, 10.3, 1.14, 0.64, 0.27, 0.68)
        const returnLift = event(t, 10.3, 5.08, 0.56, 0.14, 0.704)
        const step = event(t, 10.3, 1.29, 0.94, 2.99, 1.09)
        b.foreleg.rotation.x = -0.324 - 0.208 * step + 0.221 * lift + 0.14 * returnLift
        b.foreleg.position.y = 0.379 + 0.037 * lift + 0.033 * returnLift
        b.toes.rotation.x = 0.079 + 0.474 * lift + 0.227 * returnLift + 0.196 * step
      }
      const angle = calf ? 0.324 : 0.168
      b.head.rotation.set(-0.06 * reach + 0.032 * sin(1.064 * t), angle * 0.614 * sin(0.71 * t), 0)
      b.proboscis.rotation.set((calf ? -0.23 : 0.14) * reach, 0.035 * sin(t * 1.62), angle * sin(t * 1.474))
      b.tip.rotation.set(
        (calf ? 0.193 : -0.267) * reach + 0.126 * cos(2.4 * t),
        angle * sin(t * 1.31 - 0.7),
        angle * sin(t * 1.474 - 1.11),
      )
      for (const side of [-1, 1]) {
        const flap = event(t + side * 0.074, calf ? 5.15 : 6.62, 0.92, 0.274, 0.14, 0.71)
        b['ear' + side].rotation.set(
          0.061 * flap,
          side * (0.289 * flap + 0.027 * cos(2.73 * t)),
          0.016 * sin(0.804 * t),
        )
      }
    }
  })
}

function otter(r) {
  const local = clock(r.phase, 13.43)
  return sculpt(r, (add, b) => {
    // This swimming scan faces -Z. Fold the upturned tail into the pool
    // before superimposing the stroke. Forefeet paddle out of phase.
    add('neck', [0, 0.571, -0.212], (x, y, z) => s(-0.125, -0.33, z) * s(0.331, 0.621, y))
    add('muzzle', [0, 0.794, -0.355], (x, y, z) => s(-0.269, -0.389, z) * s(0.539, 0.793, y), 'neck')
    add('baseTail', [0, 0.294, 0.252], (x, y, z) => s(0.221, 0.373, z) * s(0.146, 0.312, y))
    add('endTail', [0, 0.416, 0.352], (x, y, z) => s(0.229, 0.326, z) * s(0.37, 0.569, y), 'baseTail')
    for (let side of [-1, 1]) {
      add(
        'foot' + side,
        [side * 0.241, 0.493, -0.291],
        (x, y, z) => s(0.133, 0.341, x * side) * s(-0.129, -0.256, z) * s(0.588, 0.442, y),
      )
    }
    return (dt, time) => {
      const t = local(time)
      const paddle = event(t, 13.43, 0.44, 0.74, 3.21, 1.09) + event(t, 13.43, 7.92, 0.74, 1.85, 0.89)
      const sniff = event(t, 13.43, 5.01, 0.71, 1.27, 1.08)
      const beat = 4.311 * t + 0.31 * sin(0.82 * t)
      b.neck.rotation.set(0.113 * sniff - 0.063 * paddle, 0.157 * sin(0.821 * t), 0)
      b.muzzle.rotation.set(
        0.152 * sniff + 0.042 * sniff * sin(8.43 * t),
        0.145 * sin(0.821 * t - 0.317),
        0.059 * sniff,
      )
      b.baseTail.rotation.set(1.017 + 0.134 * paddle * sin(beat), 0.194 * sin(0.99 * t), 0)
      b.endTail.rotation.set(
        0.493 + 0.156 * paddle * sin(beat - 1.09),
        0.159 * sin(0.99 * t - 0.746),
        0.122 * cos(beat - 1.1),
      )
      for (const side of [-1, 1]) b['foot' + side].rotation.x = 0.528 * paddle * side * sin(beat)
      r.body.position.set(
        0.058 * sin(0.721 * t),
        0.019 * sin(2.64 * t) + 0.019 * sniff,
        0.128 + 0.132 * sin(0.512 * t + 0.17 * sin(beat * 0.27)),
      )
      r.body.rotation.set(-0.488 + 0.048 * sin(t * 1.321), 0.113 * sin(0.711 * t), 0.043 * paddle * sin(beat))
    }
  })
}
export function walrusMotion(r) {
  const local = clock(r.phase, 20.2)
  return sculpt(r, (add, b) => {
    add('lungs', [0, 0.289, -0.09], (x, y, z) => s(0.081, 0.29, y) * s(0.417, 0.164, abs(z)))
    add('neck', [0, 0.432, 0.207], (x, y, z) => s(0.291, 0.603, y) * s(-0.026, 0.255, z))
    add(
      'muzzle',
      [0, 0.73, 0.339],
      (x, y, z, mesh) =>
        mesh.material.userData.ivory ? 1 : s(0.53, 0.834, y + 0.29 * (z - 0.29)) * s(0.119, 0.301, z),
      'neck',
    )
    return (dt, time) => {
      const t = local(time)
      const lift = event(t, 20.2, 1.83, 1.938, 2.93, 2.11)
      const turn = curve(
        t,
        20.2,
        [
          0, -0.03, 1.81, -0.196, 4.96, -0.196, 7.73, 0.013, 10.01, 0.013, 13.574, 0.276, 15.87, 0.276, 18.53,
          -0.03,
        ],
      )
      const breathe = sin(1.137 * t + 0.139 * sin(0.831 * t))
      b.lungs.scale.set(1 + 0.022 * breathe, 1 + 0.026 * breathe, 1)
      b.neck.rotation.set(-0.122 * lift + 0.014 * breathe, 0.637 * turn, 0.039 * sin(0.582 * t))
      b.muzzle.rotation.set(-0.103 * lift + 0.031 * cos(1.47 * t), 0.363 * turn, -0.048 * turn)
    }
  })
}

const forms = {
  gorilla: greatApe,
  ape: greatApe,
  sloth: smallPrimates,
  macaque: smallPrimates,
  lemur,
  otter,
  female: trunk,
  calf: trunk,
}
export function forest(r) {
  return forms[r.name]?.(r)
}
