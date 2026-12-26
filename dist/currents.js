import { PI, TAU, smooth, v } from './space.js'

// An arc table has two coordinates. One measures distance, the other accounts
// for the time a long animal needs to steer into the next length of water.
// The same tangent drives travel, roll, spinal curvature and stroke cadence.
function circuit(radius, width, angularCost, warp) {
  const count = 384,
    metric = new Float64Array(count + 1)
  const step = TAU / count
  let distance = 0
  for (let i = 0; i < count; i++) {
    const u = (i + 0.5) * step,
      sin = Math.sin(u),
      cos = Math.cos(u)
    const vx = radius * (cos + warp * (cos * cos - sin * sin)),
      vz = -width * sin
    const l = Math.hypot(vx, vz)
    const yaw = (width * radius * (1 + warp * cos * (1 + 2 * sin * sin))) / (l * l)
    distance += step * l
    metric[i + 1] = metric[i] + step * Math.hypot(l, angularCost * yaw)
  }
  const total = metric[count]
  const at = (d) => {
    let s = d % total
    if (s < 0) s += total
    let i = 0,
      j = count
    while (j - i > 1) {
      let m = (i + j) >> 1
      if (metric[m] > s) j = m
      else i = m
    }
    return step * (i + (s - metric[i]) / (metric[j] - metric[i]))
  }
  return { at, total, distance }
}

// Analytic time integral. Unequal power and recovery intervals create genuine
// starts, coasting and pauses without accumulating frame-rate-dependent error.
function rhythm(profile, seed, leader, crowd) {
  const { swim, beat } = profile
  const p = seed * TAU
  const offset = crowd ? leader + (p - PI) * 0.018 : p
  const omega = TAU / swim.cycle
  const surge = swim.surge || swim.ambush
  const peak = surge ? 1 / 3 : 0.134
  const base = (1 + peak) * swim.lull,
    harmonic = peak * swim.lull
  const theta0 = base * Math.sin(offset) + 0.5 * harmonic * Math.sin(2 * offset)
  const tempo = beat * TAU * (0.925 + 0.151 * seed)
  const cadence = profile.native ? 0.54 : 0.47
  return (state, t) => {
    const angle = t * omega + offset
    const v = Math.cos(angle)
    const pump = 1 + v * base + harmonic * (2 * v * v - 1)
    const pulse = (base * Math.sin(angle) + 0.5 * harmonic * Math.sin(2 * angle) - theta0) / omega
    const personal = t * 0.893 + p
    const reaction = 0.09 * Math.sin(personal) + 0.044 * Math.cos(personal * 0.61 + 1.87 * p)
    state.flow = pump
    state.time = t + pulse
    state.clock = t * (0.964 + 0.078 * seed) + p * 1.76
    state.beat = p * (profile.beats || 1) + tempo * (t + cadence * pulse + 0.126 * Math.sin(personal))
    state.push = smooth(0.058, 1.176, pump + reaction)
    state.coast = 1 - state.push
    state.effort = (swim.hover ? 0.38 : 0.22) + state.push * (swim.hover ? 0.58 : 0.76)
    const inspect = swim.ambush ? angle + 0.79 : swim.surface ? angle - 0.746 : angle - PI
    state.event = Math.pow(0.5 + 0.5 * Math.cos(inspect), swim.ambush ? 7 : 2)
  }
}

