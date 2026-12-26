import * as T from './three.module.min.js'
import { clock, curve, event, sculpt } from './articulate.js'
import { smooth, v } from './space.js'
const { cos, sin, abs } = Math

// Sample only the useful portion of each native performance. Cross-fade
// overlapping frames at the seam (including all morph and facial channels).
// Duration, source cue points and overlay bones differ for each animal.
function player({ raw, body, clip, mixer }, start = 0, finish = clip.duration, overlap = 0.12) {
  const first = mixer.clipAction(clip)
  first.reset().play()
  const second = overlap > 0 ? mixer.clipAction(clip.clone()).play() : null
  const length = finish - start - overlap
  const changes = new Map()
  const q = new T.Quaternion(),
    local = new T.Quaternion(),
    e = new T.Euler(0, 0, 0, 'YXZ')
  const base = new T.Quaternion()
  function frame(at) {
    for (const [bone, rest] of changes) {
      bone.quaternion.copy(rest.q)
      bone.position.copy(rest.p)
    }
    const u = at - length * Math.floor(at / length)
    const blend = overlap > 0 ? smooth(length - overlap, length, u) : 0
    first.time = start + overlap + u
    first.setEffectiveWeight(1 - blend)
    if (second) {
      second.time = start + Math.max(0, u + overlap - length)
      second.setEffectiveWeight(blend)
    }
    mixer.update(0)
    for (const [bone, rest] of changes) {
      rest.q.copy(bone.quaternion)
      rest.p.copy(bone.position)
    }
    body.getWorldQuaternion(base).invert()
  }
  function joint(name) {
    const bone = raw.getObjectByName(name)
    if (!bone) throw new Error('Missing motion joint ' + name)
    changes.set(bone, { q: bone.quaternion.clone(), p: bone.position.clone() })
    return (pitch = 0, yaw = 0, roll = 0) => {
      bone.parent.getWorldQuaternion(local).premultiply(base)
      q.setFromEuler(e.set(pitch, yaw, roll))
      q.multiply(local).premultiply(local.invert())
      bone.quaternion.premultiply(q)
    }
  }
  return { frame, joint }
}

function elephant(r) {
  const { frame, joint } = player(r, 0, r.clip.duration, 0.216)
  const nose = Array.from({ length: 6 }, (_, k) => joint('BN_Nose_0' + (k + 1) + '_0' + (17 + k)))
  const right = joint('BN_Ear_R_01_00'),
    left = joint('BN_Ear_L_01_025')
  const head = joint('Bip01_Head_016'),
    nape = joint('Bip01_Neck_07')
  const age = clock(r.phase, 19.37),
    tempo = r.opt.speed || 0.79
  return (dt, time) => {
    const t = age(time)
    frame(t * tempo + 0.17 * sin(0.74 * t))
    const sample = event(t, 19.37, 0.54, 1.93, 2.54, 2.02)
    const sniff = event(t, 19.37, 9.33, 1.87, 1.16, 2.56)
    head(0.052 * sample - 0.081 * sniff, 0.087 * sin(0.51 * t), -0.047 * sniff)
    nape(0.026 * sample, 0.061 * sin(0.51 * t - 0.39))
    for (let i = 0; i < 6; i++) {
      const reach = event(t - i * 0.121, 19.37, 0.56, 1.88, 2.13, 2.38)
      const flex = sin(1.7 * t - i * 0.39)
      // Lift, swing and flex propagate down the soft trunk with a delay.
      nose[i](
        (i < 2 ? 0.032 : -0.11) * reach + 0.056 * sniff + 0.025 * flex,
        0.034 * flex * sniff,
        0.084 * sample * sin(0.99 * t - i * 0.34) + 0.031 * sin(1.13 * t - i * 0.41),
      )
    }
    const fan = (x) => event(x, 9.7, 0.64, 0.31, 0.06, 0.65) + 0.79 * event(x, 9.7, 1.7, 0.29, 0.03, 0.73)
    left(0.045 * fan(t), 0.288 * fan(t), 0.07 * fan(t))
    right(0.045 * fan(t - 0.17), -0.291 * fan(t - 0.17), -0.063 * fan(t - 0.17))
  }
}

