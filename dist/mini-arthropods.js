import { sin, abs, ramp, event, timing } from './mini-joints.js'

const sides = [-1, 1]
export const arthropods = {
  monarch(j) {
    // The pinned axis of this model is X, unlike the other butterfly scans.
    // The thorax and its scales are vertices 0..4190 of the same primitive.
    // The remaining islands are separate leading and trailing wing surfaces.
    const wings = sides.map((s) =>
      j([0.171, 0.158, -0.019 + s * 0.016], (x, y, z, m, node, i) =>
        Number(m === 'Material' && i >= 4191 && s * (z + 0.019) > 0),
      ),
    )
    const feelers = sides.map((s) =>
      j([0.239, 0.213, -0.021 + s * 0.021], (x, y, z, m) =>
        m !== 'Material'
          ? ramp(0.25, 0.32, x) * ramp(0.108, 0.179, y) * ramp(0.011, 0.063, s * (z + 0.02))
          : 0,
      ),
    )
    return (t) => {
      const u = timing(t, 14.61)
      const open = event(u, 0.39, 1.97, 1.84, 1.09)
      const fan = event(u, 6.12, 0.51, 0.29, 0.45) + 0.84 * event(u, 7.53, 0.39, 0.2, 0.53)
      const close = event(u, 9.88, 1.15, 0.88, 1.64)
      const angle = 0.536 * open + 0.338 * fan - 0.263 * close + 0.018 * sin(t * 2.35)
      wings[0](-angle)
      wings[1](angle * 1.013)
      feelers[0](0, 0.131 * sin(t * 2.37), 0.089 * open)
      feelers[1](0, -0.116 * sin(t * 1.67 - 0.67), -0.072 * fan)
    }
  },
  mantis(j) {
    const thorax = j([-0.043, 0.304, 0.015], (x, y, z) => ramp(0.264, 0.51, y) * ramp(-0.222, -0.026, z))
    const skull = j(
      [-0.045, 0.639, 0.011],
      (x, y, z) => ramp(0.617, 0.704, y) * Math.max(ramp(0.757, 0.809, y), ramp(0.155, 0.089, z)),
      thorax,
    )
    const elbows = sides.map((s) =>
      j(
        [-0.046 + s * 0.184, 0.393, 0.139],
        (x, y, z) =>
          ramp(0.068, 0.161, z) *
          ramp(0.072, 0.164, (x + 0.046) * s) *
          Math.max(ramp(0.247, 0.468, y), ramp(0.217, 0.314, z)),
        thorax,
      ),
    )
    return (t) => {
      const u = timing(t, 12.65)
      const left = event(u, 0.42, 0.42, 2.77, 0.68),
        right = event(u, 5.08, 0.32, 1.72, 1.08)
      const test = event(u, 1.02, 1.01, 0.44, 1.16)
      const ambush = event(u, 8.58, 1.11, 0.61, 1.51)
      thorax(0.054 * test - 0.071 * ambush, 0, 0.048 * left - 0.079 * right)
      skull(-0.058 * left + 0.102 * right, 0.426 * left - 0.537 * right, 0.13 * right - 0.18 * left)
      elbows[0](0.247 * test - 0.083 * ambush, 0.169 * test, -0.072 * test)
      elbows[1](0.17 * event(u, 5.92, 0.59, 0.56, 0.63) - 0.176 * ambush, -0.078 * right, 0.065 * ambush)
    }
  },
  dragonfly(j) {
    // A damselfly at rest. The second Material2 primitive contains eyes and
    // thorax markings, so the pair of wing blades must be selected by node.
    const wings = sides.map((s) =>
      j([s * 0.042, 0.523, 0.249], (x, y, z, m, node) => (node === 'mesh_2' ? ramp(0.009, 0.058, s * x) : 0)),
    )
    const head = j([0, 0.511, 0.413], (x, y, z, m, node) =>
      node !== 'mesh_4' ? ramp(0.394, 0.445, z) * ramp(0.287, 0.445, y) : 0,
    )
    const abdomen = j([0, 0.413, 0.236], (x, y, z, m, node) =>
      node === 'mesh_0' ? ramp(0.251, 0.138, z) : 0,
    )
    return (t) => {
      const u = timing(t, 12.73)
      const check = event(u, 0.27, 0.25, 1.61, 0.45) - 0.78 * event(u, 3.54, 0.18, 2.14, 0.42)
      const spread = event(u, 1.16, 0.68, 0.83, 0.94) + 0.72 * event(u, 7.39, 0.38, 0.35, 0.61)
      const shake = event(u, 8.69, 0.122, 0.18, 0.235) * (0.54 + 0.45 * sin(27 * t))
      for (const [i, s] of sides.entries())
        wings[i](0.106 * spread + 0.056 * shake, -s * (0.237 * spread + 0.134 * shake))
      head(-0.098 * check, 0.364 * check, 0.163 * abs(check))
      abdomen(0.113 * event(u, 3.83, 1.64, 1.61, 2.17), -0.025 * check)
    }
  },
  beetle(j) {
    const head = j(
      [0.034, 0.594, 0.116],
      (x, y, z) => ramp(0.076, 0.165, z) * ramp(0.219, 0.152, abs(x - 0.047)),
    )
    const jaws = sides.map((s) =>
      j(
        [0.056 + s * 0.072, 0.547, 0.224],
        (x, y, z) =>
          ramp(0.207, 0.249, z) * ramp(0.012, 0.065, s * (x - 0.059)) * ramp(0.22, 0.163, abs(x - 0.057)),
        head,
      ),
    )
    const palp = j([0.19, 0.544, 0.154], (x, y, z) => ramp(0.208, 0.283, x) * ramp(0.038, 0.149, z))
    return (t) => {
      const u = timing(t, 13.43)
      const lift = event(u, 0.48, 1.39, 2.79, 1.86),
        turn = event(u, 7.54, 0.92, 1.03, 1.72)
      const spread = event(u, 1.41, 0.84, 0.83, 0.55) + 0.56 * event(u, 8.66, 0.47, 0.12, 0.58)
      head(-0.104 * lift - 0.063 * turn, -0.107 * lift + 0.131 * turn)
      jaws[0](0, -0.116 * spread)
      jaws[1](0, 0.137 * spread)
      palp(0, -0.106 * event(u, 4.21, 0.38, 0.1, 0.76), 0.052 * lift)
    }
  },
  ladybug(j) {
    const face = j([0, 0.417, 0.193], (x, y, z) => ramp(0.147, 0.269, z) * ramp(0.221, 0.124, abs(x)))
    const legs = sides.map((s) =>
      j([s * 0.169, 0.253, 0.164], (x, y, z) => ramp(0.17, 0.335, z) * ramp(0.114, 0.205, x * s)),
    )
    const feelers = sides.map((s) =>
      j(
        [s * 0.073, 0.318, 0.293],
        (x, y, z) => ramp(0.311, 0.358, z) * ramp(0.028, 0.052, x * s) * ramp(0.164, 0.102, x * s),
        face,
      ),
    )
    return (t) => {
      const u = timing(t, 8.93)
      const tilt = event(u, 0.54, 0.67, 1.24, 0.64) - 0.87 * event(u, 4.22, 0.71, 0.83, 0.76)
      face(0.088 * abs(tilt), 0.192 * tilt)
      const left = event(u, 1.2, 0.22, 0.11, 0.38),
        right = event(u, 5.14, 0.26, 0.08, 0.28)
      legs[0](0.381 - 0.128 * left, -0.137 * left)
      legs[1](0.381 - 0.116 * right, 0.158 * right)
      feelers[0](0.116 * sin(8.13 * t), -0.38 * (0.5 + 0.5 * sin(5.1 * t)))
      feelers[1](0.135 * sin(7.46 * t + 0.52), 0.41 * (0.5 + 0.5 * sin(5.9 * t)))
    }
  },
  spider(j) {
    const legs = sides.map((s) =>
      j([s * 0.138, 0.363, 0.156], (x, y, z) => ramp(0.156, 0.26, z) * ramp(0.113, 0.195, s * x)),
    )
    const palps = sides.map((s) =>
      j(
        [s * 0.074, 0.339, 0.172],
        (x, y, z) => ramp(0.163, 0.237, z) * ramp(0.029, 0.081, s * x) * ramp(0.142, 0.095, s * x),
      ),
    )
    const abdomen = j([0, 0.376, -0.054], (x, y, z) => ramp(-0.007, -0.186, z) * ramp(0.191, 0.132, abs(x)))
    return (t) => {
      const u = timing(t, 17.42)
      const test = event(u, 0.64, 1.18, 0.38, 1.23)
      const reset = event(u, 7.16, 1.41, 0.72, 1.38)
      legs[0](-0.157 * test, -0.079 * test)
      legs[1](-0.114 * reset, 0.137 * reset)
      palps[0](-0.239 * event(u, 4.12, 0.51, 0.22, 0.61), 0.051 * test)
      palps[1](-0.207 * event(u, 4.83, 0.41, 0.13, 0.69), -0.057 * reset)
      abdomen(0.047 * event(u, 9.48, 2.72, 0.87, 2.73), -0.028 * test)
    }
  },
  tryp(j) {
    const thorax = j(
      [0.018, 0.433, 0.088],
      (x, y, z) => ramp(0.041, 0.177, z) * ramp(0.288, 0.194, abs(x)) * ramp(0.19, 0.427, y),
    )
    const horn = j(
      [0.019, 0.442, 0.316],
      (x, y, z) => ramp(0.276, 0.382, z) * ramp(0.2, 0.114, abs(x)) * ramp(0.206, 0.411, y),
      thorax,
    )
    const leg = j([0.269, 0.283, 0.192], (x, y, z) => ramp(0.18, 0.324, x) * ramp(0.061, 0.227, z))
    return (t) => {
      const u = timing(t, 13.67)
      const lift = event(u, 0.44, 1.23, 0.86, 1.17) + 0.47 * event(u, 4.33, 0.68, 0.21, 0.76)
      const point = event(u, 7.61, 1.12, 1.67, 1.67)
      thorax(-0.092 * lift, 0.088 * point)
      horn(-0.119 * lift, 0.085 * point, -0.049 * point)
      const high = event(u, 6.49, 0.47, 0.134, 0.53)
      leg(-0.098 * high, 0.178 * high, 0, 0, 0.027 * high)
    }
  },
  cicada(j) {
    const wings = sides.map((s) =>
      j(
        [0.016 + s * 0.081, 0.701, 0.146],
        (x, y, z) => ramp(0.067, 0.119, (x - 0.016) * s) * ramp(0.233, 0.117, z),
      ),
    )
    const tarsus = j(
      [0.121, 0.413, 0.264],
      (x, y, z) => ramp(0.069, 0.129, x) * ramp(0.192, 0.273, z) * ramp(0.394, 0.082, y),
    )
    const abdomen = j(
      [0.018, 0.766, 0.013],
      (x, y, z) => ramp(0.027, -0.116, z) * ramp(0.105, 0.062, abs(x - 0.016)),
    )
    return (t) => {
      const u = timing(t, 10.68)
      const open = event(u, 0.48, 0.54, 1.1, 0.71) + 0.71 * event(u, 6.46, 0.36, 0.33, 0.72)
      const tremor = event(u, 2.86, 0.19, 0.41, 0.38) * (0.5 + 0.5 * sin(t * 29.31))
      for (const [i, s] of sides.entries())
        wings[i](0.075 * open, -s * 0.057 * open, s * (0.184 * open + 0.082 * tremor))
      tarsus(0, 0, 0, 0, -0.074)
      const sound = event(u, 3.07, 0.2, 1.76, 0.49) * (0.48 + 0.51 * sin(19 * t))
      abdomen(0.064 * sound - 0.042 * open)
    }
  },
  saw(j) {
    const neck = j(
      [0.023, 0.641, 0.084],
      (x, y, z) => ramp(0.023, 0.164, z) * ramp(0.273, 0.195, abs(x - 0.021)) * ramp(0.331, 0.63, y),
    )
    const jaws = sides.map((s) =>
      j(
        [0.024 + s * 0.081, 0.84, 0.209],
        (x, y, z) =>
          ramp(0.179, 0.277, z) * ramp(0.015, 0.072, (x - 0.024) * s) * ramp(0.337, 0.264, abs(x - 0.023)),
        neck,
      ),
    )
    const antenna = j(
      [-0.141, 0.617, 0.171],
      (x, y, z) => ramp(-0.164, -0.222, x) * ramp(0.139, 0.246, z) * ramp(0.313, 0.26, z),
    )
    return (t) => {
      const u = timing(t, 11.46)
      const lift = event(u, 0.32, 0.94, 2.67, 1.82)
      const close = event(u, 1.62, 0.49, 0.64, 0.65) + 0.81 * event(u, 6.46, 0.42, 0.35, 0.59)
      neck(-0.057 * lift, 0.058 * lift - 0.079 * event(u, 6, 0.86, 1.39, 1.8))
      jaws[0](0, 0.176 * close)
      jaws[1](0, -0.194 * close)
      antenna(0, 0.122 * event(u, 5.74, 0.34, 0.21, 0.42), -0.045 * close)
    }
  },
  centipede(j) {
    const neck = j([0, 0.467, 0.289], (x, y, z) => ramp(0.216, 0.398, z) * ramp(0.318, 0.157, abs(x)))
    const feelers = sides.map((s) =>
      j([s * 0.09, 0.313, 0.473], (x, y, z) => ramp(0.465, 0.49, z) * ramp(0.074, 0.21, s * x), neck),
    )
    const last = j([0, 0.492, -0.337], (x, y, z) => ramp(-0.324, -0.459, z))
    // The scan's unequal leg spacing is sampled along the trunk. Lift and
    // replace each foot only during its own short part of a passing wave.
    const legs = []
    for (const s of sides)
      for (let i = 0; i < 17; i++) {
        const z = 0.411 - i * 0.048
        legs.push({
          s,
          i,
          bend: j(
            [s * 0.092, 0.521, z],
            (x, y, q) => ramp(0.102, 0.194, s * x) * ramp(0.029, 0.018, abs(q - z)) * ramp(0.459, 0.425, q),
          ),
        })
      }
    return (t) => {
      const u = timing(t, 12.3)
      const listen = event(u, 0.22, 0.98, 1.32, 1.43) - 0.67 * event(u, 6, 0.81, 1.37, 1.56)
      neck(-0.017 * abs(listen), 0.125 * listen)
      feelers[0](0, 0.228 * (0.5 + 0.5 * sin(3.43 * t)), -0.061 * abs(listen))
      feelers[1](0, -0.301 * (0.5 + 0.5 * sin(4.21 * t + 0.73)), 0.073 * abs(listen))
      last(0, -0.151 * event(u, 2.31, 1.71, 0.52, 1.62))
      for (const { s, i, bend } of legs) {
        const v = u - 0.121 * i - (s < 0 ? 0.21 : 0)
        const lift = event(v, 0.46, 0.23, 0.06, 0.24) + event(v, 5.32, 0.19, 0.09, 0.27)
        bend(0, s * 0.175 * lift * sin(6.6 * v), s * 0.153 * lift)
      }
    }
  },
  locust(j) {
    const head = j([-0.013, 0.494, 0.216], (x, y, z) => ramp(0.178, 0.306, z) * ramp(0.224, 0.114, abs(x)))
    const antennae = sides.map((s) =>
      j([s * 0.05, 0.485, 0.338], (x, y, z) => ramp(0.359, 0.414, z) * ramp(0.013, 0.055, x * s), head),
    )
    const back = j([-0.014, 0.555, -0.066], (x, y, z) => ramp(0.003, -0.242, z) * ramp(0.153, 0.087, abs(x)))
    const hind = j(
      [0.153, 0.432, 0.04],
      (x, y, z) => ramp(0.122, 0.182, x) * ramp(0.101, -0.017, z) * ramp(0.134, 0.442, y),
    )
    return (t) => {
      const u = timing(t, 10.73)
      const test = event(u, 0.29, 0.94, 1.26, 0.78),
        listen = event(u, 6.4, 0.51, 1.67, 0.88)
      head(0.098 * test, -0.151 * test + 0.14 * listen)
      antennae[0](-0.18 * test, 0.342 * sin(t * 2.67), -0.11 * listen)
      antennae[1](0.129 * listen, -0.285 * sin(t * 3.1 + 0.61), 0.087 * test)
      back(0.054 * event(u, 2.1, 1.12, 0.21, 1.41))
      hind(0.062 * event(u, 4.34, 0.63, 0.24, 0.89))
    }
  },
  stick(j) {
    const thorax = j([0.05, 0.26, 0], (x, y, z) => ramp(0.208, 0.661, y))
    const tip = j([0.055, 0.621, 0.097], (x, y, z) => ramp(0.089, 0.223, z) * ramp(0.286, 0.56, y), thorax)
    const palps = sides.map((s) =>
      j(
        [0.052 + s * 0.021, 0.579, 0.157],
        (x, y, z) => ramp(0.184, 0.265, z) * ramp(0.018, 0.083, s * (x - 0.049)),
        thorax,
      ),
    )
    return (t) => {
      const u = timing(t, 15.46)
      const breeze = event(u, 0.21, 1.36, 3.82, 1.79) + 0.42 * event(u, 9.16, 1.44, 0.98, 1.73)
      const sway = sin(2.64 * t + 0.48 * sin(0.77 * t)) * breeze
      thorax(0, 0.023 * sway, -0.052 * sway, 0.057 * sway, 0, 0.011 * sway)
      tip(0.071 * event(u, 7.41, 0.83, 0.45, 1.11), -0.059 * sway)
      palps[0](0.071 * sin(2.42 * t), 0.091 * sin(2.51 * t + 0.81))
      palps[1](0.035 * sin(2.21 * t + 0.38), -0.103 * sin(2.14 * t - 0.43))
    }
  },
  rhyothemis(j) {
    const wings = []
    for (const s of sides)
      for (const hind of [false, true]) {
        wings.push({
          s,
          hind,
          bend: j(
            [s * 0.026, 0.916, hind ? 0.064 : 0.139],
            (x, y, z) => ramp(0.024, 0.068, s * x) * ramp(0.55, 0.769, y) * Number(z < 0.131 === hind),
          ),
        })
      }
    const toe = j([-0.066, 0.326, 0.277], (x, y, z) => ramp(-0.021, -0.063, x) * ramp(0.381, 0.115, y))
    const abdomen = j([0, 0.795, -0.038], (x, y, z) => ramp(0.014, -0.131, z) * ramp(0.064, 0.022, abs(x)))
    const eyes = j([0.004, 0.875, 0.337], (x, y, z) => ramp(0.314, 0.383, z) * ramp(0.071, 0.044, abs(x)))
    return (t) => {
      const u = timing(t, 11.29)
      for (const { s, hind, bend } of wings) {
        const v = u - (hind ? 0.063 : 0)
        const spread = event(v, 0.53, 1.01, 0.83, 1.25)
        const shiver = event(v, 5.11, 0.23, 0.29, 0.37) * (0.57 + 0.43 * sin(t * 24.8 - (hind ? 1.32 : 0)))
        const lift = spread * (hind ? 0.233 : 0.164) + shiver * (hind ? 0.188 : 0.173)
        bend(0, 0, s * lift)
      }
      toe(0, 0, 0, 0, -0.076)
      abdomen(0.162 * event(u, 6.28, 1.13, 0.91, 1.79))
      eyes(0, 0.337 * event(u, 1.84, 0.216, 0.79, 0.51) - 0.281 * event(u, 5.72, 0.17, 1.04, 0.39))
    }
  },
  joro(j) {
    const carapace = j([0, 0.697, -0.193], (x, y, z) => ramp(0.057, 0.661, y) * ramp(0.281, 0.113, abs(x)))
    const abdomen = j(
      [0.002, 0.738, -0.258],
      (x, y, z) => ramp(-0.233, -0.317, z) * ramp(0.117, 0.079, abs(x)),
      carapace,
    )
    const front = sides.map((s) =>
      j(
        [s * 0.109, 0.611, -0.119],
        (x, y, z) =>
          ramp(-0.164, 0.031, z) *
          ramp(0.341, 0.228, s * x) *
          ramp(0.049, 0.163, s * x) *
          ramp(0.011, 0.383, y),
        carapace,
      ),
    )
    return (t) => {
      const u = timing(t, 15.41)
      const sense = event(u, 0.43, 1.22, 0.86, 1.57),
        tug = event(u, 6.41, 0.25, 0.19, 0.49)
      carapace(0.047 * abs(tug), 0, 0, 0, -0.039 * sense + 0.025 * tug, 0.014 * sense)
      abdomen(0.113 * event(u, 2.8, 1.74, 0.42, 1.93), -0.055 * sense)
      front[0](-0.085 * sense, -0.024 * sense)
      front[1](-0.062 * tug - 0.045 * event(u, 7.49, 0.34, 0.22, 0.64))
    }
  },
  giantswallow(j) {
    const wings = sides.map((s) =>
      j([s * 0.018, 0.553, 0.168], (x, y, z, m) =>
        m === 'ST_XX' ? 0 : ramp(0.012, 0.036, s * x) * ramp(0.177, 0.355, y),
      ),
    )
    const antennae = sides.map((s) =>
      j([s * 0.013, 0.592, 0.374], (x, y, z, m) => (m === 'ST_XX' ? ramp(0.001, 0.036, s * x) : 0)),
    )
    return (t) => {
      const u = timing(t, 13.69)
      const raise = event(u, 0.36, 1.47, 1.34, 1.72)
      const flutter = event(u, 6.42, 0.34, 0.07, 0.45) + 0.83 * event(u, 7.39, 0.29, 0.09, 0.38)
      const rest = event(u, 9.2, 1.41, 0.68, 1.86)
      const lift = 0.526 * raise + 0.407 * flutter + 0.197 * rest
      wings[0](0, 0, -lift)
      wings[1](0, 0, lift * 1.023)
      antennae[0](-0.067 * raise, 0.146 * sin(t * 2.24))
      antennae[1](-0.146 * rest, -0.094 * sin(t * 2.51 + 0.63))
    }
  },
  giantwasp(j) {
    const abdomen = j(
      [0.021, 0.739, -0.063],
      (x, y, z) => ramp(-0.021, -0.177, z) * ramp(0.445, 0.633, y) * ramp(0.298, 0.192, abs(x - 0.011)),
    )
    const head = j([0.012, 0.799, 0.311], (x, y, z) => ramp(0.283, 0.399, z) * ramp(0.52, 0.684, y))
    const wings = sides.map((s) =>
      j(
        [s * 0.237, 0.819, -0.073],
        (x, y, z) => ramp(0.22, 0.297, s * x) * ramp(0.184, 0.063, z) * ramp(0.651, 0.758, y - 0.36 * z),
      ),
    )
    const feelers = sides.map((s) =>
      j(
        [s * 0.064, 0.721, 0.425],
        (x, y, z) => ramp(0.42, 0.467, z) * ramp(0.048, 0.116, s * x) * ramp(0.542, 0.671, y),
        head,
      ),
    )
    return (t) => {
      const u = timing(t, 10.67)
      const drink = event(u, 0.33, 0.8, 1.1, 0.83)
      const check = event(u, 5.93, 0.44, 1.44, 0.83)
      const pump = 0.5 + 0.5 * sin(4.15 * t + 0.49 * sin(0.9 * t))
      abdomen(0.064 * pump - 0.056 * check)
      head(0.211 * drink - 0.086 * check, 0.189 * check)
      const flex = event(u, 3.46, 0.26, 0.17, 0.48) + 0.64 * event(u, 8, 0.27, 0.11, 0.37)
      wings[0](0.058 * flex, 0.131 * flex, -0.042 * flex)
      wings[1](0.06 * flex, -0.121 * flex, 0.041 * flex)
      feelers[0](0.111 * sin(t * 6.37), 0.192 * drink)
      feelers[1](0.128 * sin(t * 5.41 + 0.38), -0.232 * check)
    }
  },
  chafer(j) {
    const head = j([0.001, 0.544, 0.326], (x, y, z) => ramp(0.318, 0.423, z) * ramp(0.157, 0.088, abs(x)))
    const legs = sides.map((s) =>
      j([s * 0.176, 0.495, 0.303], (x, y, z) => ramp(0.208, 0.339, z) * ramp(0.151, 0.29, x * s)),
    )
    const clubs = sides.map((s) =>
      j(
        [s * 0.077, 0.485, 0.391],
        (x, y, z) => ramp(0.367, 0.431, z) * ramp(0.074, 0.11, s * x) * ramp(0.184, 0.126, s * x),
        head,
      ),
    )
    return (t) => {
      const u = timing(t, 11.57)
      const check = event(u, 0.33, 0.79, 0.74, 1.06) - 0.73 * event(u, 6.54, 1.03, 0.76, 1.51)
      head(0.105 * abs(check), 0.149 * check)
      const reach = event(u, 1.45, 0.31, 0.14, 0.53),
        other = event(u, 4.17, 0.43, 0.13, 0.54)
      legs[0](-0.16 * reach, 0.092 * reach)
      legs[1](-0.144 * other, -0.109 * other)
      clubs[0](-0.083 * check, -0.255 * sin(4.61 * t))
      clubs[1](0.115 * check, 0.194 * sin(5.45 * t + 0.461))
    }
  },
}
