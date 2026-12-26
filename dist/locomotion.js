import { TAU, smooth, clamp, mix } from './space.js'
const { sin, cos, hypot, sqrt, atan2, atan } = Math

// Integrate arc length once. Sampling an ellipse at constant angle makes
// the actor freeze at its ends and skid along the straight parts.
export function oval(rx, rz, start) {
  const n = 384,
    step = TAU / n
  const miles = new Float64Array(n + 1)
  for (let i = 1; i <= n; i++) {
    const u = start + (i - 0.5) * step
    miles[i] = miles[i - 1] + step * hypot(rx * cos(u), rz * sin(u))
  }
  const length = miles[n]
  function sample(s) {
    s -= Math.floor(s / length) * length
    let lo = 0,
      hi = n
    while (hi > lo + 1) {
      let j = (lo + hi) >> 1
      if (miles[j] > s) hi = j
      else lo = j
    }
    const u = start + step * (lo + (s - miles[lo]) / (miles[hi] - miles[lo]))
    const dx = rx * cos(u),
      dz = -rz * sin(u),
      v = hypot(dx, dz)
    return { x: rx * sin(u), z: rz * cos(u), a: atan2(dx, dz), k: (rx * rz) / (v * v * v) }
  }
  return sample
}

const wingPath = {
  // Speed variation, climb frequencies (rad/s), lift and roll limits.
  eagle: [0.089, 0.51, 0.201, 0.82, 0.39, 0.598],
  toucan: [0.131, 1.48, 0.689, 0.143, 0.097, 0.424],
  shelduck: [0.067, 0.824, 0.426, 0.29, 0.145, 0.551],
}
export function flyingRoute(pivot, x, opt, id, phase) {
  const [rx, cz, rz, alt, speed] = opt.flight
  const orbit = oval(rx, rz, opt.start ?? phase * TAU)
  const [surge, beat, drift, lift, roll, max] = wingPath[id]
  const u = phase * TAU
  pivot.rotation.order = 'YXZ'
  return (t) => {
    const distance = speed * (t + (surge * (sin(t * beat + u) - sin(u))) / beat)
    const v = speed * (1 + surge * cos(t * beat + u))
    const pt = orbit(distance)
    const y = alt + lift * sin(t * beat + u) + roll * sin(t * drift - u)
    const dy = lift * beat * cos(t * beat + u) + roll * drift * cos(t * drift - u)
    // Lean into a turn before reaching it. Limit the roll when an
    // enclosure is tighter than a normal flight path.
    const curve = 0.54 * pt.k + 0.32 * orbit(distance + v * 0.32).k + 0.14 * orbit(distance - v * 0.27).k
    const bank = -max * Math.tanh(atan((v * v * curve) / 9.81) / max)
    pivot.position.set(x + pt.x, y, cz + pt.z)
    pivot.rotation.set(-atan(dy / v), pt.a, bank)
  }
}

// A gentle stop with both diagonal supports on the ground, followed by
// reacceleration. Integrating smoothstep keeps the distance continuous.
function elapsed(t, run, ramp, delay) {
  const period = run + 2 * ramp + delay
  const count = Math.floor(t / period),
    u = t - count * period
  const area = (z) => ramp * z * z * z * (1 - 0.5 * z)
  const span = run + ramp
  if (u < run) return count * span + u
  if (u < run + ramp) return count * span + u - area((u - run) / ramp)
  return count * span + span - 0.5 * ramp + area(clamp((u - run - ramp - delay) / ramp))
}

export function landRoute(pivot, x, z, opt, model, phase, ground) {
  const [rx, rz, speed] = opt.walk
  const route = oval(rx, rz, opt.start ?? phase * TAU)
  const bear = model === 'polar'
  const stride = bear ? 0.573 : 0.168
  const run = ((bear ? 24 : 11) * stride) / speed
  const ramp = bear ? 1.32 : 0.63
  const start = ((bear ? 11 : 5) * stride) / speed - 0.5 * ramp
  const state = { route, stride, travel: 0, sample: null }
  const centre = bear ? -0.25 : 0
  pivot.rotation.order = 'YXZ'
  state.advance = (t) => {
    const f = (u) => elapsed(u, run - ramp, ramp, bear ? 4.7 : 2.17)
    const dist = (f(t + start) - start) * speed
    const pt = route(dist)
    state.travel = dist
    state.sample = pt
    const xx = x + pt.x - centre * sin(pt.a),
      zz = z + pt.z - centre * cos(pt.a)
    pivot.position.set(xx, ground(xx, zz) - (bear ? 0.009 : 0.005), zz)
    pivot.rotation.set(0, pt.a, 0)
  }
  return state
}