function bedMove(s, home, base, x, life, seed) {
  const { id, opt, y } = s
  const angle = opt.angle ?? (id === 'kingcrab' ? 0.49 : 0.984)
  // Different support and gait axes. A crab travels sideways. The telson
  // of the horseshoe crab points to +Z in the imported specimen.
  return (state) => {
    const t = state.clock
    const psi = (TAU * t) / life.swim.cycle
    const swing = Math.sin(psi)
    const pause = Math.tanh(2.42 * swing)
    let forward = 0,
      side = 0,
      yaw = 0,
      lift = 0
    state.push = 0.018 + 0.982 * (1 - pause * pause)
    state.turn = Math.tanh(5.14 * Math.cos(psi))
    state.beat =
      seed * TAU + life.beat * TAU * (0.65 * t + (0.35 * Math.sin(2 * psi)) / ((2 * TAU) / life.swim.cycle))
    if (id === 'kingcrab') {
      side = 0.113 * pause
      yaw = 0.061 * Math.cos(psi + 0.34)
      lift = 0.0028 * state.push * (1 + Math.cos(2 * state.beat))
    } else if (id === 'jplobster') {
      forward = 0.043 * pause
      yaw = 0.091 * Math.sin(psi - 0.39)
      lift = 0.00127 * state.push * (1 + Math.sin(2 * state.beat))
    } else if (id === 'crayfish') {
      forward = 0.017 * pause
      yaw = 0.141 * Math.cos(psi + 0.55)
      lift = 0.00058 * state.push * (1 + Math.sin(2 * state.beat))
    } else if (id === 'limulus') {
      forward = -0.056 * pause
      yaw = 0.112 * Math.sin(psi + 0.338)
    } else if (id === 'aster') {
      side = 0.0047 * Math.sin(psi * 0.46)
      forward = 0.0074 * Math.sin(psi * 0.677)
      yaw = 0.025 * Math.sin(psi * 0.356)
    } else if (id === 'octopus') {
      forward = 0.034 * Math.sin(psi)
      side = 0.038 * Math.sin(psi * 0.522)
      yaw = 0.066 * Math.sin(psi * 0.736)
    } else if (id === 'monkfish') {
      state.event = Math.pow(0.5 + 0.5 * Math.cos(psi), 14)
      yaw = 0.014 * Math.sin(psi)
    } else if (id === 'clam') {
      state.event = Math.pow(0.5 + 0.5 * Math.sin(psi + 0.29 * Math.sin(psi)), 26)
    }
    home.position.set(
      x + Math.sin(angle) * forward + Math.cos(angle) * side,
      y + life.contact + lift,
      base + Math.cos(angle) * forward - Math.sin(angle) * side,
    )
    home.rotation.set(0, angle + yaw, 0, 'YXZ')
  }
}

function driftMove(s, home, a, base, x, phase, lane, rise, reach, dir) {
  const { id, track, aspect, y } = s
  const jelly = id === 'jelly'
  const speed = jelly ? 0.154 : 0.089
  return (state) => {
    const t = state.clock
    const arc = speed * t + phase
    const lateral = track * Math.sin(arc) * reach * (jelly ? 0.224 : 0.57)
    const near = aspect * Math.cos(0.83 * arc) * reach * (jelly ? 0.44 : 0.849)
    const current = jelly ? 0.052 : 0.032
    const roll = (jelly ? 0.127 : 0.041) * Math.sin(1.78 * arc)
    const yaw = dir * (jelly ? 0.28 : 0.99) + Math.sin(1.67 * arc) * (jelly ? 0.38 : 0.27)
    const nod = jelly ? 0.163 * Math.cos(arc) : 0.057 * Math.sin(1.94 * arc) - 0.112 * state.event
    let vertical = current * Math.sin(1.37 * arc)
    let impulse = 0
    if (jelly) {
      // A quick contraction sheds a vortex. The animal then coasts while
      // the bell refills. The bell shader takes precisely this pulse phase.
      impulse = a.w * (0.14 * Math.sin(state.beat) - 0.024 * Math.sin(2 * state.beat))
      vertical += impulse
    } else vertical += 0.011 * Math.sin(t * 0.91 + phase)
    home.position.set(x + lateral, y + rise + vertical - a.h * 0.5, base + near - lane)
    home.rotation.set(nod, yaw, roll, 'YXZ')
  }
}

