import { sin, abs, ramp, event, timing } from './mini-joints.js'

// The throat floor pulses between the forelimbs. Leave the eye ridges and
// shoulder girdle rigid. Each animal has its own resting stance and pauses.
export const frogs = {
  poison(j) {
    const upper = j([0, 0.411, 0.069], (x, y, z) => ramp(0.358, 0.72, y) * ramp(-0.119, 0.135, z))
    const throat = j(
      [0, 0.602, 0.273],
      (x, y, z) =>
        ramp(0.199, 0.316, z) * ramp(0.833, 0.606, y) * ramp(0.247, 0.494, y) * ramp(0.185, 0.075, abs(x)),
      upper,
    )
    return (t) => {
      const u = timing(t, 8.52),
        high = event(u, 0.26, 0.532, 0.78, 0.61)
      const fix = event(u, 3.54, 0.41, 1.81, 1.1)
      upper(-0.068 * high + 0.075 * fix, 0.112 * high - 0.138 * fix, 0.076 * fix)
      const pump = (0.5 + 0.5 * sin(6.7 * t + 0.34 * sin(2 * t))) ** 2
      const gulp = 0.46 * pump + 0.68 * event(u, 4.27, 0.14, 0.08, 0.28)
      throat(0, 0, 0, 0, -0.047 * gulp, 0.041 * gulp)
    }
  },
  tigerfrog(j) {
    // Tucked into a sleeping posture, nose facing diagonally back in this scan.
    const flank = j(
      [0, 0.34, 0],
      (x, y, z) => ramp(0.297, 0.884, y) * ramp(-0.428, -0.132, x - z) * ramp(0.672, 0.184, x - z),
    )
    const nose = j([0.171, 0.248, -0.111], (x, y, z) => ramp(0.261, 0.539, x - z) * ramp(0.02, 0.35, y))
    const fold = j(
      [-0.27, 0.17, 0.041],
      (x, y, z) => ramp(0.035, 0.22, z) * ramp(-0.202, -0.355, x) * ramp(0.012, 0.33, y),
    )
    return (t) => {
      const u = timing(t, 14.4)
      const breath = 0.56 + 0.44 * sin(1.83 * t + 0.57 * sin(0.63 * t))
      flank(0, 0, 0, 0.005 * breath, 0.043 * breath, -0.004 * breath)
      const settle = event(u, 2.52, 1.88, 0.75, 2.57)
      nose(0.032 * settle, 0, 0.018 * settle, 0, 0.011 * breath)
      fold(0, 0, 0, -0.012 * event(u, 8.8, 0.86, 0.27, 1.41))
    }
  },
  golden(j) {
    const skull = j([0.094, 0.532, 0.156], (x, y, z) => ramp(0.137, 0.287, z) * ramp(0.284, 0.621, y))
    const throat = j(
      [0.075, 0.494, 0.28],
      (x, y, z) =>
        ramp(0.189, 0.344, z) *
        ramp(0.718, 0.509, y) *
        ramp(0.189, 0.313, y) *
        ramp(0.212, 0.093, abs(x - 0.082)),
      skull,
    )
    const arm = j(
      [-0.18, 0.442, -0.026],
      (x, y, z) => ramp(-0.106, -0.224, x) * ramp(-0.166, 0.021, z) * ramp(0.724, 0.517, y),
    )
    return (t) => {
      const u = timing(t, 11.75),
        listen = event(u, 0.65, 0.49, 1.74, 1.15)
      const lift = event(u, 1.64, 0.49, 0.42, 0.69)
      const reach = event(u, 6.31, 1.14, 0.29, 1.33)
      skull(-0.048 * listen + 0.093 * reach, -0.119 * listen + 0.094 * reach, -0.052 * listen)
      const gulp = 0.54 * (0.5 + 0.5 * sin(t * 4.68)) ** 2 + 0.61 * event(u, 4.3, 0.141, 0.064, 0.28)
      throat(0, 0, 0, 0, -0.062 * gulp, 0.039 * gulp)
      arm(-0.056 * lift, 0.101 * lift, -0.086 * lift, -0.01 * lift, 0.04 * lift, 0.013 * lift)
    }
  },
  whites(j) {
    const rib = j([0, 0.323, 0], (x, y, z) => ramp(0.351, 0.882, y) * ramp(0.396, 0.02, abs(z + 0.024)))
    const chin = j([-0.034, 0.26, 0.345], (x, y, z) => ramp(0.232, 0.442, z) * ramp(0.016, 0.251, y))
    return (t) => {
      const u = timing(t, 17.45)
      const exhale =
        event(u, 1.16, 0.64, 0.34, 1.72) +
        event(u, 7.19, 0.51, 0.28, 1.61) +
        event(u, 11.87, 0.57, 0.27, 2.17)
      const stir = event(u, 5.1, 1.18, 0.26, 2.11)
      rib(0, 0, 0.012 * exhale, 0, 0.041 * exhale + 0.012 * sin(t * 1.52))
      chin(-0.078 * stir, 0.035 * stir, -0.018 * stir, 0, 0.01 * exhale)
    }
  },
  fowler(j) {
    const upper = j([0.014, 0.327, 0.072], (x, y, z) => ramp(0.263, 0.66, y) * ramp(-0.088, 0.176, z))
    const sac = j(
      [0.025, 0.549, 0.284],
      (x, y, z) =>
        ramp(0.167, 0.295, z) *
        ramp(0.778, 0.576, y) *
        ramp(0.212, 0.411, y) *
        ramp(0.29, 0.144, abs(x - 0.033)),
      upper,
    )
    return (t) => {
      const u = timing(t, 13.4)
      const rise = event(u, 0.49, 0.76, 2.78, 1.39)
      const settle = event(u, 7.8, 1.24, 1.07, 1.5)
      upper(-0.079 * rise + 0.043 * settle, 0.059 * settle, 0.026 * rise)
      const pump = 0.43 * (0.5 + 0.5 * sin(4.3 * t + 0.47 * sin(2.13 * t))) ** 2
      const inflate = event(u, 1.41, 0.45, 0.47, 0.41) + 0.78 * event(u, 2.87, 0.29, 0.34, 0.37)
      sac(0, 0, 0, 0, -0.061 * inflate - 0.04 * pump, 0.047 * inflate + 0.034 * pump)
    }
  },
  mint(j) {
    const back = j([0.008, 0.384, 0.016], (x, y, z) => ramp(0.216, 0.73, y) * ramp(-0.207, 0.042, z))
    const head = j([0, 0.7, 0.172], (x, y, z) => ramp(0.111, 0.253, z) * ramp(0.443, 0.727, y), back)
    const throat = j(
      [0, 0.622, 0.207],
      (x, y, z) =>
        ramp(0.105, 0.282, z) * ramp(0.817, 0.666, y) * ramp(0.302, 0.613, y) * ramp(0.163, 0.088, abs(x)),
      head,
    )
    return (t) => {
      const u = timing(t, 10.72)
      const high = event(u, 0.36, 0.95, 2.48, 1.42),
        aim = event(u, 5.62, 0.49, 2.2, 1.12)
      back(-0.046 * high + 0.051 * aim, 0, 0.043 * aim, 0, 0.026 * high)
      head(0.066 * high - 0.04 * aim, 0.136 * high - 0.182 * aim, 0.051 * high)
      const gulp = (0.5 + 0.5 * sin(5.36 * t + 0.7 * sin(0.86 * t))) ** 2 * (1 - 0.64 * aim)
      throat(0, 0, 0, 0, -0.043 * gulp, 0.032 * gulp)
    }
  },
  japanesetree(j) {
    const crouch = j([0, 0.446, 0.01], (x, y, z) => ramp(0.174, 0.742, y))
    const skull = j([0.018, 0.738, 0.203], (x, y, z) => ramp(0.153, 0.335, z) * ramp(0.36, 0.6, y), crouch)
    const sac = j(
      [0.014, 0.598, 0.284],
      (x, y, z) => ramp(0.122, 0.307, z) * ramp(0.682, 0.551, y) * ramp(0.183, 0.082, abs(x - 0.018)),
      skull,
    )
    return (t) => {
      const u = timing(t, 12.41)
      const low = event(u, 0.66, 0.91, 1.87, 0.86)
      const watch = event(u, 4.45, 0.64, 2.52, 0.83)
      crouch(0.023 * low, 0, 0, 0, -0.074 * low, 0.012 * low)
      skull(-0.082 * watch + 0.037 * low, -0.148 * watch + 0.072 * low)
      const pulse = event(u, 5.23, 0.25, 0.13, 0.36) + 0.81 * event(u, 6.25, 0.23, 0.16, 0.34)
      const pump = 0.48 * (0.5 + 0.5 * sin(4.44 * t)) ** 2
      sac(0, 0, 0, 0, -0.074 * pulse - 0.041 * pump, 0.025 * pulse + 0.017 * pump)
    }
  },
}

// Reveal rows of a curved membrane up from the lower rim of each eye.
// The pupil, catchlights and iris retain their proportions throughout a blink.
export function eyelids(F, globes, radius, depth, edge, colour) {
  const covers = globes.map((globe) => {
    const cap = F.surface(
      54,
      24,
      (u, v) => {
        const y = 2 * u - 1,
          x = (2 * v - 1) * Math.sqrt(1 - y * y)
        return [radius * x, radius * y, depth - (depth - edge) * (x * x + y * y)]
      },
      true,
    )
    const cover = F.mesh(globe, cap, F.mat(colour, { roughness: 0.48 }))
    cover.castShadow = false
    cover.visible = false
    return cover
  })
  return (amount) => {
    for (const cover of covers) {
      cover.visible = amount > 0.01
      cover.geometry.setDrawRange(0, Math.round(54 * amount) * 24 * 6)
    }
  }
}