function youngGiraffe(r) {
  const { frame, joint } = player(r, 0, r.clip.duration, 0.308)
  const right = joint('earR_026'),
    left = joint('earL_020'),
    skull = joint('head_016')
  const leaf = r.opt.clip === 2
  const p = v(),
    q = v()
  const front = leaf
    ? []
    : [
        ['forefootL_044', 'f_hoofL_046'],
        ['forefootR_051', 'f_hoofR_053'],
      ].map(([leg, toe]) => {
        joint(leg)
        return [r.raw.getObjectByName(leg), r.raw.getObjectByName(toe)]
      })
  return (dt, time) => {
    const t = time + r.phase * 14.1
    frame(r.phase * r.clip.duration + time * (r.opt.speed || 0.71) + 0.31 * sin(0.91 * time))
    // A wide drinking stance lowers the front fetlocks. Take up
    // slack at the ankles when the original hooves sink below grade.
    for (const [leg, toe] of front) {
      r.body.worldToLocal(toe.getWorldPosition(p))
      if (p.y < (0.122 * r.h) / 4.46) {
        q.copy(p)
        p.y = (0.122 * r.h) / 4.46
        leg.parent.worldToLocal(r.body.localToWorld(p))
        leg.parent.worldToLocal(r.body.localToWorld(q))
        leg.position.add(p.sub(q))
      }
    }
    const up = leaf ? 1 : 1 - event(t, 19, 4.27, 2.41, 6.36, 2.13)
    skull(0.017 * sin(t * 5.61) * up, 0.073 * up * sin(0.859 * t), 0.047 * up * cos(0.732 * t))
    left(-0.254 * event(t, 8.35, 1.53, 0.145, 0.12, 0.438))
    right(0.24 * event(t, 6.32, 0.81, 0.161, 0.1, 0.326))
  }
}

function jaguar(r) {
  const { frame, joint } = player(r, 0, r.clip.duration, 0.184)
  const head = joint('Head_M_013'),
    jaw = joint('Jaw_M_042')
  const l = joint('Ear1_L_0103'),
    d = joint('Ear4_R_0106')
  return (dt, time) => {
    const t = time + 2.86
    // Allow a longer pause between a shoulder stretch and the head shake.
    const u = t - 24.76 * Math.floor(t / 24.76)
    const at = curve(
      u,
      24.76,
      [
        0, 0, 3.8, 1.416, 7.23, 1.84, 10.06, 4.02, 13.13, 5.92, 16.08, 7.18, 19.66, 11.02, 22.17, 13.65,
        24.76, 14.496,
      ],
    )
    frame(at)
    const idle = event(t, 24.76, 23.2, 1.14, 5.73, 2)
    head(0.019 * sin(2.84 * t), 0.169 * idle * sin(1.17 * t))
    jaw(0.045 * idle * sin(4.01 * t))
    l(0, 0, 0.273 * event(t, 7.231, 0.6, 0.129, 0.19, 0.346))
    d(0, 0, -0.224 * event(t, 8.07, 2.1, 0.138, 0.06, 0.395))
  }
}

function catAtRest(r) {
  // The source is a one-way rise, not a looping idle. Preserve the
  // forepaw placement and move only the head, ears, jaw and tail.
  const { frame, joint } = player(r, 0, 0.85, 0)
  const shoulder = joint('b_neck_bn_skn_03_032'),
    head = joint('b_head_035')
  const jaw = joint('b_jaw_036'),
    ear = joint('b_L_ear_044')
  const tail = Array.from({ length: 8 }, (_, j) =>
    joint('b_tail_' + String(5 + j).padStart(2, '0') + '_0' + (75 + j)),
  )
  const age = clock(r.phase, 14.84)
  return (dt, time) => {
    const t = age(time)
    frame(0.087 + 0.034 * sin(1.59 * t))
    const up = event(t, 14.84, 1.25, 1.31, 4.49, 2.02)
    shoulder(-0.156 * up, 0.19 * up)
    head(-0.094 * up, 0.212 * up + 0.093 * sin(0.87 * t), -0.12 * up)
    jaw(-0.072 + 0.019 * sin(3.47 * t))
    ear(0.193 * event(t, 7.73, 2.6, 0.15, 0.087, 0.33))
    const fly = event(t, 6.91, 0.54, 0.48, 1.81, 0.76)
    tail.forEach((f, j) => f(0.032 * fly, 0.096 * fly * sin(3.78 * t - 0.58 * j)))
  }
}
function capybara(r) {
  const { frame, joint } = player(r, 0, r.clip.duration, 0.336)
  const skull = joint('PantherHead_048'),
    neck = joint('PantherNeck1_046')
  const a = joint('PantherHeadBone001_049'),
    b = joint('PantherHeadBone002_050')
  const age = clock(r.phase, 12.827)
  return (dt, time) => {
    const t = age(time)
    frame(t * 0.673)
    const feed = event(t, 12.827, 1.44, 0.946, 3.21, 1.373)
    const call = event(t, 12.827, 7.23, 0.7, 1.91, 1.02)
    const look = 0.271 * call - 0.126 * feed
    neck(0.169 * feed - 0.072 * call, 0.49 * look)
    skull(0.112 * feed - 0.081 * call + 0.025 * sin(6.6 * t), 0.51 * look, 0.043 * call)
    a(0, 0.271 * event(t, 5.33, 3, 0.097, 0.07, 0.217))
    b(0, -0.32 * event(t, 7.83, 1, 0.088, 0.09, 0.282))
  }
}