function freeMove(s, spec, a, home, life, k, seed, leader, j, n, scale, height) {
  const { id, speed, opt, track, aspect, y, side } = s
  const step = life.swim
  const length = a.d / scale,
    width = a.w / scale
  const x0 = -side * (s.x - (spec.x || 0))
  const z0 = (spec.front || 3.08) - Math.abs(s.z)
  const y0 = y + height + (opt.vault ? 0.559 : 0)
  const radius = track
  // The school shares a reference path. Lateral lanes follow its normal, so
  // neighbours remain in formation when the leader rounds either end.
  const limit = opt.vault
    ? aspect
    : Math.min(
        -z0 - 0.168 - width * 0.542 - length * 0.068,
        spec.d + z0 - 0.143 - width * 0.508 - length * 0.044,
      )
  const depth =
    id === 'manta'
      ? 2.74
      : Math.max(
          aspect,
          Math.min(limit, Math.sqrt(Math.max(0.51 * length, 0.092 * track) * track), track * 0.921),
        )
  const warp = 0.031 * Math.sin(k * 27.4 + 3.16 * leader)
  const angularCost = Math.max(
    0.512 * length,
    speed * (id === 'neon' ? 1.69 : step.surge ? 1.26 : 1.04),
    0.119 * radius,
  )
  const path = circuit(radius, depth, angularCost, warp)
  const stride = Math.min(
    (0.824 * path.total) / n,
    Math.max((id === 'skipjack' ? 1.91 : 1.524) * length, 0.186 * radius),
  )
  const rank = Math.ceil(j / 2)
  const offset = j === 0 ? 0 : (j % 2 ? 1 : -1) * stride * (rank + 0.115 * (seed - 0.5))
  const spread = Math.min(0.198 * depth, (0.212 * depth * depth) / radius, 0.513 * stride)
  const lane = j === 0 ? 0 : spread * (Math.cos(j * 2.36) - 0.141)
  const direction = k % 4 === 0 || k % 7 === 1 ? -1 : 1
  const view = (k * 73) % 5 >= 3 ? 1 : -1
  const near = (view === 1 ? PI : 0) + (side > 0 ? PI : 0) + (direction < 0 ? PI : 0)
  const start =
    id === 'bluewhale'
      ? -0.032
      : id === 'whaleshark'
        ? -0.078
        : id === 'manta'
          ? 0.462
          : id === 'rightwhale'
            ? 0.012
            : 0
  const initial = (path.total * near) / TAU + track * start + offset
  const seedPhase = seed * TAU
  const verticalRate = (TAU * (0.537 + 0.063 * seed)) / step.cycle
  const pulse = step.surface || step.graze || step.ambush || 0
  const eventSign = step.graze || step.ambush ? 1 : -1
  const wave = Math.min(0.041 * length, 0.061 * speed)
  const sideOffset = Math.min(depth * 0.044, width * 0.119 + 0.016, 0.092 * speed)
  const grade = step.surface ? 0.321 : step.hover ? 0.187 : 0.232
  const slowTurn = TAU / path.distance
  const up = v()
  return (state) => {
    const t = state.clock
    const mixClock = 0.649 * t + seedPhase
    const wander = wave * Math.sin(mixClock)
    const travel = initial + direction * speed * state.time + wander
    const u = path.at(travel),
      sn = Math.sin(u),
      cs = Math.cos(u)
    const tangentX = radius * (cs + warp * (cs * cs - sn * sn))
    const tangentZ = -depth * sn
    const tangent = Math.hypot(tangentX, tangentZ)
    const curve = (radius * depth * (1 + warp * cs * (1 + 2 * sn * sn))) / (tangent * tangent * tangent)
    const velocity = (speed * state.flow) / Math.hypot(1, angularCost * curve)
    const rollIn = (curve / (curve + 0.89 * slowTurn)) * (0.54 + 0.635 * state.push)
    const steering = direction * rollIn
    const heightAngle = t * verticalRate + seedPhase
    const slow = heightAngle * 0.519 + 0.21 * seedPhase
    const lift = 0.657 * Math.sin(heightAngle) + 0.267 * Math.cos(slow)
    const vertical = 0.657 * Math.cos(heightAngle) - 0.139 * Math.sin(slow)
    const elevate = step.rise * (lift - 0.314 * eventSign * state.event)
    const yawSurvey = (step.patrol || 0) * 0.417 * Math.sin(0.82 * t + seedPhase)
    const hover = step.hover ? 0.162 * state.coast * Math.cos(0.88 * t + seedPhase) : 0
    const yaw = Math.atan2(direction * tangentX, direction * tangentZ) + yawSurvey + hover
    const pitch =
      -grade * Math.tanh((vertical * verticalRate * step.rise) / (grade * (0.172 * speed + velocity))) +
      pulse * state.event * eventSign
    const smallRoll =
      0.026 *
      Math.sin(state.beat * (life.native || life.family === 'fluke' ? 1 : 0.256)) *
      (0.43 + 0.56 * state.push)
    const roll = -step.bank * steering + smallRoll
    const lateral = lane + sideOffset * Math.sin(0.39 * t + seedPhase + sn)
    const x = x0 + radius * sn * (1 + warp * cs) - (lateral * tangentZ) / tangent
    const z = z0 + depth * cs + (lateral * tangentX) / tangent
    state.turn = steering
    state.arc = direction * step.curve * 1.08 * Math.tanh(a.d * curve * 0.792)
    // The local pivot is on the underside. Compensate its offset when the
    // animal pitches or banks to keep the centre of mass on the route.
    home.rotation.set(pitch, yaw, roll, 'YXZ')
    up.set(0, 0.5 * a.h, 0).applyQuaternion(home.quaternion)
    home.position.set(x - up.x, y0 + elevate - up.y, z - up.z)
  }
}