function fox(r) {
  const { frame, joint } = player(r, 0, 7.61, 0)
  const head = joint('Fox__Head_016'),
    tail = joint('Fox__Tail2_029')
  // Only the first head lift belongs to the prone position. Avoid the
  // abrupt change to the fully standing take later on the source reel.
  return (dt, time) => {
    const t = time + 1.654,
      at = curve(
        t,
        24.938,
        [
          0, 0.36, 4, 2.89, 6, 3.59, 9.67, 6.417, 12.53, 6.87, 14.29, 6.93, 18.64, 4.1, 21.13, 2.12, 24.938,
          0.36,
        ],
      )
    frame(at)
    const lift = smooth(3.78, 5.56, at)
    head(0.032 * lift * sin(6.1 * t), 0.228 * lift * sin(1.054 * t), 0.107 * lift)
    tail(0.05 * event(t, 8, 2, 0.66, 0.42, 0.71), 0.146 * event(t, 7.61, 0.06, 0.68, 0.59, 0.65))
  }
}
function eatingWolf(r) {
  const { frame, joint } = player(r, 0, r.clip.duration, 0.131)
  const neck = joint('spine009_010'),
    head = joint('spine011_012')
  const age = clock(r.phase, 12)
  return (dt, time) => {
    const t = age(time)
    frame(t * 0.59 + 0.37 * sin(1.367 * t))
    const pause = event(t, 12.11, 0.86, 1.336, 2.95, 1.81)
    neck(-0.291 * pause, 0.153 * pause)
    head(-0.087 * pause, 0.189 * pause + 0.042 * sin(2.78 * t))
  }
}

function toucan(r) {
  // Two complete wing cycles occupy 2.71 source seconds. The following
  // half-stroke would snap through the entire span at the clip boundary.
  const { frame, joint } = player(r, 0.023, 2.771, 0.054)
  const head = joint('English_DragonHead3212_Armature')
  const l = joint('English_DragonLLeg123_Armature'),
    rr = joint('English_DragonRLeg145543_Armature')
  const t1 = joint('English_DragonTail1_Armature')
  return (dt, time) => {
    const t = time + r.phase * 4.12
    const u = t - 3.7 * Math.floor(t / 3.7)
    // Ease to a glide on an extended wing, then a short burst of flapping.
    const glide = 0.871,
      ramp = 0.154
    const rampArea = (z) => ramp * z * z * z * (1 - 0.5 * z)
    const active = 3.7 - glide - ramp
    const span = u - glide
    const path =
      span <= 0
        ? 0
        : span < ramp
          ? rampArea(span / ramp)
          : u < 3.7 - ramp
            ? span - ramp * 0.5
            : active - rampArea((3.7 - u) / ramp)
    const cycle = 0.39 + (4 * 2.694 * path) / active
    frame(cycle)
    l(0.824)
    rr(0.824)
    head(-0.095 + 0.022 * cos(t * 4.17), -0.136 * sin(1.136 * t))
    t1(0.112 * sin(3.2 * t + 0.45) + 0.052 * sin(t * 5.4))
  }
}

function crocodile(r) {
  const { frame, joint } = player(r, 0, r.clip.duration, 0.236)
  const spine = joint('Spine4_05'),
    head = joint('Head_06')
  const trail = Array.from({ length: 7 }, (_, i) => joint('Tail' + (i + 2) + '_0' + (i + 88)))
  const age = clock(r.phase, 21.635)
  return (dt, time) => {
    const t = age(time)
    frame(0.43 * t + 0.2 * sin(t * 0.82))
    const lift = event(t, 21.635, 2.62, 2.43, 4.86, 3.31)
    const drive = event(t, 21.635, 10, 1.12, 4.36, 2.91)
    spine(-0.042 * lift, 0.062 * lift)
    head(-0.065 * lift, 0.059 * lift)
    for (let i = 0; i < 7; i++) trail[i](0, (0.014 + 0.043 * drive) * sin(2.021 * t - 0.693 * i))
    r.body.position.y = 0.008 * sin(1.326 * t)
  }
}