export function current(home, spec, a, s, life, k, j, n, seed, leader, scale) {
  const { opt, id, side } = s
  const benthic = opt.bottom
  const drifts = id === 'jelly' || id === 'seahorse'
  const rhythmAt = rhythm(life, seed, leader, n > 1 && !drifts)
  const primary = j === 0,
    compact = !!opt.little
  const base = (spec.front || 3.08) - Math.abs(s.z)
  const x0 = -side * (s.x - (spec.x || 0))
  let path
  if (benthic) path = bedMove(s, home, base, x0, life, seed)
  else {
    const right = j % 2 ? 1 : -1
    const spread = Math.sqrt(j / Math.max(1, n - 1))
    // Stagger the shoal in height and across the water column. Each lane
    // has its own turning radius, stroke phase and bounded reaction lag.
    const maxHeight =
      id === 'bluefin' ? 0.613 : id === 'striper' ? 0.267 : compact ? 0.234 : spec.deep ? 1.32 : 0.47
    const heightRange = Math.min(maxHeight, (1.18 * a.h) / scale + 0.083 * s.track)
    let height = primary ? 0 : heightRange * Math.cos(j * 2.39) * Math.max(0.477, spread)
    if (id === 'blacktip' && !primary) height = right * 0.675
    if (id === 'eagleray' && !primary) height += 0.22
    if (drifts) {
      let lane, offset
      if (id === 'jelly') {
        const column = ((j + 2) % 5) - 2,
          row = Math.floor((j + 2) / 5) - 1
        height = primary ? 0 : (row + 0.16 * Math.sin(j * 2.598)) * 0.318
        lane = primary ? 0 : 0.361 + 0.214 * Math.cos(2.4 * j)
        offset = primary ? 0 : column * 0.379 + 0.043 * Math.sin(j)
      } else {
        height = primary ? 0 : 0.32 * Math.cos(2.4 * j) * Math.max(0.57, spread)
        lane = primary ? 0 : (0.58 + 0.42 * Math.cos(j * 3.1)) * 0.275
        offset = primary ? 0 : 0.446 * Math.sin(2.4 * j)
      }
      path = driftMove(s, home, a, base, x0 + offset, seed * TAU, lane, height, 0.84 + seed * 0.146, right)
    } else path = freeMove(s, spec, a, home, life, k, seed, leader, j, n, scale, height)
  }
  const state = {
    arc: 0,
    turn: 0,
    clock: 0,
    beat: 0,
    effort: 0,
    push: 0,
    flow: 0,
    coast: 0,
    time: 0,
    event: 0,
  }
  return (t) => {
    rhythmAt(state, t)
    path(state)
    return state
  }
}