function polarBear(r) {
  const { frame, joint } = player(r, 0, r.clip.duration, 0.041)
  const head = joint('spine011_010'),
    neck = joint('spine009_08')
  const track = r.opt.track
  const paws = [
    ['front_footL_014', 'front_toeL_015', 0.348, 0.247, 0.269],
    ['front_footR_019', 'front_toeR_020', 0.848, -0.267, 0.269],
    ['footL_027', 'toeL_028', 0.156, 0.354, -0.766],
    ['footR_031', 'toeR_032', 0.656, -0.372, -0.784],
  ].map(([leg, toe, mid, x, z]) => {
    joint(leg)
    return { ankle: r.raw.getObjectByName(leg), toe: r.raw.getObjectByName(toe), mid, x, z }
  })
  const local = v(),
    offset = v()
  return (dt, time) => {
    const cycle = track ? track.travel / track.stride + r.phase : time * 0.764 + r.phase
    frame((r.clip.duration - 0.041) * cycle)
    const scent = event(time, 18.27, 0.762, 2.19, 3.72, 2.72)
    neck(-0.112 * scent, 0.069 * scent)
    head(
      -0.047 * scent + 0.023 * sin(1.8 * time),
      0.106 * sin(0.76 * time) + 0.041 * scent * sin(4.83 * time),
    )
    if (!track) return
    // During support, back-project the mid-stance footprint from the path
    // into the moving bear's frame. Release each ankle during swing.
    const { sample: now, travel, route, stride } = track
    const ca = cos(now.a),
      sa = sin(now.a)
    for (const { ankle, toe, mid, x, z } of paws) {
      const frac = cycle - mid - Math.round(cycle - mid)
      const contact = smooth(0.49, 0.312, abs(frac))
      if (!contact) continue
      const spot = route(travel - frac * stride)
      const xx = spot.x - now.x + cos(spot.a) * x + sin(spot.a) * (z + 0.25)
      const zz = spot.z - now.z - sin(spot.a) * x + cos(spot.a) * (z + 0.25)
      toe.getWorldPosition(local)
      r.body.worldToLocal(local)
      offset.set(xx * ca - zz * sa - local.x, 0, xx * sa + zz * ca - 0.25 - local.z).multiplyScalar(contact)
      offset.clampLength(0, 0.087)
      local.add(offset)
      r.body.localToWorld(local)
      ankle.parent.worldToLocal(local)
      toe.getWorldPosition(offset)
      ankle.parent.worldToLocal(offset)
      ankle.position.add(local.sub(offset))
    }
  }
}
function seal(r) {
  // The swimming take has almost no head weights. On snow the neck
  // extends, with both foreflippers and the abdomen bearing weight.
  const local = clock(r.phase, 16.21)
  return sculpt(r, (add, b) => {
    add('chest', [0, 0.12, 0.099], (x, y, z) => smooth(0.12, 0.79, y) * smooth(-0.23, 0.06, z))
    add(
      'throat',
      [0, 0.52, 0.201],
      (x, y, z) => smooth(0.114, 0.351, z + 0.077 * (y - 0.57)) * smooth(0.24, 0.125, abs(x) - z * 0.22),
      'chest',
    )
    add('nose', [0.003, 0.536, 0.338], (x, y, z) => smooth(0.24, 0.387, z), 'throat')
    add('tail', [-0.035, 0.5, -0.203], (x, y, z) => smooth(-0.13, -0.31, z))
    for (const side of [-1, 1]) {
      add(
        'flipper' + side,
        [side * 0.084 - 0.067, 0.63, -0.364],
        (x, y, z) => smooth(-0.318, -0.419, z) * smooth(0.011, 0.096, (x + 0.063) * side),
        'tail',
      )
    }
    return (dt, time) => {
      const t = local(time)
      const up = event(t, 16.21, 0.913, 1.562, 3.713, 1.94)
      const rear = event(t, 16.21, 9.3, 0.809, 1.1, 1.14)
      const turn = curve(
        t,
        16.21,
        [0, 0, 2.1, -0.221, 3.54, -0.221, 5.044, 0.264, 7.36, 0.135, 8.52, 0.087, 11, 0.015, 16.21, 0],
      )
      b.chest.scale.y = 1 + 0.031 * sin(1.74 * t)
      b.throat.rotation.set(-0.279 * up - 0.049 + 0.012 * sin(1.74 * t), turn * 0.53, 0)
      b.nose.rotation.set(-0.189 * up + 0.023 * up * cos(6.14 * t), turn * 0.47, -0.102 * up)
      b.tail.rotation.set(-0.076 + 0.166 * rear, 0.072 * rear * cos(2.931 * t), 0)
      for (const side of [-1, 1]) {
        b['flipper' + side].rotation.set(
          0.168 * rear * sin(4.3 * t + side),
          -0.111 * rear * side,
          side * 0.114 * rear,
        )
      }
    }
  })
}
const scenes = {
  seal,
  eleaf: elephant,
  fox,
  leopardrest: catAtRest,
  giraffe2: youngGiraffe,
  polar: polarBear,
  wolfrest: eatingWolf,
  toucan,
  capybara,
  croc: crocodile,
  jaguar,
}
export function nativeMotion(r) {
  return scenes[r.name]?.(r)
}
